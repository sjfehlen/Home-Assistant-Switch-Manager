"""One repair per switch that refers to something that is gone."""
from homeassistant.const import (
    EVENT_HOMEASSISTANT_STOP,
    EVENT_SERVICE_REGISTERED,
    EVENT_SERVICE_REMOVED,
    EVENT_STATE_CHANGED,
)
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import (
    area_registry as ar,
    device_registry as dr,
    entity_registry as er,
    floor_registry as fr,
    issue_registry as ir,
    label_registry as lr,
)
from homeassistant.helpers.debounce import Debouncer
from homeassistant.helpers.event import async_call_later
from homeassistant.helpers.start import async_at_started

from .const import DOMAIN, CONF_STORE, LOGGER
from . import references as refs

COOLDOWN = 3
# Integrations that are slow to add entities get a second look
SETTLE = 180
PREFIX = "switch_"
SUFFIX = "_missing"


def issue_id(switch_id: str) -> str:
    return f"{PREFIX}{switch_id}{SUFFIX}"


def describe(hass: HomeAssistant, ref: dict) -> str:
    kind = "action" if ref["type"] == "service" else ref["type"]
    return f"{kind} `{ref['value']}`"


@callback
def async_check(hass: HomeAssistant) -> None:
    """Raise, update and clear the repairs."""
    registry = ir.async_get(hass)
    wanted = set()
    scenes = refs.created_scenes(hass)
    for switch_id, config in refs.switches(hass).items():
        try:
            gone = refs.missing(hass, switch_id, scenes)
        except Exception:  # a switch stored in an unexpected shape must not stop the rest
            LOGGER.exception("switch:%s could not be checked", switch_id)
            wanted.add(issue_id(switch_id))
            continue
        if not gone:
            continue
        key = issue_id(switch_id)
        wanted.add(key)
        signature = sorted(f"{ref['type']}:{ref['value']}" for ref in gone)
        existing = registry.async_get_issue(DOMAIN, key)
        # An ignored repair comes back when something else goes missing
        if (existing and existing.dismissed_version and existing.data
                and not set(signature) <= set(str(existing.data.get("missing", "")).split("\n"))):
            ir.async_ignore_issue(hass, DOMAIN, key, False)
        ir.async_create_issue(
            hass,
            domain=DOMAIN,
            issue_id=key,
            data={"switch_id": switch_id, "missing": "\n".join(signature)},
            is_fixable=True,
            is_persistent=True,
            learn_more_url=f"/switch_manager/edit/{switch_id}",
            severity=ir.IssueSeverity.WARNING,
            translation_key="missing_references",
            translation_placeholders={
                "name": str(config.name),
                "items": "\n".join(f"- {describe(hass, ref)}" for ref in gone),
            },
        )
    for domain, key in list(registry.issues):
        if domain == DOMAIN and key.endswith(SUFFIX) and key not in wanted:
            ir.async_delete_issue(hass, DOMAIN, key)


@callback
def async_setup_issues(hass: HomeAssistant) -> None:
    """Check once Home Assistant has started, then whenever something changes."""
    async def check() -> None:
        async_check(hass)

    debouncer = Debouncer(hass, LOGGER, cooldown=COOLDOWN, immediate=False, function=check)

    @callback
    def changed(*_) -> None:
        debouncer.async_schedule_call()

    @callback
    def added_or_removed(data) -> bool:
        return data.get("old_state") is None or data.get("new_state") is None

    @callback
    def started(_) -> None:
        for event in (
            er.EVENT_ENTITY_REGISTRY_UPDATED,
            dr.EVENT_DEVICE_REGISTRY_UPDATED,
            ar.EVENT_AREA_REGISTRY_UPDATED,
            fr.EVENT_FLOOR_REGISTRY_UPDATED,
            lr.EVENT_LABEL_REGISTRY_UPDATED,
            EVENT_SERVICE_REGISTERED,
            EVENT_SERVICE_REMOVED,
        ):
            hass.bus.async_listen(event, changed)
        hass.bus.async_listen(EVENT_STATE_CHANGED, changed, event_filter=added_or_removed)
        # Saves, deletes and reloads
        hass.data[DOMAIN][CONF_STORE].listeners.append(changed)
        changed()
        cancel_settle = async_call_later(hass, SETTLE, changed)

        @callback
        def stop(_) -> None:
            cancel_settle()
            debouncer.async_shutdown()

        hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STOP, stop)

    async_at_started(hass, started)
