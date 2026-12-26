"""Point a switch's references somewhere else, as the panel's save would."""
import asyncio
import re

import voluptuous as vol
from homeassistant.core import HomeAssistant, ServiceCall, SupportsResponse, callback
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError, Unauthorized
from homeassistant.helpers import config_validation as cv, entity_registry as er, issue_registry as ir

from .const import DOMAIN, CONF_BLUEPRINTS, CONF_STORE, EVENT_CONFIG_UPDATED, LOGGER
from .models import ManagedSwitchConfig, blueprint_only_grew, clean_identifiers, reconcile_buttons_with_blueprint
from . import references as refs

SERVICE_LIST = "list_references"
SERVICE_REPLACE = "replace_reference"

LIST_SCHEMA = vol.Schema({
    vol.Optional("switch_id"): vol.Coerce(str),
    vol.Optional("missing_only", default=False): cv.boolean,
})
REPLACE_SCHEMA = vol.Schema({
    vol.Required("old"): vol.All(vol.Coerce(str), vol.Length(min=1)),
    vol.Required("new"): vol.All(vol.Coerce(str), vol.Length(min=1)),
    vol.Optional("type", default="entity"): vol.In(refs.TYPES),
    vol.Optional("switch_id"): vol.Coerce(str),
    vol.Optional("dry_run", default=False): cv.boolean,
    # Accept a replacement that does not exist (yet)
    vol.Optional("force", default=False): cv.boolean,
})


def _template_replace(text: str, kind: str, old: str, new: str) -> str:
    if kind == "entity":
        # As a whole word, also behind "states." but not as part of a longer name
        pattern = rf"(?:(?<=states\.)|(?<![\w.])){re.escape(old)}(?!\w)"
    elif kind == "device":
        pattern = rf"(?<!\w){re.escape(old)}(?!\w)"
    else:
        # Area, floor and label ids are ordinary words: leave templates alone
        return text
    return re.sub(pattern, lambda _: new, text)


def replace_in_data(data: dict, kind: str, old: str, new: str) -> tuple[dict, list]:
    """(new settings, places changed) without touching anything."""
    changed: list = []

    def note(path):
        if path not in changed:
            changed.append(path)

    def visit(found, value, path):
        if found == "template":
            result = _template_replace(value, kind, old, new)
        elif value != old:
            return None
        elif found == kind or (found == "free" and kind in ("entity", "device")):
            result = new
        else:
            return None
        if result == value:
            return None
        note(path)
        return result

    result = refs.walk_switch(data, visit)
    if kind == "area" and result.get("area") == old:
        result["area"] = new
        note("switch room")
    if kind == "blueprint" and result["blueprint"] == old:
        result["blueprint"] = new
        note("blueprint")
    if kind in ("identifier", "device"):
        identifiers = [result.get("identifier"), *result["extra_identifiers"]]
        if old in [str(i) for i in identifiers]:
            replaced = [new if str(i) == old else i for i in identifiers]
            result["identifier"] = replaced[0]
            result["extra_identifiers"] = clean_identifiers(replaced[0], replaced[1:])
            note("identifier")
    return result, changed


def compatible_blueprints(hass: HomeAssistant, buttons: list) -> list:
    """Blueprints these buttons fit on without losing a single action."""
    return [
        blueprint for blueprint in hass.data[DOMAIN][CONF_BLUEPRINTS].values()
        if blueprint_only_grew(blueprint, buttons)
    ]


async def _apply(hass: HomeAssistant, switch_id: str, data: dict, replacements: list) -> None:
    store = hass.data[DOMAIN][CONF_STORE]
    switches = refs.switches(hass)
    config = switches[switch_id]
    current = config.blueprint.id if config.valid_blueprint else config.blueprint

    if data["blueprint"] != current:
        blueprint = hass.data[DOMAIN][CONF_BLUEPRINTS][data["blueprint"]]
        data["buttons"] = reconcile_buttons_with_blueprint(blueprint, data["buttons"])
        config.unload()
        replacement = ManagedSwitchConfig(hass, blueprint, switch_id, data)
        replacement.listeners = config.listeners
        switches[switch_id] = replacement
        await replacement.start()
        await store.set_managed_switch(replacement)
        ir.async_delete_issue(hass, DOMAIN, f"switch_{switch_id}_mismatch")
    elif config.valid_blueprint:
        # Values set with set_variables stay in effect, but are not saved by this
        variables = config.variables
        if variables:
            running = {**data, "variables": variables, "buttons": [], "lights": {}}
            for kind, old, new in replacements:
                running = replace_in_data(running, kind, old, new)[0]
            variables = running["variables"]
        config.update(data)
        await config.start()
        await store.set_managed_switch(config)
        if variables is not None:
            config.variables = variables
    else:
        # Nothing is loaded without the blueprint, so edit what is stored
        stored = refs._plain(store.data.managed_switches[switch_id])
        for key in ("identifier", "extra_identifiers", "area", "variables", "lights", "buttons"):
            stored[key] = data[key]
            if key != "buttons":
                setattr(config, key, data[key])
        store.data.managed_switches[switch_id] = stored
        await store.updated()

    hass.bus.async_fire(EVENT_CONFIG_UPDATED, {"config_id": switch_id})


def _lock(hass: HomeAssistant) -> asyncio.Lock:
    return hass.data[DOMAIN].setdefault("edit_lock", asyncio.Lock())


async def async_replace(
    hass: HomeAssistant, replacements: list, switch_id: str | None = None, dry_run: bool = False
) -> list:
    """Apply [(type, old, new)] to one switch or all; returns what changed."""
    async with _lock(hass):
        switches = refs.switches(hass)
        if switch_id is not None and switch_id not in switches:
            raise ServiceValidationError(f"Switch id {switch_id} does not exist")
        planned, results = [], []
        for _id in [switch_id] if switch_id is not None else list(switches):
            data = refs.snapshot(hass, _id)
            changes = []
            for kind, old, new in replacements:
                data, locations = replace_in_data(data, kind, old, new)
                if not locations:
                    continue
                if kind == "blueprint":
                    target = hass.data[DOMAIN][CONF_BLUEPRINTS].get(new)
                    if target is None or not blueprint_only_grew(target, data["buttons"]):
                        raise ServiceValidationError(
                            f"The actions of {switches[_id].name} do not fit on blueprint {new}"
                        )
                changes.append({"type": kind, "old": old, "new": new, "locations": locations})
            if changes:
                planned.append((_id, data))
                results.append({"switch_id": _id, "name": switches[_id].name, "changes": changes})
        # Everything is checked before the first switch is written
        if not dry_run:
            for _id, data in planned:
                await _apply(hass, _id, data, replacements)
        return results


@callback
def async_setup_services(hass: HomeAssistant) -> None:
    async def require_admin(call: ServiceCall) -> None:
        if not call.context.user_id:
            return
        user = await hass.auth.async_get_user(call.context.user_id)
        if user is None or not user.is_admin:
            raise Unauthorized(context=call.context)

    async def list_references(call: ServiceCall) -> dict:
        await require_admin(call)
        switches = refs.switches(hass)
        wanted = call.data.get("switch_id")
        if wanted is not None and wanted not in switches:
            raise ServiceValidationError(f"Switch id {wanted} does not exist")
        scenes = refs.created_scenes(hass)
        result = []
        for _id in [wanted] if wanted is not None else list(switches):
            config = switches[_id]
            found = refs.references(hass, _id)
            for ref in found:
                ref["missing"] = not refs.exists(hass, ref["type"], ref["value"], _id, scenes)
            gone = [ref for ref in found if ref["missing"]]
            if call.data["missing_only"]:
                if not gone:
                    continue
                found = gone
            result.append({
                "switch_id": _id,
                "name": config.name,
                "blueprint": config.blueprint.id if config.valid_blueprint else config.blueprint,
                "enabled": config.enabled,
                "missing_count": len(gone),
                "references": found,
            })
        return {"switches": result}

    async def replace_reference(call: ServiceCall) -> dict:
        await require_admin(call)
        data = call.data
        kind, old, new = data["type"], data["old"], data["new"]
        if old == new:
            raise ServiceValidationError("old and new are the same")
        if not data["force"]:
            error = replacement_error(hass, kind, new, data.get("switch_id"))
            if error:
                raise ServiceValidationError(error)
        try:
            results = await async_replace(
                hass, [(kind, old, new)], data.get("switch_id"), data["dry_run"]
            )
        except HomeAssistantError:
            raise
        except Exception as err:
            LOGGER.exception("Could not replace %s with %s", old, new)
            raise HomeAssistantError(f"Could not replace {old}: {err}") from err
        return {"dry_run": data["dry_run"], "switches": results}

    hass.services.async_register(
        DOMAIN, SERVICE_LIST, list_references, LIST_SCHEMA, SupportsResponse.ONLY
    )
    hass.services.async_register(
        DOMAIN, SERVICE_REPLACE, replace_reference, REPLACE_SCHEMA, SupportsResponse.OPTIONAL
    )


def replacement_error(hass: HomeAssistant, kind: str, new: str, switch_id: str | None) -> str | None:
    """Why `new` should not be written, if it should not."""
    if kind == "identifier":
        # Depends on each switch's blueprint; checked again by the repair afterwards
        return None
    if kind == "entity" and not (refs.ENTITY_ID_RE.match(new) or refs.REGISTRY_ID_RE.match(new)):
        return f"{new} is not an entity id"
    if kind == "service" and not refs.ENTITY_ID_RE.match(new):
        return f"{new} is not an action name"
    if not refs.exists(hass, kind, new, switch_id or "", refs.created_scenes(hass)):
        return f"{kind} {new} does not exist (use force to write it anyway)"
    if kind == "service" and not hass.services.has_service(*new.split(".", 1)):
        return f"action {new} does not exist (use force to write it anyway)"
    return None


@callback
def async_follow_renames(hass: HomeAssistant) -> None:
    """Carry entity id renames into the stored switches."""
    @callback
    def renamed_entity(data) -> bool:
        return data["action"] == "update" and "old_entity_id" in data

    async def apply(old: str, new: str) -> None:
        results = await async_replace(hass, [("entity", old, new)])
        if results:
            LOGGER.info(
                "%s was renamed to %s, updated switches: %s",
                old, new, ", ".join(str(r["name"]) for r in results),
            )

    @callback
    def handle(event) -> None:
        # Tasks take the edit lock in the order the renames happened
        hass.async_create_task(apply(event.data["old_entity_id"], event.data["entity_id"]))

    hass.bus.async_listen(
        er.EVENT_ENTITY_REGISTRY_UPDATED, handle, event_filter=renamed_entity
    )
