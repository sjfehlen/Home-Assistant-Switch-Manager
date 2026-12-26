"""Fix a switch's missing references from the Repairs menu."""
import voluptuous as vol
from homeassistant.components.repairs import RepairsFlow
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import issue_registry as ir, selector

from .const import DOMAIN
from .editor import async_replace, compatible_blueprints
from .issues import async_check
from . import references as refs

APPLY_ALL = "apply_to_all_switches"


def _options(options: list) -> selector.SelectSelector:
    return selector.SelectSelector(selector.SelectSelectorConfig(
        options=options, mode=selector.SelectSelectorMode.DROPDOWN, custom_value=False,
    ))


def _picker(hass: HomeAssistant, switch_id: str, ref: dict):
    """The selector for a replacement, or None when there is nothing to offer."""
    kind = ref["type"]
    if kind == "entity":
        return selector.EntitySelector()
    if kind == "device":
        return selector.DeviceSelector()
    if kind == "identifier":
        config = refs.switches(hass)[switch_id]
        domain = "zha" if config.blueprint.identifier_key == "device_ieee" else "zwave_js"
        return selector.DeviceSelector(selector.DeviceSelectorConfig(integration=domain))
    if kind == "area":
        return selector.AreaSelector()
    if kind == "floor":
        return selector.FloorSelector()
    if kind == "label":
        return selector.LabelSelector()
    if kind == "service":
        return _options(sorted(
            f"{domain}.{service}"
            for domain, services in hass.services.async_services().items()
            for service in services
        ))
    if kind == "blueprint":
        fitting = compatible_blueprints(hass, refs.snapshot(hass, switch_id)["buttons"])
        if not fitting:
            return None
        return _options([
            {"value": b.id, "label": f"{b.service}: {b.name} ({b.id})"}
            for b in sorted(fitting, key=lambda b: (b.service, b.name))
        ])
    return None


def _identifier_of(hass: HomeAssistant, domain: str, device_id: str) -> str | None:
    """The identifier a switch uses for the picked device."""
    from homeassistant.helpers import device_registry as dr

    device = dr.async_get(hass).async_get(device_id)
    for found, identifier, *_ in device.identifiers if device else []:
        if found == domain:
            if domain == "zha":
                return identifier
            parts = identifier.split("-")
            if len(parts) > 1:
                return parts[1]
    return None


class MissingReferencesFlow(RepairsFlow):

    def __init__(self, switch_id: str) -> None:
        self.switch_id = switch_id
        # Form field -> reference, fixed when the form is shown
        self._fields: dict = {}

    def _placeholders(self, gone: list) -> dict:
        config = refs.switches(self.hass)[self.switch_id]
        where = "\n".join(
            f"- {ref['type']} `{ref['value']}`: {', '.join(ref['locations'])}" for ref in gone
        )
        return {"name": str(config.name), "items": where}

    async def async_step_init(self, user_input=None):
        if self.switch_id not in refs.switches(self.hass):
            return self.async_abort(reason="switch_gone")
        gone = refs.missing(self.hass, self.switch_id)
        if not gone:
            async_check(self.hass)
            return self.async_abort(reason="already_fixed")
        return self.async_show_menu(
            step_id="init",
            menu_options=["fix", "ignore"],
            description_placeholders=self._placeholders(gone),
        )

    async def async_step_ignore(self, user_input=None):
        ir.async_ignore_issue(self.hass, DOMAIN, self.issue_id, True)
        # Aborting keeps the issue, finishing would delete it
        return self.async_abort(reason="ignored")

    async def async_step_fix(self, user_input=None):
        errors = {}
        if user_input is not None:
            errors = await self._replace(user_input)
            if not errors:
                if refs.missing(self.hass, self.switch_id):
                    async_check(self.hass)
                    return self.async_abort(reason="partly_fixed")
                return self.async_create_entry(data={})

        gone = refs.missing(self.hass, self.switch_id)
        self._fields = {}
        schema = {}
        for ref in gone:
            picker = _picker(self.hass, self.switch_id, ref)
            if picker is None:
                continue
            field = f"{ref['type']} {ref['value']}"
            self._fields[field] = ref
            schema[vol.Optional(field)] = picker
        if not schema:
            return self.async_abort(reason="nothing_to_pick")
        schema[vol.Required(APPLY_ALL, default=True)] = selector.BooleanSelector()
        schema = vol.Schema(schema)
        if user_input is not None:
            schema = self.add_suggested_values_to_schema(schema, user_input)
        return self.async_show_form(
            step_id="fix",
            data_schema=schema,
            errors=errors,
            description_placeholders=self._placeholders(gone),
        )

    async def _replace(self, user_input: dict) -> dict:
        everywhere, here = [], []
        for field, ref in self._fields.items():
            new = user_input.get(field)
            if not new:
                continue
            kind, old = ref["type"], ref["value"]
            if kind == "identifier":
                config = refs.switches(self.hass)[self.switch_id]
                domain = "zha" if config.blueprint.identifier_key == "device_ieee" else "zwave_js"
                new = _identifier_of(self.hass, domain, new)
                if new is None:
                    return {"base": "no_identifier"}
            # Identifiers and blueprints belong to this switch only
            (here if kind in ("identifier", "blueprint") else everywhere).append((kind, old, new))
        if not everywhere and not here:
            return {"base": "nothing_chosen"}
        try:
            # A new blueprint first, so its actions are loaded for the rest
            here.sort(key=lambda r: r[0] != "blueprint")
            if here:
                await async_replace(self.hass, here, self.switch_id)
            if everywhere:
                await async_replace(
                    self.hass, everywhere, None if user_input.get(APPLY_ALL) else self.switch_id
                )
        except HomeAssistantError:
            return {"base": "failed"}
        return {}


async def async_create_fix_flow(hass: HomeAssistant, issue_id: str, data: dict | None) -> RepairsFlow:
    return MissingReferencesFlow(str((data or {}).get("switch_id")))
