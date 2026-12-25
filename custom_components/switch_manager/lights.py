"""Indicator lights and LED bars on Z-Wave JS devices.

A blueprint describes its lights (which configuration parameters drive them and
what "on" means for the device). This module writes a switch's light settings to
the device, and reports what the real lights are doing so the panel can show it.

Nothing here imports the zwave_js integration: the node is reached through its
loaded config entry, so a Home Assistant without Z-Wave works as before.
"""
import asyncio
import colorsys
import copy
import re
import time
from datetime import timedelta

import voluptuous as vol
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import (
    area_registry as ar,
    config_validation as cv,
    device_registry as dr,
    entity_registry as er,
    floor_registry as fr,
    label_registry as lr,
)
from homeassistant.helpers.event import (
    async_call_later,
    async_track_state_change_event,
    async_track_time_interval,
)
from homeassistant.helpers.start import async_at_started

from .const import DOMAIN, LOGGER

ZWAVE_DOMAIN = "zwave_js"
NODE_DEAD = 3
NODE_ASLEEP = 1
CONFIG_CC = 112
WRITE_DELAY = 0.25
# A sleeping device queues the write; never wait for it to wake
WRITE_TIMEOUT = 10
RECHECK = timedelta(seconds=30)

# name -> (screen color, hue parameter value used by 0-255 color wheels)
COLORS = {
    "white": ("#fff4cc", 255),
    "red": ("#ff0000", 0),
    "orange": ("#ff8000", 21),
    "yellow": ("#ffd500", 42),
    "green": ("#00d000", 85),
    "cyan": ("#00d0ff", 127),
    "blue": ("#0048ff", 170),
    "purple": ("#8000ff", 191),
    "magenta": ("#ff00cc", 212),
    "pink": ("#ff5c99", 234),
}
EFFECTS = {
    1: "solid", 2: "fast blink", 3: "slow blink", 4: "pulse", 5: "chase",
    6: "open/close", 7: "small to big", 8: "aurora", 9: "slow fall",
    10: "medium fall", 11: "fast fall", 12: "slow rise", 13: "medium rise",
    14: "fast rise", 15: "medium blink", 16: "slow chase", 17: "fast chase",
    18: "fast siren", 19: "slow siren",
}
EFFECT_CLEAR = 255
INDEFINITE = 255

UNAVAILABLE_STATES = {"unavailable", "unknown"}
OFF_STATES = {"off", "closed", "locked", "idle", "paused", "standby", "not_home", "false", "0"}
NIGHT_STATES = {"on", "below_horizon", "night", "true"}

# What an area, floor, device or label is narrowed to: (domain, device classes),
# with None for any device class. Entities picked by name are not filtered.
KINDS = {
    "lights": [("light", None)],
    "switches": [("switch", None), ("input_boolean", None)],
    "doors": [("binary_sensor", {"door", "garage_door"}), ("cover", {"door", "garage", "gate"})],
    "windows": [("binary_sensor", {"window"}), ("cover", {"window"})],
    "motion": [("binary_sensor", {"motion", "occupancy", "presence"})],
    "locks": [("lock", None)],
    "covers": [("cover", {"awning", "blind", "curtain", "damper", "shade", "shutter", None})],
    "fans": [("fan", None)],
    "media": [("media_player", None)],
}
TARGET_KEYS = ("entity_id", "device_id", "area_id", "floor_id", "label_id")
REGISTRY_EVENTS = (
    er.EVENT_ENTITY_REGISTRY_UPDATED,
    dr.EVENT_DEVICE_REGISTRY_UPDATED,
    ar.EVENT_AREA_REGISTRY_UPDATED,
    fr.EVENT_FLOOR_REGISTRY_UPDATED,
    lr.EVENT_LABEL_REGISTRY_UPDATED,
)

DEFAULTS = {
    "on": {"color": "white", "brightness": 100},
    "off": {"off": True},
    "unavailable": {"color": "red", "brightness": 30},
}

# ---------------------------------------------------------------- blueprint

_PARAM_PAIR = vol.Schema({vol.Required("color"): int, vol.Required("brightness"): int})

# One small light that only blinks when a button is pressed (battery remotes):
# a color parameter per button, one brightness, and where it sits on the picture.
_FLASH = vol.Schema({
    vol.Required("x"): int,
    vol.Required("y"): int,
    vol.Required("r"): int,
    vol.Required("brightness"): int,
    vol.Required("buttons"): [{vol.Required("button"): int, vol.Required("color"): int}],
})


def _lights_or_flash(spec: dict) -> dict:
    if not spec.get("flash") and not (spec.get("load") and spec.get("leds")):
        raise vol.Invalid("lights needs either load and leds, or flash")
    return spec


BLUEPRINT_LIGHTS_SCHEMA = vol.All(vol.Schema({
    vol.Required("models"): [cv.string],
    vol.Optional("flash"): _FLASH,
    # The value that tells whether the load is on
    vol.Optional("load"): {
        vol.Required("command_class"): int,
        vol.Optional("property", default="currentValue"): cv.string,
    },
    vol.Optional("color_scale", default="named"): vol.In(["named", "hue"]),
    vol.Required("colors"): [vol.In(list(COLORS))],
    vol.Required("levels"): [vol.All(int, vol.Range(min=0, max=100))],
    # Values of an indicator's mode parameter. Not plain "on" / "off" keys:
    # YAML reads those as booleans.
    vol.Optional("modes"): {
        vol.Required("when_off"): int,
        vol.Required("when_on"): int,
        vol.Required("always_off"): int,
        vol.Required("always_on"): int,
    },
    vol.Optional("leds", default=list): [vol.Any(
        # One light per button: mode / color / brightness parameters
        vol.Schema({
            vol.Required("button"): int,
            vol.Required("mode"): int,
            vol.Required("color"): int,
            vol.Required("brightness"): int,
        }),
        # A bar that changes with the load, optionally with effects
        vol.Schema({
            vol.Required("name"): cv.string,
            vol.Required("x"): int,
            vol.Required("y"): int,
            vol.Required("width"): int,
            vol.Required("height"): int,
            vol.Required("when_on"): _PARAM_PAIR,
            vol.Required("when_off"): _PARAM_PAIR,
            vol.Optional("effect"): int,
        }),
    )],
}), _lights_or_flash)


def is_bar(led: dict) -> bool:
    return "button" not in led


# ---------------------------------------------------------------- switch

_COLOR = vol.Any(vol.In(list(COLORS)), vol.All(int, vol.Range(min=0, max=255)))
_LOOK = vol.Schema({
    vol.Optional("off"): bool,
    vol.Optional("color"): _COLOR,
    vol.Optional("brightness"): vol.All(int, vol.Range(min=0, max=100)),
})
TARGET_SCHEMA = vol.Schema(
    {vol.Optional(key): vol.All(cv.ensure_list, [cv.string]) for key in TARGET_KEYS}
)


def _states(value):
    """One state or several; kept in the shape it was written in."""
    if isinstance(value, str):
        return value
    return vol.All([cv.string], vol.Length(min=1))(value)


def state_list(value) -> list:
    return [s.strip().lower() for s in cv.ensure_list(value)]


# A further state of a button light with its own look
_ROW = vol.Schema({
    vol.Required("state"): _states,
    vol.Optional("off"): bool,
    vol.Optional("color"): _COLOR,
    vol.Optional("brightness"): vol.All(int, vol.Range(min=0, max=100)),
})


def _has_source(value: dict) -> dict:
    if not value.get("entity") and not any((value.get("target") or {}).values()):
        raise vol.Invalid("nothing to watch: an entity or a target is needed")
    return value


_ALERT = vol.All(vol.Schema({
    vol.Optional("entity"): cv.string,
    vol.Optional("target"): TARGET_SCHEMA,
    vol.Optional("kind"): vol.In(list(KINDS)),
    vol.Optional("state", default="on"): _states,
    vol.Optional("color", default="red"): _COLOR,
    vol.Optional("brightness", default=100): vol.All(int, vol.Range(min=1, max=100)),
    vol.Optional("effect", default=1): vol.In(list(EFFECTS)),
}), _has_source)
_LED = vol.Schema({
    vol.Optional("entity"): vol.Any(None, cv.string),
    vol.Optional("target"): TARGET_SCHEMA,
    vol.Optional("kind"): vol.In(list(KINDS)),
    # The states that show the "on" look; anything not off when left out
    vol.Optional("active"): _states,
    vol.Optional("rows"): [_ROW],
    vol.Optional("on"): _LOOK,
    vol.Optional("off"): _LOOK,
    vol.Optional("unavailable"): _LOOK,
    vol.Optional("alerts"): [_ALERT],
})
_NIGHT = vol.Schema({
    vol.Optional("entity"): vol.Any(None, cv.string),
    vol.Optional("off"): bool,
    vol.Optional("color"): _COLOR,
    vol.Optional("brightness"): vol.All(int, vol.Range(min=0, max=100)),
})
# Only what is chosen here is ever written
_FLASH_CHOICE = vol.Schema({
    vol.Optional("colors"): {cv.string: vol.In(list(COLORS))},
    vol.Optional("brightness"): vol.All(int, vol.Range(min=0, max=100)),
})
SWITCH_LIGHTS_SCHEMA = vol.Schema({
    vol.Optional("flash"): _FLASH_CHOICE,
    vol.Optional("night"): vol.Any(None, _NIGHT),
    vol.Optional("leds"): {cv.string: _LED},
})


def has_source(value: dict) -> bool:
    return bool(value.get("entity") or any((value.get("target") or {}).values()))


# ---------------------------------------------------------------- watching

def _selected(hass: HomeAssistant, target: dict):
    """The target expanded by Home Assistant's own rules for actions."""
    try:
        from homeassistant.helpers import target as helpers
    except ImportError:  # Home Assistant before the target helpers moved
        from homeassistant.core import ServiceCall
        from homeassistant.helpers.service import async_extract_referenced_entity_ids

        return async_extract_referenced_entity_ids(
            hass, ServiceCall(hass, DOMAIN, "target", target), False
        )
    selection = getattr(helpers, "TargetSelection", None) or helpers.TargetSelectorData
    return helpers.async_extract_referenced_entity_ids(hass, selection(target), False)


def _is_kind(hass: HomeAssistant, entity_id: str, kind: str) -> bool:
    domain = entity_id.split(".", 1)[0]
    state = hass.states.get(entity_id)
    device_class = state.attributes.get("device_class") if state else None
    if device_class is None:
        entry = er.async_get(hass).async_get(entity_id)
        if entry:
            device_class = entry.device_class or entry.original_device_class
    return any(
        domain == wanted and (classes is None or device_class in classes)
        for wanted, classes in KINDS[kind]
    )


def watched(hass: HomeAssistant, source: dict, own_devices=()) -> list:
    """The entities a light or a notification looks at.

    Entities picked by name are used as they are. From an area, floor, device
    or label only the chosen kind counts, and never the switch's own entities
    unless the switch itself was picked as a device.
    """
    target = source.get("target")
    if not target:
        return [source["entity"]] if source.get("entity") else []
    selected = _selected(hass, target)
    kind = source.get("kind", "lights")
    mine = set(own_devices) - set(target.get("device_id", []))
    registry = er.async_get(hass)
    found = set(selected.referenced)
    for entity_id in selected.indirectly_referenced:
        entry = registry.async_get(entity_id)
        # Also for labels, which Home Assistant does not filter this way
        if entry and (entry.disabled_by or entry.hidden_by or entry.entity_category
                      or entry.device_id in mine):
            continue
        if _is_kind(hass, entity_id, kind):
            found.add(entity_id)
    return sorted(found)


def device_entities(hass: HomeAssistant, device_id: str) -> list:
    entries = er.async_entries_for_device(er.async_get(hass), device_id)
    shown = [e for e in entries if not e.hidden_by and not e.disabled_by]
    return [e.entity_id for e in sorted(shown, key=lambda e: (e.entity_category is not None, e.entity_id))]


def expands(source: dict) -> bool:
    target = source.get("target") or {}
    return any(target.get(key) for key in TARGET_KEYS if key != "entity_id")


def clean_lights(lights, blueprint) -> dict:
    """What of `lights` applies to this blueprint. Raises vol.Invalid."""
    spec = getattr(blueprint, "lights", None)
    if not lights or not spec:
        return {}
    lights = SWITCH_LIGHTS_SCHEMA(lights)
    if flash := spec.get("flash"):
        chosen = lights.get("flash") or {}
        buttons = {str(b["button"]) for b in flash["buttons"]}
        colors = {k: v for k, v in chosen.get("colors", {}).items()
                  if k in buttons and v in spec["colors"]}
        kept = {"colors": colors} if colors else {}
        if "brightness" in chosen:
            kept["brightness"] = chosen["brightness"]
        return {"flash": kept} if kept else {}
    leds = {}
    for key, led in (lights.get("leds") or {}).items():
        if not key.isdigit() or int(key) >= len(spec["leds"]):
            continue
        if is_bar(spec["leds"][int(key)]):
            kept = {k: v for k, v in led.items() if k in ("on", "off", "alerts") and v}
        else:
            kept = {k: v for k, v in led.items() if k != "alerts" and v} if has_source(led) else {}
        if kept:
            leds[key] = kept
    if not leds:
        return {}
    result = {"leds": leds}
    if (lights.get("night") or {}).get("entity"):
        result["night"] = lights["night"]
    return result


# ---------------------------------------------------------------- device

def find_node(hass: HomeAssistant, models: list, identifier):
    """(driver, node) for a node id on a supported model, else None."""
    try:
        node_id = int(str(identifier).strip())
    except ValueError:
        return None
    for entry in hass.config_entries.async_entries(ZWAVE_DOMAIN):
        client = getattr(getattr(entry, "runtime_data", None), "client", None)
        driver = getattr(client, "driver", None)
        if driver is None:
            continue
        node = driver.controller.nodes.get(node_id)
        config = getattr(node, "device_config", None)
        if node is not None and getattr(config, "label", None) in models:
            return driver, node
    return None


def device_id_of(hass: HomeAssistant, driver, node) -> str | None:
    registry = dr.async_get(hass)
    identifier = (ZWAVE_DOMAIN, f"{driver.controller.home_id}-{node.node_id}")
    # Home Assistant before lookups were per config entry
    if not hasattr(registry, "async_get_device_by_identifier"):
        device = registry.async_get_device(identifiers={identifier})
        return device.id if device else None
    for entry in hass.config_entries.async_entries(ZWAVE_DOMAIN):
        if device := registry.async_get_device_by_identifier(identifier, entry.entry_id):
            return device.id
    return None


def is_dead(node) -> bool:
    return int(getattr(node, "status", 0) or 0) == NODE_DEAD


def config_value(node, parameter: int, bitmask: int | None = None):
    for value in node.get_configuration_values().values():
        if (value.property_ == parameter and (value.endpoint or 0) == 0
                and value.property_key == bitmask):
            return value
    return None


def state_label(value, raw) -> str:
    states = getattr(getattr(value, "metadata", None), "states", None) or {}
    return str(states.get(str(raw), ""))


def _percent(label: str) -> int | None:
    match = re.search(r"(\d+)\s*%", label)
    return int(match.group(1)) if match else None


def named_value(value, name) -> int | None:
    """The parameter value whose label is this color name."""
    states = getattr(value.metadata, "states", None) or {}
    for raw, label in states.items():
        if str(label).strip().lower() == name:
            return int(raw)
    return None


def level_value(value, percent: int) -> int:
    """Nearest brightness the parameter offers: scales differ between firmwares."""
    states = getattr(value.metadata, "states", None) or {}
    options = [(int(raw), 0 if str(label).lower() == "off" else _percent(str(label)))
               for raw, label in states.items()]
    options = [(raw, pct) for raw, pct in options if pct is not None]
    if options:
        return min(options, key=lambda o: abs(o[1] - percent))[0]
    low = value.metadata.min if value.metadata.min is not None else 0
    high = value.metadata.max if value.metadata.max is not None else 100
    return int(min(max(percent, low), high))


def hue_value(color) -> int:
    return color if isinstance(color, int) else COLORS[color][1]


def hue_hex(raw: int) -> str:
    if raw >= 255:
        return COLORS["white"][0]
    r, g, b = colorsys.hsv_to_rgb(raw / 254, 1, 1)
    return "#%02x%02x%02x" % (round(r * 255), round(g * 255), round(b * 255))


def load_is_on(node, load: dict) -> bool:
    for value in node.values.values():
        if (value.command_class == load["command_class"] and value.property_ == load["property"]
                and (value.endpoint or 0) == 0):
            return bool(value.value)
    return False


def effect_seconds(duration: int) -> int | None:
    """Inovelli duration byte; None for indefinitely."""
    if duration == INDEFINITE:
        return None
    if duration <= 60:
        return duration
    if duration <= 120:
        return (duration - 60) * 60
    return (duration - 120) * 3600


def read_effect(node, parameter: int):
    """(effect, color, level, duration) as the device last reported them."""
    parts = []
    for mask in (0xFF000000, 0xFF0000, 0xFF00, 0xFF):
        value = config_value(node, parameter, mask)
        if value is None or value.value is None:
            return None
        parts.append(int(value.value))
    return tuple(parts)


def is_asleep(node) -> bool:
    return int(getattr(node, "status", 0) or 0) == NODE_ASLEEP


def read_flash(node, spec: dict) -> dict:
    """What the remote last reported, and whether it can hear anything now."""
    flash = spec["flash"]
    colors = {}
    for button in flash["buttons"]:
        value = config_value(node, button["color"])
        if value is not None and value.value is not None:
            name = state_label(value, value.value).strip().lower()
            if name in COLORS:
                colors[str(button["button"])] = name
    value = config_value(node, flash["brightness"])
    brightness = None
    if value is not None and value.value is not None:
        label = state_label(value, value.value)
        brightness = 0 if label.lower() == "off" else _percent(label)
    return {"asleep": is_asleep(node), "colors": colors, "brightness": brightness}


def read_lights(node, spec: dict, effect_since: dict) -> list:
    """What each light of the device is showing right now."""
    on = load_is_on(node, spec["load"]) if "load" in spec else False
    result = []
    for index, led in enumerate(spec["leds"]):
        state = {"led": index, "lit": False, "color": None, "brightness": 0, "effect": None}
        result.append(state)
        if is_bar(led):
            side = led["when_on" if on else "when_off"]
            color = config_value(node, side["color"])
            brightness = config_value(node, side["brightness"])
            if color is not None and color.value is not None and brightness is not None:
                level = int(brightness.value or 0)
                state.update(lit=level > 0, color=hue_hex(int(color.value)), brightness=level)
            effect = read_effect(node, led["effect"]) if "effect" in led else None
            if effect and effect[0] in EFFECTS:
                seconds = effect_seconds(effect[3])
                since = effect_since.get(led["effect"])
                # A timed effect is only known to be running if we saw it start
                if seconds is None or (since is not None and time.monotonic() - since < seconds):
                    state.update(
                        lit=effect[2] > 0, color=hue_hex(effect[1]),
                        brightness=effect[2], effect=EFFECTS[effect[0]],
                    )
            continue
        mode = config_value(node, led["mode"])
        color = config_value(node, led["color"])
        brightness = config_value(node, led["brightness"])
        if mode is None or mode.value is None or color is None or brightness is None:
            continue
        modes = spec["modes"]
        lit = (mode.value == modes["always_on"]
               or (mode.value == modes["when_on"] and on)
               or (mode.value == modes["when_off"] and not on))
        name = state_label(color, color.value).strip().lower()
        label = state_label(brightness, brightness.value)
        percent = _percent(label)
        state.update(
            lit=lit,
            color=COLORS.get(name, COLORS["white"])[0],
            brightness=percent if percent is not None else int(brightness.value or 0),
        )
    return result


# ---------------------------------------------------------------- writing

def category(hass: HomeAssistant, entity_id: str) -> str:
    state = hass.states.get(entity_id)
    if state is None or state.state in UNAVAILABLE_STATES:
        return "unavailable"
    return "off" if state.state.lower() in OFF_STATES else "on"


def night_override(hass: HomeAssistant, lights: dict) -> dict | None:
    night = lights.get("night")
    if not night:
        return None
    state = hass.states.get(night["entity"])
    return night if state and state.state.lower() in NIGHT_STATES else None


def combined_category(hass: HomeAssistant, entity_ids: list) -> str:
    """On if any is on, unavailable only if all are (or there is nothing)."""
    found = {category(hass, entity_id) for entity_id in entity_ids}
    if "on" in found:
        return "on"
    return "off" if "off" in found else "unavailable"


def any_in_state(hass: HomeAssistant, source: dict, entity_ids: list, wanted) -> bool:
    wanted = state_list(wanted)
    for entity_id in entity_ids:
        state = hass.states.get(entity_id)
        if state is None:
            continue
        if state.state.lower() in wanted:
            return True
        # For a target, on / off also mean open / closed, unlocked / locked...
        if source.get("target") and category(hass, entity_id) in {"on", "off"} & set(wanted):
            return True
    return False


def alert_matches(hass: HomeAssistant, alert: dict, own_devices=()) -> bool:
    return any_in_state(hass, alert, watched(hass, alert, own_devices), alert["state"])


def indicator_look(hass, led: dict, night: dict | None, own_devices=()) -> dict:
    """{'off': True} or {'color', 'brightness'} for a light that follows something.

    The first that applies wins: the chosen "on" states, each further state in
    order, then unavailable (all of them are), then off.
    """
    entity_ids = watched(hass, led, own_devices)
    active, rows = led.get("active"), led.get("rows", [])
    look, key = None, None
    if active and any_in_state(hass, led, entity_ids, active):
        key = "on"
    else:
        look = next((r for r in rows if any_in_state(hass, led, entity_ids, r["state"])), None)
    if look is None and key is None:
        key = combined_category(hass, entity_ids)
        # With states chosen for "on", other states are just not on
        if active and key == "on":
            key = "off"
    if look is None:
        look = led.get(key) or DEFAULTS[key]
    if look.get("off"):
        return {"off": True}
    default = DEFAULTS["on"] if key is None or DEFAULTS[key].get("off") else DEFAULTS[key]
    look = {**default, **{k: look[k] for k in ("color", "brightness") if k in look}}
    if night:
        if night.get("off"):
            return {"off": True}
        look.update({k: night[k] for k in ("color", "brightness") if k in night})
    return {"color": look["color"], "brightness": look["brightness"]}


def bar_look(look: dict, night: dict | None) -> dict:
    look = {"color": "blue", "brightness": 33, **look}
    if look.get("off"):
        look["brightness"] = 0
    if night:
        if night.get("off"):
            look["brightness"] = 0
        else:
            look.update({k: night[k] for k in ("color", "brightness") if k in night})
    return {"color": look["color"], "brightness": look["brightness"]}


def effect_word(effect: int, color: int, level: int) -> int:
    return (effect << 24) | (color << 16) | (level << 8) | INDEFINITE


class LightController:
    """Keeps one switch's devices showing what its settings ask for."""

    def __init__(self, hass: HomeAssistant, switch):
        self.hass = hass
        self.switch = switch
        self._unsubscribe = []
        self._node_listeners = {}
        self._nodes = {}
        self._untrack = None
        # (node_id, led) -> what was last written successfully
        self._applied = {}
        # (node_id, parameter) -> (node, value written, value reported then).
        # Shared and kept across restarts of this controller: a sleeping device
        # can leave a write waiting for hours, and it must not be queued again.
        self._written = hass.data[DOMAIN].setdefault("light_queued", {})
        self._dirty = False
        self._task = None
        self._stopped = False

    @property
    def spec(self):
        return getattr(self.switch.blueprint, "lights", None) if self.switch.valid_blueprint else None

    @property
    def lights(self) -> dict:
        """The settings in force: none while disabled or unsupported."""
        if not self.switch.enabled or self.switch.is_mismatch or not self.spec:
            return {}
        return self.switch.lights or {}

    def _sources(self) -> list:
        """Every light and notification that watches something."""
        found = []
        for led in self.lights.get("leds", {}).values():
            if has_source(led):
                found.append(led)
            found.extend(led.get("alerts", []))
        return found

    def _own_devices(self) -> set:
        spec = self.spec or self.switch.alert_spec
        found = set()
        for identifier in self.switch.identifiers if spec else []:
            node = find_node(self.hass, spec["models"], identifier)
            if node and (device_id := device_id_of(self.hass, *node)):
                found.add(device_id)
        return found

    def entities(self) -> list:
        found = set()
        night = self.lights.get("night")
        if night:
            found.add(night["entity"])
        own = self._own_devices()
        for source in self._sources():
            found.update(watched(self.hass, source, own))
        return sorted(found)

    @callback
    def _track(self, *_):
        """(Re)follow the states of what is watched now."""
        if self._stopped:
            return
        if self._untrack:
            self._untrack()
            self._untrack = None
        entities = self.entities()
        if entities:
            self._untrack = async_track_state_change_event(self.hass, entities, self._trigger)

    @callback
    def _retrack(self, *_):
        self._track()
        self._trigger()

    @callback
    def start(self):
        if not self.lights and not self.switch.alerting:
            return
        self._track()
        if any(expands(source) for source in self._sources()):
            # Rooms and labels change: look again who is in them
            self._unsubscribe.extend(
                self.hass.bus.async_listen(event, self._retrack) for event in REGISTRY_EVENTS
            )
        if self.lights:
            self._unsubscribe.append(async_track_time_interval(self.hass, self._trigger, RECHECK))
        self._unsubscribe.append(async_at_started(self.hass, self._retrack))

    @callback
    def stop(self):
        self._stopped = True
        for unsubscribe in [*self._unsubscribe, *self._node_listeners.values()]:
            unsubscribe()
        if self._untrack:
            self._untrack()
            self._untrack = None
        self._unsubscribe = []
        self._node_listeners = {}
        if self._task:
            self._task.cancel()
            self._task = None

    @callback
    def _trigger(self, *_):
        if self._stopped:
            return
        self._dirty = True
        if self._task is None or self._task.done():
            self._task = self.hass.async_create_background_task(
                self._run(), f"{DOMAIN} lights {self.switch.id}"
            )

    async def _run(self):
        while self._dirty and not self._stopped:
            self._dirty = False
            try:
                await self.async_apply()
            except Exception:  # never let a device problem break anything else
                LOGGER.exception("switch:%s could not update lights", self.switch.id)

    def _bind(self, driver, node):
        """Follow the node so reports replace what we assume we wrote."""
        node_id = node.node_id
        if self._nodes.get(node_id) is node:
            return
        for event in [k for k in self._node_listeners if k[0] == node_id]:
            self._node_listeners.pop(event)()
        self._nodes[node_id] = node
        self._applied = {k: v for k, v in self._applied.items() if k[0] != node_id}

        @callback
        def revived(event):
            self._applied = {k: v for k, v in self._applied.items() if k[0] != node_id}
            self._trigger()

        self._node_listeners[(node_id, "alive")] = node.on("alive", revived)

    async def async_apply(self):
        spec = self.spec or getattr(self.switch, "alert_spec", None)
        if not spec:
            return
        lights = self.lights
        leds = lights.get("leds", {})
        night = night_override(self.hass, lights)
        identifiers = [str(i).strip() for i in self.switch.identifiers]
        own = self._own_devices()

        # Alerts we raised on devices or lights that are no longer configured
        for (identifier, index), word in list(self.switch.alerting.items()):
            if identifier not in identifiers or not leds.get(str(index), {}).get("alerts"):
                await self._clear_alert(spec, identifier, index, word)

        flash = lights.get("flash")
        for identifier in identifiers:
            found = find_node(self.hass, spec["models"], identifier) if leds or flash else None
            if not found:
                continue
            driver, node = found
            self._bind(driver, node)
            if is_dead(node):
                self._applied = {k: v for k, v in self._applied.items() if k[0] != node.node_id}
                continue
            if flash:
                await self._apply_flash(driver, node, spec["flash"], flash)
            for key, led in leds.items():
                index = int(key)
                light = spec["leds"][index]
                if is_bar(light):
                    await self._apply_bar(driver, node, identifier, index, light, led, night, own)
                else:
                    await self._apply_indicator(driver, node, index, light, led, night, spec["modes"], own)

    async def _apply_flash(self, driver, node, light, chosen):
        key = (node.node_id, "flash")
        if self._applied.get(key) == chosen:
            return
        writes = []
        for button in light["buttons"]:
            name = chosen.get("colors", {}).get(str(button["button"]))
            value = config_value(node, button["color"])
            if name and value is not None and (raw := named_value(value, name)) is not None:
                writes.append((button["color"], raw))
        value = config_value(node, light["brightness"])
        if "brightness" in chosen and value is not None:
            writes.append((light["brightness"], level_value(value, chosen["brightness"])))
        if await self._write_all(driver, node, writes):
            self._applied[key] = copy.deepcopy(chosen)

    async def _apply_indicator(self, driver, node, index, light, led, night, modes, own):
        look = indicator_look(self.hass, led, night, own)
        key = (node.node_id, index)
        if self._applied.get(key) == look:
            return
        if look.get("off"):
            writes = [(light["mode"], modes["always_off"])]
        else:
            writes = []
            color = config_value(node, light["color"])
            brightness = config_value(node, light["brightness"])
            if color is None or brightness is None:
                return
            raw = named_value(color, look["color"]) if isinstance(look["color"], str) else None
            if raw is None:
                # Older firmware has fewer colors
                raw = named_value(color, "white") or 0
            writes.append((light["color"], raw))
            writes.append((light["brightness"], level_value(brightness, look["brightness"])))
            writes.append((light["mode"], modes["always_on"]))
        if await self._write_all(driver, node, writes):
            self._applied[key] = look

    async def _apply_bar(self, driver, node, identifier, index, light, led, night, own):
        sides = {side: bar_look(led[side], night) for side in ("on", "off") if side in led}
        key = (node.node_id, index)
        if sides and self._applied.get(key) != sides:
            writes = []
            for side, look in sides.items():
                params = light[f"when_{side}"]
                brightness = config_value(node, params["brightness"])
                if brightness is None:
                    continue
                writes.append((params["color"], hue_value(look["color"])))
                writes.append((params["brightness"], level_value(brightness, look["brightness"])))
            if await self._write_all(driver, node, writes):
                self._applied[key] = sides
        if "effect" in light and led.get("alerts"):
            await self._apply_alert(driver, node, identifier, index, light, led["alerts"], own)

    async def _apply_alert(self, driver, node, identifier, index, light, alerts, own):
        words = [effect_word(a["effect"], hue_value(a["color"]), a["brightness"]) for a in alerts]
        wanted = None
        for alert, word in zip(alerts, words):
            if alert_matches(self.hass, alert, own):
                wanted = word
                break
        key = (identifier, index)
        current = self.switch.alerting.get(key)
        if wanted is None:
            # After a restart, recognise an alert of ours that is still showing
            shown = read_effect(node, light["effect"])
            if current is None and shown and shown[3] == INDEFINITE and effect_word(*shown[:3]) in words:
                current = effect_word(*shown[:3])
            if current is not None:
                await self._clear_alert(self.spec, identifier, index, current)
        elif wanted != current:
            # Already showing, for example after a restart: nothing to write
            shown = read_effect(node, light["effect"])
            showing = shown and shown[3] == INDEFINITE and effect_word(*shown[:3]) == wanted
            if showing or await self._write_effect(driver, node, light["effect"], wanted):
                self.switch.alerting[key] = wanted
                self.switch.alert_spec = self.spec

    async def _clear_alert(self, spec, identifier, index, word):
        found = find_node(self.hass, spec["models"], identifier)
        if not found or is_dead(found[1]):
            return
        driver, node = found
        light = spec["leds"][index]
        shown = read_effect(node, light["effect"])
        # Leave alone an effect something else has put there since
        if shown and shown[0] not in (0, EFFECT_CLEAR) and shown[3] == INDEFINITE \
                and effect_word(*shown[:3]) != word:
            self.switch.alerting.pop((identifier, index), None)
            return
        if await self._write_effect(driver, node, light["effect"], EFFECT_CLEAR << 24):
            self.switch.alerting.pop((identifier, index), None)

    async def _write_all(self, driver, node, writes) -> bool:
        for parameter, raw in writes:
            current = config_value(node, parameter)
            if current is None:
                LOGGER.debug("Node %s has no parameter %s", node.node_id, parameter)
                return False
            entry = self._written.get((node.node_id, parameter))
            # Still waiting if it is the same node and nothing was reported since
            waiting = entry and entry[0] is node and entry[2] == current.value
            if (entry[1] if waiting else current.value) == raw:
                continue
            before = current.value
            if not await self._call(driver, node, "set_config_parameter", parameter, raw):
                return False
            self._written[(node.node_id, parameter)] = (node, raw, before)
        return True

    async def _write_effect(self, driver, node, parameter, word) -> bool:
        return await self._call(driver, node, "bulk_set_partial_config_parameters", parameter, word)

    async def _call(self, driver, node, service, parameter, raw) -> bool:
        device_id = device_id_of(self.hass, driver, node)
        if not device_id or not self.hass.services.has_service(ZWAVE_DOMAIN, service):
            return False
        locks = self.hass.data[DOMAIN].setdefault("light_locks", {})
        # One write at a time per node: bursts make Z-Wave JS fail them
        async with locks.setdefault(node.node_id, asyncio.Lock()):
            try:
                async with asyncio.timeout(WRITE_TIMEOUT):
                    await self.hass.services.async_call(
                        ZWAVE_DOMAIN, service,
                        {"device_id": device_id, "parameter": parameter, "value": raw},
                        blocking=True,
                    )
                return True
            except TimeoutError:
                # Sent, and waiting in Z-Wave JS for the device
                LOGGER.debug("Node %s parameter %s is waiting for the device", node.node_id, parameter)
                return True
            except Exception as err:  # SetValueFailed, dead node, bad value, ...
                LOGGER.warning("Node %s parameter %s not set: %s", node.node_id, parameter, err)
                return False
            finally:
                await asyncio.sleep(WRITE_DELAY)


# ---------------------------------------------------------------- mirroring

class LightMirror:
    """Sends a panel what the lights of one switch's first device are showing."""

    def __init__(self, hass: HomeAssistant, config_id: str, send):
        self.hass = hass
        self.config_id = config_id
        self._send = send
        self._node = None
        self._node_listeners = []
        self._effect_since = {}
        self._last = None
        self._expiry = None

    def _switch(self):
        return self.hass.data[DOMAIN]["managed_switches"].get(self.config_id)

    def _detach(self):
        for unsubscribe in self._node_listeners:
            unsubscribe()
        self._node_listeners = []
        self._node = None

    @callback
    def stop(self):
        self._detach()
        if self._expiry:
            self._expiry()
            self._expiry = None

    @callback
    def refresh(self, *_):
        switch = self._switch()
        spec = getattr(switch.blueprint, "lights", None) if switch and switch.valid_blueprint else None
        found = find_node(self.hass, spec["models"], switch.identifier) if spec else None
        if not found:
            self._detach()
            self._emit(False, [])
            return
        node = found[1]
        if node is not self._node:
            self._detach()
            self._node = node

            @callback
            def changed(event):
                value = event.get("value")
                if value is not None and value.command_class == CONFIG_CC and value.property_key is not None:
                    self._effect_since[value.property_] = time.monotonic()
                self._schedule()

            self._node_listeners = [
                node.on("value updated", changed),
                node.on("value added", changed),
                node.on("dead", self._schedule),
                node.on("alive", self._schedule),
                node.on("sleep", self._schedule),
                node.on("wake up", self._schedule),
            ]
        if is_dead(node):
            self._emit(False, [])
            return
        leds = read_lights(node, spec, self._effect_since)
        self._emit(True, leds, read_flash(node, spec) if "flash" in spec else None)
        self._watch_expiry(node, spec)

    @callback
    def _schedule(self, *_):
        # A report touches several values at once
        self.hass.loop.call_soon(self.refresh)

    def _watch_expiry(self, node, spec):
        if self._expiry:
            self._expiry()
            self._expiry = None
        remaining = []
        for led in spec["leds"]:
            effect = read_effect(node, led["effect"]) if is_bar(led) and "effect" in led else None
            since = self._effect_since.get(led.get("effect")) if effect else None
            if since is not None and (seconds := effect_seconds(effect[3])) is not None:
                left = since + seconds - time.monotonic()
                if left > 0:
                    remaining.append(left)
        if remaining:
            self._expiry = async_call_later(self.hass, min(remaining) + 0.1, self.refresh)

    def _emit(self, available, leds, flash=None):
        message = {"config_id": self.config_id, "available": available, "leds": leds}
        if flash:
            message["flash"] = flash
        if message != self._last:
            self._last = message
            self._send(message)
