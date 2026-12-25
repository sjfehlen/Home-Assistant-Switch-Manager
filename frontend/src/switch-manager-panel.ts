import { LitElement, html, css } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { loadHaComponents } from "./load-ha-components";
import type { HomeAssistant, Panel, Route } from "./types";
import {
  HOME_PATH,
  navigate,
  goHome,
  dialogHistorySettled,
  hasOpenDialog,
  hasUnsavedDialogInput,
  closeOpenDialogs,
} from "./helpers";

import "./switch-manager-index";
import "./switch-manager-switch-editor";
import type { SwitchManagerSwitchEditor } from "./switch-manager-switch-editor";
import "./switch-manager-change-device";
import type { SwitchManagerChangeDevice } from "./switch-manager-change-device";

// HA runtime components the panel + action editor depend on. loadHaComponents()
// drives HA's config/automation route loader, which transitively registers the
// whole selector/service-control tree the editor needs (so they match the live
// hass instead of being frozen in our bundle).
const HA_COMPONENTS = [
  "ha-automation-action",
  "ha-service-control",
  "ha-selector",
  "ha-yaml-editor",
  "ha-card",
  "ha-alert",
  "ha-svg-icon",
  "ha-icon-button",
  "ha-menu-button",
  "ha-switch",
  "ha-formfield",
];

// After this long without interaction the panel shows the switch list again.
const IDLE_MS = 5 * 60 * 1000;
const ACTIVE_KEY = "switch_manager:last-active";
const VIEW_KEY = "switch_manager:last-view";
const ACTIVITY_EVENTS = [
  "pointerdown",
  "pointermove",
  "keydown",
  "wheel",
  "touchmove",
  "scroll",
];

function readStored(key: string): string {
  try {
    return localStorage.getItem(key) || "";
  } catch {
    return "";
  }
}

function writeStored(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage unavailable: idle return just won't survive a reload.
  }
}

@customElement("switch-manager-panel")
export class SwitchManagerPanel extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;
  @property({ type: Boolean }) narrow = false;
  @property({ attribute: false }) panel!: Panel;

  @state() private _params: Record<string, string> = {};
  @state() private _componentsLoaded = false;
  private _route?: Route;
  // Read before the first route is applied, which would overwrite it.
  private _storedView = readStored(VIEW_KEY);
  private _lastActive = Number(readStored(ACTIVE_KEY)) || 0;
  private _lastWrite = 0;
  private _idleTimer?: number;

  @property({ attribute: false })
  set route(route: Route) {
    this._route = route;
    const parts = route.path.split("/");
    if (parts[1] === "new") {
      this._params = { action: "new", blueprint: parts[2] };
    } else if (parts[1] === "edit") {
      this._params = { action: "edit", id: parts[2] };
    } else if (parts[1] === "change") {
      this._params = { action: "change", id: parts[2], blueprint: parts[3] };
    } else {
      this._params = {};
    }
    if (this._componentsLoaded) writeStored(VIEW_KEY, route.path);
  }

  get route(): Route | undefined {
    return this._route;
  }

  connectedCallback() {
    super.connectedCallback();
    ACTIVITY_EVENTS.forEach((type) =>
      window.addEventListener(type, this._onActivity, {
        capture: true,
        passive: true,
      })
    );
    document.addEventListener("visibilitychange", this._onVisibility);
    this._idleTimer = window.setInterval(() => this._checkIdle(), 15000);
    // HA re-attaches the same element after a long spell in the background.
    if (this._componentsLoaded) this._checkIdle();
  }

  disconnectedCallback() {
    ACTIVITY_EVENTS.forEach((type) =>
      window.removeEventListener(type, this._onActivity, { capture: true })
    );
    document.removeEventListener("visibilitychange", this._onVisibility);
    window.clearInterval(this._idleTimer);
    super.disconnectedCallback();
  }

  private _onVisibility = () => {
    if (!document.hidden) this._checkIdle();
  };

  private _onActivity = () => {
    if (!this._componentsLoaded) return;
    // Coming back after a sleep: handle the expiry before this interaction
    // restarts the clock.
    this._checkIdle();
    this._touch();
  };

  private _touch() {
    this._lastActive = Date.now();
    if (this._lastActive - this._lastWrite > 1000) {
      this._lastWrite = this._lastActive;
      writeStored(ACTIVE_KEY, String(this._lastActive));
    }
  }

  private get _expired(): boolean {
    return this._lastActive > 0 && Date.now() - this._lastActive >= IDLE_MS;
  }

  private _checkIdle() {
    if (!this._expired) return;
    this._touch();
    this._returnHome();
  }

  private async _returnHome() {
    if (
      location.pathname !== HOME_PATH &&
      !location.pathname.startsWith(`${HOME_PATH}/`)
    ) {
      return;
    }
    const editor = this.shadowRoot?.querySelector<
      SwitchManagerSwitchEditor | SwitchManagerChangeDevice
    >("switch-manager-switch-editor, switch-manager-change-device");
    // Never throw away unsaved work.
    if (editor?.isDirty || hasUnsavedDialogInput()) return;
    if (hasOpenDialog()) {
      closeOpenDialogs();
      await dialogHistorySettled();
    } else if (history.state?.dialog) {
      // A dialog of Home Assistant's own is open; leave it alone.
      return;
    }
    await goHome();
  }

  // First view after the panel is (re)opened: the last one within the idle
  // window, the switch list after it.
  private _restoreView() {
    const path = this._route?.path || "";
    const recent = this._lastActive > 0 && !this._expired;
    if (
      location.pathname === HOME_PATH &&
      recent &&
      this._storedView.startsWith("/edit/")
    ) {
      navigate(`${HOME_PATH}${this._storedView}`);
      return;
    }
    writeStored(VIEW_KEY, path);
    // Only a stale in-panel entry goes home; a link from elsewhere is honoured.
    if (this._expired && history.state?.from?.startsWith(HOME_PATH)) {
      this._returnHome();
    }
  }

  render() {
    if (!this._componentsLoaded) {
      return html`<div class="loading">Loading…</div>`;
    }
    if (this._params.action === "change") {
      return html`
        <switch-manager-change-device
          .hass=${this.hass}
          .narrow=${this.narrow}
          .params=${this._params}
        ></switch-manager-change-device>
      `;
    }
    if ("action" in this._params) {
      return html`
        <switch-manager-switch-editor
          .hass=${this.hass}
          .narrow=${this.narrow}
          .route=${this._route}
          .panel=${this.panel}
          .params=${this._params}
        ></switch-manager-switch-editor>
      `;
    }
    return html`
      <switch-manager-index
        .hass=${this.hass}
        .narrow=${this.narrow}
        .route=${this._route}
        .panel=${this.panel}
      ></switch-manager-index>
    `;
  }

  async firstUpdated() {
    this.hass.loadFragmentTranslation("config");
    this.hass.loadBackendTranslation("title");
    this.hass.loadBackendTranslation("device_automation");
    this.hass.loadBackendTranslation("config");
    // Backend translations the selector/service-control tree needs to resolve
    // entity states, services and selector labels (without these the Option
    // dropdown and Targets stay empty).
    this.hass.loadBackendTranslation("services");
    this.hass.loadBackendTranslation("selector");
    this.hass.loadBackendTranslation("entity_component");
    this._applyTheme();
    try {
      await loadHaComponents(HA_COMPONENTS);
    } catch (err) {
      // Non-fatal: log and continue so the panel still renders.
      console.error("switch_manager: loadHaComponents failed", err);
    }
    this._componentsLoaded = true;
    await this.updateComplete;
    this._restoreView();
    this._touch();
  }

  updated(changedProps: Map<string, unknown>) {
    super.updated(changedProps);
    const oldHass = changedProps.get("hass") as HomeAssistant | undefined;
    if (oldHass && oldHass.themes !== this.hass.themes) {
      this._applyTheme();
    }
  }

  provideHass(el: any) {
    el.hass = this.hass;
  }

  private _applyTheme() {
    this.style.backgroundColor = "var(--primary-background-color)";
    this.style.color = "var(--primary-text-color)";
    this.style.fontFamily = "var(--ha-font-family-body, Roboto, sans-serif)";
  }

  static styles = css`
    :host {
      display: block;
    }
    .loading {
      padding: 24px;
      color: var(--secondary-text-color);
    }
  `;
}
