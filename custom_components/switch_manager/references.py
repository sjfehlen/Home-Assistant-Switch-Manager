"""What a switch refers to, what of it is gone, and how to point it elsewhere.

One walk over a switch's stored settings serves both finding and replacing, so
whatever is reported as missing can also be replaced.
"""
import copy
import json
import re

import attr
from homeassistant.config_entries import ConfigEntryState
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers import (
    area_registry as ar,
    device_registry as dr,
    entity_registry as er,
    floor_registry as fr,
    label_registry as lr,
)
from homeassistant.helpers.json import JSONEncoder

from .const import DOMAIN, CONF_BLUEPRINTS, CONF_MANAGED_SWITCHES, CONF_STORE

TYPES = ("entity", "device", "area", "floor", "label", "service", "blueprint", "identifier")

ENTITY_KEYS = {
    "entity_id", "entity_ids", "entity", "entities", "snapshot_entities",
    "group_members", "media_player_entity_id",
}
TARGET_KEYS = {"device_id": "device", "area_id": "area", "floor_id": "floor", "label_id": "label"}
# Service data: its `service` / `action` keys are not calls (notification buttons)
DATA_KEYS = {"data", "service_data", "event_data", "data_template", "variables"}
# Text that only looks like an entity id by accident
TEXT_KEYS = {
    "alias", "description", "message", "title", "name", "url", "path", "filename",
    "media_content_id", "media_content_type", "topic", "payload", "command", "event",
    "event_type", "platform", "trigger", "condition", "type", "domain", "scene_id",
    # Calls are handled on their own; in data these are notification buttons
    "action", "service",
}
SKIP_KEYS = {"metadata", "alias", "description"}

ENTITY_DOMAINS = (
    {platform.value for platform in Platform}
    | {
        "automation", "script", "scene", "group", "zone", "person", "timer", "counter",
        "input_boolean", "input_button", "input_datetime", "input_number", "input_select",
        "input_text", "schedule", "sun", "plant",
    }
) - {"notify", "tts"}
FILE_EXTENSIONS = {
    "jpg", "jpeg", "png", "gif", "svg", "webp", "mp3", "mp4", "wav", "flac", "ogg",
    "m3u", "m3u8", "json", "yaml", "yml", "txt", "log", "html", "js", "py", "pdf",
}

SLUG = r"[a-z0-9_]+"
ENTITY_ID_RE = re.compile(rf"^({SLUG})\.({SLUG})$")
REGISTRY_ID_RE = re.compile(r"^[0-9a-f]{32}$")
# Ids Home Assistant generates for devices: a uuid4 hex or a ULID
DEVICE_ID_RE = re.compile(r"^(?:[0-9a-f]{32}|[0-9A-HJKMNP-TV-Z]{26})$")
TEMPLATE_RE = re.compile(r"\{\{|\{%|\{#")
# Only calls with a literal entity id: anything computed cannot be judged
TEMPLATE_CALL_RE = re.compile(
    rf"""\b(?:states|is_state|state_attr|is_state_attr|has_value)\(\s*(['"])({SLUG}\.{SLUG})\1\s*(?=[,)])"""
)
TEMPLATE_STATES_RE = re.compile(rf"(?<![\w.])states\.({SLUG})\.({SLUG})(?![\w(])")


def is_template(value) -> bool:
    return isinstance(value, str) and bool(TEMPLATE_RE.search(value))


# ---------------------------------------------------------------- walking
#
# visit(kind, value, path) returns a replacement for `value`, or None to keep it.
# Kinds: entity, free (a string that may be an entity or device id), device,
# area, floor, label, service, template.

def _leaf(kind, value, path, visit):
    if is_template(value):
        kind = "template"
    new = visit(kind, value, path)
    return value if new is None else new


def _reference(kind, value, path, visit):
    """The value of a key that names references: one, a list, or comma separated."""
    if isinstance(value, str):
        if "," in value and not is_template(value):
            parts = [p.strip() for p in value.split(",") if p.strip()]
            new = [_leaf(kind, p, path, visit) for p in parts]
            return value if new == parts else ", ".join(dict.fromkeys(new))
        return _leaf(kind, value, path, visit)
    if isinstance(value, list):
        new = [_reference(kind, item, f"{path}[{i}]", visit) for i, item in enumerate(value)]
        return value if new == value else _unique(new)
    return value


def _unique(items: list) -> list:
    result = []
    for item in items:
        if item not in result:
            result.append(item)
    return result


def walk(node, path: str, visit, *, in_data=False, key=None, free=True):
    """A copy of `node` with every reference passed through `visit`."""
    if isinstance(node, list):
        return [
            walk(item, f"{path}[{i}]", visit, in_data=in_data, key=key, free=free)
            for i, item in enumerate(node)
        ]
    if isinstance(node, str):
        if is_template(node):
            return _leaf("template", node, path, visit)
        if free and key not in TEXT_KEYS:
            return _leaf("free", node, path, visit)
        return node
    if not isinstance(node, dict):
        return node

    result = {}
    for name, value in node.items():
        here = f"{path}.{name}" if path else str(name)
        if name in SKIP_KEYS:
            result[name] = value
        elif name == "entities" and isinstance(value, dict):
            # scene.apply / scene.create: the keys are the entities
            found = {}
            for entity_id, state in value.items():
                new = _leaf("entity", entity_id, f"{here}.{entity_id}", visit)
                found[new] = walk(state, f"{here}.{new}", visit, in_data=True, free=False)
            result[name] = found
        elif name in ENTITY_KEYS and isinstance(value, (str, list)):
            if isinstance(value, list) and any(isinstance(item, dict) for item in value):
                result[name] = walk(value, here, visit, in_data=in_data, key=name, free=free)
            else:
                result[name] = _reference("entity", value, here, visit)
        elif name in TARGET_KEYS and isinstance(value, (str, list)):
            result[name] = _reference(TARGET_KEYS[name], value, here, visit)
        elif name in ("service", "action", "service_template") and isinstance(value, str) and not in_data:
            result[name] = _leaf("service", value, here, visit)
        else:
            result[name] = walk(
                value, here, visit,
                in_data=in_data or name in DATA_KEYS, key=name, free=free,
            )
    return result


def walk_switch(data: dict, visit) -> dict:
    """A copy of a switch's settings with every reference passed through `visit`."""
    result = copy.deepcopy(data)
    if result.get("variables"):
        result["variables"] = walk(result["variables"], "variables", visit, in_data=True)
    if result.get("lights"):
        # Only keys that name things: states such as "on" or a sensor value are not
        result["lights"] = walk(result["lights"], "lights", visit, free=False)
    for b, button in enumerate(result.get("buttons") or []):
        for a, action in enumerate(button.get("actions") or []):
            if action.get("sequence"):
                action["sequence"] = walk(
                    action["sequence"], f"button[{b}].action[{a}].sequence", visit
                )
    return result


# ---------------------------------------------------------------- switches

def _plain(value):
    if attr.has(type(value)):
        value = attr.asdict(value, recurse=False)
    return json.loads(json.dumps(value, cls=JSONEncoder))


def switches(hass: HomeAssistant) -> dict:
    return hass.data[DOMAIN][CONF_MANAGED_SWITCHES]


def snapshot(hass: HomeAssistant, switch_id: str) -> dict:
    """One switch as plain data, including what a missing blueprint keeps unloaded."""
    config = switches(hass)[switch_id]
    stored = hass.data[DOMAIN][CONF_STORE].data.managed_switches.get(switch_id)
    stored = _plain(stored) if stored is not None else {}
    blueprint = config.blueprint.id if config.valid_blueprint else config.blueprint
    buttons = _plain(config.buttons) if config.valid_blueprint else stored.get("buttons") or []
    return {
        "name": config.name,
        "blueprint": blueprint,
        "identifier": config.identifier,
        "extra_identifiers": list(config.extra_identifiers),
        "area": config.area,
        "description": config.description,
        "rotate": config.rotate,
        "enabled": config.enabled,
        "variables": stored.get("variables") if stored else _plain(config.variables),
        "lights": _plain(config.lights),
        "buttons": buttons,
    }


def created_scenes(hass: HomeAssistant) -> set:
    """Scenes that only exist once a switch's own scene.create has run."""
    found = set()

    def look(node):
        if isinstance(node, dict):
            if isinstance(node.get("scene_id"), str):
                found.add(f"scene.{node['scene_id']}")
            node = list(node.values())
        if isinstance(node, list):
            for item in node:
                look(item)

    for switch_id in switches(hass):
        look(snapshot(hass, switch_id)["buttons"])
    return found


def _identifier_kind(config) -> str | None:
    """How this switch's identifiers can be checked, if they can."""
    if not config.valid_blueprint or config.blueprint.is_mqtt:
        return None
    key = config.blueprint.identifier_key
    return key if key in ("device_id", "node_id", "device_ieee") else None


def references(hass: HomeAssistant, switch_id: str, data: dict | None = None) -> list:
    """Everything a switch refers to: {type, value, locations}."""
    data = data if data is not None else snapshot(hass, switch_id)
    found: dict = {}

    def add(kind, value, path):
        if not isinstance(value, str) or not value:
            return
        locations = found.setdefault((kind, value), [])
        if path not in locations:
            locations.append(path)

    def visit(kind, value, path):
        if kind == "template":
            for match in TEMPLATE_CALL_RE.finditer(value):
                add("entity", match.group(2), path)
            for match in TEMPLATE_STATES_RE.finditer(value):
                add("entity", f"{match.group(1)}.{match.group(2)}", path)
        elif kind == "entity":
            if ENTITY_ID_RE.match(value) or REGISTRY_ID_RE.match(value):
                add("entity", value, path)
        elif kind == "service":
            if ENTITY_ID_RE.match(value):
                add("service", value, path)
        elif kind == "device":
            if DEVICE_ID_RE.match(value):
                add("device", value, path)
        elif kind == "free":
            match = ENTITY_ID_RE.match(value)
            if (match and match.group(1) in ENTITY_DOMAINS and match.group(2) not in FILE_EXTENSIONS
                    and not hass.services.has_service(*match.groups())):
                add("entity", value, path)
        elif value != "none":
            add(kind, value, path)

    walk_switch(data, visit)
    add("blueprint", data["blueprint"], "blueprint")
    if data.get("area"):
        add("area", data["area"], "switch room")
    kind = _identifier_kind(switches(hass)[switch_id])
    if kind:
        for identifier in [data["identifier"], *data["extra_identifiers"]]:
            add("device" if kind == "device_id" else "identifier", str(identifier or ""), "identifier")
    return [
        {"type": kind, "value": value, "locations": locations}
        for (kind, value), locations in found.items()
    ]


# ---------------------------------------------------------------- existence

def _loaded(hass: HomeAssistant, domain: str) -> bool:
    return any(
        entry.state is ConfigEntryState.LOADED
        for entry in hass.config_entries.async_entries(domain)
    )


def identifier_exists(hass: HomeAssistant, key: str, value: str) -> bool:
    """Whether a device answers to this identifier. True when it cannot be told."""
    domain = {"node_id": "zwave_js", "device_ieee": "zha"}.get(key)
    if not domain or not _loaded(hass, domain):
        return True
    ids = [
        identifier
        for device in dr.async_get(hass).devices.values()
        for found_domain, identifier in (i[:2] for i in device.identifiers)
        if found_domain == domain
    ]
    if not ids:
        return True
    if key == "node_id":
        # "{home_id}-{node_id}", with further parts for the hardware
        return any(i.split("-")[1:2] == [value] for i in ids)
    return value.lower() in (i.lower() for i in ids)


def exists(hass: HomeAssistant, kind: str, value: str, switch_id: str, scenes=frozenset()) -> bool:
    if kind == "entity":
        if value in ("all", "none"):
            return True
        registry = er.async_get(hass)
        if REGISTRY_ID_RE.match(value):
            return registry.entities.get_entry(value) is not None
        # Disabled entities are only in the registry, yaml ones only in the states
        return (registry.async_get(value) is not None or hass.states.get(value) is not None
                or value in scenes)
    if kind == "device":
        return dr.async_get(hass).async_get(value) is not None
    if kind == "area":
        return ar.async_get(hass).async_get_area(value) is not None
    if kind == "floor":
        return fr.async_get(hass).async_get_floor(value) is not None
    if kind == "label":
        return lr.async_get(hass).async_get_label(value) is not None
    if kind == "service":
        domain, service = value.split(".", 1)
        # A domain with no actions at all is an integration that is not running,
        # and ESPHome only offers actions while the device is connected
        return (hass.services.has_service(domain, service) or domain == "esphome"
                or not hass.services.async_services_for_domain(domain))
    if kind == "blueprint":
        return value in hass.data[DOMAIN][CONF_BLUEPRINTS]
    if kind == "identifier":
        return identifier_exists(hass, _identifier_kind(switches(hass)[switch_id]), value)
    return True


def missing(hass: HomeAssistant, switch_id: str, scenes: set | None = None) -> list:
    if scenes is None:
        scenes = created_scenes(hass)
    return [
        ref for ref in references(hass, switch_id)
        if not exists(hass, ref["type"], ref["value"], switch_id, scenes)
    ]
