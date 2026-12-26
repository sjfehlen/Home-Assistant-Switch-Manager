from datetime import timedelta

import pytest
from homeassistant.components.repairs import repairs_flow_manager
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import Context
from homeassistant.exceptions import ServiceValidationError, Unauthorized
from homeassistant.helpers import (
    area_registry as ar, device_registry as dr, entity_registry as er, issue_registry as ir,
)
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry, MockUser, async_fire_time_changed,
)

from custom_components.switch_manager import issues, references as refs
from custom_components.switch_manager.const import DOMAIN
from custom_components.switch_manager.models import ManagedSwitchConfig


async def add_switch(hass, manager, sequence, blueprint="test-remote", **extra):
    buttons = [{"actions": [
        {"mode": "single", "sequence": sequence},
        {"mode": "single", "sequence": []},
    ]}]
    switch = ManagedSwitchConfig(
        hass, manager["blueprints"].get(blueprint, blueprint), manager["store"].get_available_id(),
        {"name": "Hall", "identifier": "abc", "buttons": buttons, **extra},
    )
    manager["managed_switches"][switch.id] = switch
    await switch.start()
    if switch.valid_blueprint:
        await manager["store"].set_managed_switch(switch)
    else:
        manager["store"].data.managed_switches[switch.id] = {
            "name": "Hall", "blueprint": blueprint, "identifier": "abc", "enabled": True,
            "buttons": buttons, **extra,
        }
    await hass.async_block_till_done()
    return switch


async def settle(hass):
    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=10))
    await hass.async_block_till_done()


def the_issue(hass, switch_id="0"):
    return ir.async_get(hass).async_get_issue(DOMAIN, issues.issue_id(switch_id))


def values(found):
    return {(ref["type"], ref["value"]) for ref in found}


async def test_finds_only_what_is_really_missing(hass, manager):
    registry = er.async_get(hass)
    disabled = registry.async_get_or_create(
        "light", "test", "1", disabled_by=er.RegistryEntryDisabler.USER
    )
    hass.states.async_set("sensor.yaml_only", "1")
    hass.services.async_register("notify", "phone", lambda call: None)
    await add_switch(hass, manager, [
        {"action": "notify.phone", "data": {
            "message": "light.in_a_text", "actions": [{"action": "open.gate"}],
            "file": "picture.jpg",
        }},
        {"action": "notify.old_phone", "data": {}},
        {"action": "esphome.asleep"},
        {"action": "nothing.loaded"},
        {"service": "notify.phone", "target": {
            "entity_id": [disabled.entity_id, "sensor.yaml_only", "light.gone", "all"],
            "device_id": "0123456789abcdef0123456789abcdef",
            "area_id": "nowhere",
        }},
        {"service": "notify.phone", "data": {"device_id": "bf1234tuya", "entity_id": "{{ x }}"}},
        {"if": [{"condition": "template", "value_template":
                 "{{ is_state('binary_sensor.gone', 'on') and states.fan.gone_too.state"
                 " and states('sensor.' ~ name) and states('sensor.yaml_only') }}"}],
         "then": [{"scene": "scene.gone"}]},
        {"service": "notify.phone", "data": {"scene_id": "before", "snapshot_entities": "light.a, light.b"}},
        {"scene": "scene.before"},
    ], variables={"speaker": "media_player.gone"}, area="attic",
        lights={"night": {"entity": "sun.gone"}, "leds": {"0": {"entity": "lock.gone", "active": ["x.y"]}}})

    assert values(refs.missing(hass, "0")) == {
        ("service", "notify.old_phone"),
        ("entity", "light.gone"),
        ("device", "0123456789abcdef0123456789abcdef"),
        ("area", "nowhere"),
        ("area", "attic"),
        ("entity", "binary_sensor.gone"),
        ("entity", "fan.gone_too"),
        ("entity", "scene.gone"),
        ("entity", "light.a"),
        ("entity", "light.b"),
        ("entity", "media_player.gone"),
        ("entity", "sun.gone"),
        ("entity", "lock.gone"),
    }


async def test_issue_raised_and_cleared(hass, manager):
    await add_switch(hass, manager, [{"service": "a.b", "target": {"entity_id": "light.gone"}}])
    await settle(hass)
    issue = the_issue(hass)
    assert issue.is_fixable
    assert issue.translation_placeholders == {"name": "Hall", "items": "- entity `light.gone`"}

    hass.states.async_set("light.gone", "on")
    await settle(hass)
    assert the_issue(hass) is None


async def test_replace_service_and_dry_run(hass, manager):
    hass.states.async_set("light.new", "on")
    switch = await add_switch(hass, manager, [
        {"service": "light.turn_on", "target": {"entity_id": "light.old"}},
        {"delay": "{{ 1 if is_state('light.old', 'on') and states.light.old.state"
                  " and states('light.old_two') else 2 }}"},
    ], variables={"lamp": "light.old"})
    call = {"old": "light.old", "new": "light.new"}

    preview = await hass.services.async_call(
        DOMAIN, "replace_reference", {**call, "dry_run": True}, blocking=True, return_response=True
    )
    assert len(preview["switches"][0]["changes"][0]["locations"]) == 3
    assert switch.variables == {"lamp": "light.old"}

    await hass.services.async_call(DOMAIN, "replace_reference", call, blocking=True)
    await hass.async_block_till_done()
    sequence = switch.buttons[0].actions[0].sequence
    assert sequence[0] == {"action": "light.turn_on", "target": {"entity_id": "light.new"}}
    assert sequence[1]["delay"] == (
        "{{ 1 if is_state('light.new', 'on') and states.light.new.state"
        " and states('light.old_two') else 2 }}"
    )
    assert switch.variables == {"lamp": "light.new"}
    stored = refs._plain(manager["store"].data.managed_switches["0"])
    assert stored["buttons"][0]["actions"][0]["sequence"] == sequence
    assert stored["variables"] == {"lamp": "light.new"}

    listed = await hass.services.async_call(
        DOMAIN, "list_references", {}, blocking=True, return_response=True
    )
    assert ("entity", "light.new") in values(listed["switches"][0]["references"])

    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(
            DOMAIN, "replace_reference", {"old": "light.new", "new": "light.typo"}, blocking=True
        )


async def test_services_are_admin_only(hass, manager):
    user = MockUser().add_to_hass(hass)
    with pytest.raises(Unauthorized):
        await hass.services.async_call(
            DOMAIN, "list_references", {}, blocking=True, return_response=True,
            context=Context(user_id=user.id),
        )


async def test_follows_entity_renames(hass, manager):
    registry = er.async_get(hass)
    first = registry.async_get_or_create("light", "test", "1", object_id_base="one")
    switch = await add_switch(
        hass, manager, [{"service": "light.turn_on", "target": {"entity_id": first.entity_id}}]
    )
    registry.async_update_entity(first.entity_id, new_entity_id="light.two")
    registry.async_update_entity("light.two", new_entity_id="light.three")
    await hass.async_block_till_done()
    assert switch.buttons[0].actions[0].sequence[0]["target"]["entity_id"] == "light.three"


async def start_flow(hass, step):
    flows = repairs_flow_manager(hass)
    result = await flows.async_init(DOMAIN, data={"issue_id": issues.issue_id("0")})
    assert result["type"] == "menu"
    return flows, await flows.async_configure(result["flow_id"], {"next_step_id": step})


async def test_repair_replaces(hass, manager):
    area = ar.async_get(hass).async_create("Loft")
    hass.states.async_set("light.new", "on")
    switch = await add_switch(
        hass, manager, [{"service": "a.b", "target": {"entity_id": "light.gone"}}], area="attic"
    )
    await settle(hass)
    flows, form = await start_flow(hass, "fix")
    again = await flows.async_configure(form["flow_id"], {})
    assert again["errors"] == {"base": "nothing_chosen"}
    done = await flows.async_configure(
        form["flow_id"], {"entity light.gone": "light.new", "area attic": area.id}
    )
    assert done["type"] == "create_entry"
    await settle(hass)
    assert the_issue(hass) is None
    assert switch.area == area.id
    assert switch.buttons[0].actions[0].sequence[0]["target"]["entity_id"] == "light.new"


async def test_ignore_lasts_until_something_else_goes_missing(hass, manager):
    switch = await add_switch(hass, manager, [{"service": "a.b", "target": {"entity_id": "light.gone"}}])
    await settle(hass)
    _, result = await start_flow(hass, "ignore")
    assert result["reason"] == "ignored"
    await settle(hass)
    issues.async_check(hass)
    assert the_issue(hass).dismissed_version

    switch.variables = {"other": "light.also_gone"}
    await manager["store"].set_managed_switch(switch)
    await settle(hass)
    assert the_issue(hass).dismissed_version is None


async def test_missing_blueprint_is_replaced_keeping_actions(hass, manager):
    sequence = [{"action": "a.b"}]
    await add_switch(hass, manager, sequence, blueprint="removed-blueprint")
    await settle(hass)
    assert "blueprint `removed-blueprint`" in the_issue(hass).translation_placeholders["items"]
    flows, form = await start_flow(hass, "fix")
    done = await flows.async_configure(form["flow_id"], {"blueprint removed-blueprint": "test-remote"})
    assert done["type"] == "create_entry"
    switch = manager["managed_switches"]["0"]
    assert switch.valid_blueprint
    assert switch.buttons[0].actions[0].sequence == sequence


async def test_identifier_devices_are_only_judged_when_known(hass, manager):
    # Without Z-Wave JS loaded nothing can be said
    assert refs.identifier_exists(hass, "node_id", "7")
    entry = MockConfigEntry(domain="zwave_js", state=ConfigEntryState.LOADED)
    entry.add_to_hass(hass)
    dr.async_get(hass).async_get_or_create(
        config_entry_id=entry.entry_id, identifiers={("zwave_js", "123456-7")}
    )
    assert refs.identifier_exists(hass, "node_id", "7")
    assert not refs.identifier_exists(hass, "node_id", "8")
    # So teardown does not try to unload an integration that is not installed
    entry.mock_state(hass, ConfigEntryState.NOT_LOADED)
