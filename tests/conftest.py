"""Needs pytest-homeassistant-custom-component; run `pytest` from the repo root."""
from unittest.mock import patch

import pytest
from homeassistant.setup import async_setup_component

from custom_components.switch_manager.const import DOMAIN

BLUEPRINT = """
name: Test remote
service: Test
event_type: test_remote_event
identifier_key: id
buttons:
  - actions:
      - title: press
      - title: hold
"""


@pytest.fixture(autouse=True)
def custom_integrations(enable_custom_integrations):
    yield


@pytest.fixture
async def manager(hass, tmp_path):
    """Switch Manager with one test blueprint, in a throwaway config folder."""
    hass.config.config_dir = str(tmp_path)
    folder = tmp_path / "blueprints" / DOMAIN
    folder.mkdir(parents=True)
    (folder / "test-remote.yaml").write_text(BLUEPRINT)
    with patch("custom_components.switch_manager.deploy_blueprints"):
        assert await async_setup_component(hass, "repairs", {})
        assert await async_setup_component(hass, DOMAIN, {})
    await hass.async_block_till_done()
    return hass.data[DOMAIN]
