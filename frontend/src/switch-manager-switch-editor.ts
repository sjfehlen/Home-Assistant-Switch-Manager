import "./switch-manager-button-icons";
import { buttonLabel } from "./mapping";
import "./switch-manager-lights";
import {
  SCREEN, flashShapes, lightShapes, lightStyles, subscribeLights, finishedLights,
  flashWaiting,
} from "./lights";
import type { FlashSettings, FlashState, LightState, SwitchLights } from "./lights";
import { LitElement, html, css, nothing, render, svg as svgPart } from "lit";
import { customElement, property, state, query } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import type {
  HomeAssistant,
  Panel,
  Route,
  Blueprint,
  SwitchConfig,
  ConfigsResponse,
  BlueprintsResponse,
  SaveConfigResponse,
} from "./types";
import {
  SCRIPT_MODES,
  wsType,
  navigateTo,
  navigate,
  goHome,
  createEmptyConfig,
  showToast,
  showDialog,
  assetUrl,
  identifiersOf,
} from "./helpers";

import "./switch-manager-button-actions";
import "./switch-manager-menu";
import "./switch-manager-fab";
import { pageStyles } from "./styles";

// MDI icon paths
const mdiArrowLeft =
  "M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z";
const mdiDotsVertical =
  "M12,16A2,2 0 0,1 14,18A2,2 0 0,1 12,20A2,2 0 0,1 10,18A2,2 0 0,1 12,16M12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12A2,2 0 0,1 12,10M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8A2,2 0 0,1 10,6A2,2 0 0,1 12,4Z";
const mdiIdentifier =
  "M10 7V9H9V15H10V17H6V15H7V9H6V7H10M16 7C17.11 7 18 7.9 18 9V15C18 16.11 17.11 17 16 17H12V7M16 9H14V15H16V9Z";
const mdiRename =
  "M18,17H10.5L12.5,15H18M6,17V14.5L13.88,6.65C14.07,6.45 14.39,6.45 14.59,6.65L16.35,8.41C16.55,8.61 16.55,8.92 16.35,9.12L8.47,17M19,3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3Z";
const mdiRotate =
  "M16.89,15.5L18.31,16.89C19.21,15.73 19.76,14.39 19.93,13H17.91C17.77,13.87 17.43,14.72 16.89,15.5M13,17.9V19.92C14.39,19.75 15.74,19.21 16.9,18.31L15.46,16.87C14.71,17.41 13.87,17.76 13,17.9M19.93,11C19.76,9.61 19.21,8.27 18.31,7.11L16.89,8.53C17.43,9.28 17.77,10.13 17.91,11M15.55,5.55L11,1V4.07C7.06,4.56 4,7.92 4,12C4,16.08 7.05,19.44 11,19.93V17.91C8.16,17.43 6,14.97 6,12C6,9.03 8.16,6.57 11,6.09V10L15.55,5.55Z";
const mdiHome =
  "M10,20V14H14V20H19V12H22L12,3L2,12H5V20H10Z";
const mdiVariables =
  "M8,3A2,2 0 0,0 6,5V9A2,2 0 0,1 4,11H3V13H4A2,2 0 0,1 6,15V19A2,2 0 0,0 8,21H10V19H8V14A2,2 0 0,0 6,12A2,2 0 0,0 8,10V5H10V3M16,3A2,2 0 0,1 18,5V9A2,2 0 0,0 20,11H21V13H20A2,2 0 0,0 18,15V19A2,2 0 0,1 16,21H14V19H16V14A2,2 0 0,1 18,12A2,2 0 0,1 16,10V5H14V3H16Z";
const mdiCopy =
  "M19,21H8V7H19M19,5H8A2,2 0 0,0 6,7V21A2,2 0 0,0 8,23H19A2,2 0 0,0 21,21V7A2,2 0 0,0 19,5M16,1H4A2,2 0 0,0 2,3V17H4V3H16V1Z";
const mdiSwap =
  "M21,9L17,5V8H10V10H17V13M7,11L3,15L7,19V16H14V14H7V11Z";
const mdiDelete =
  "M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z";
const mdiSave =
  "M15,9H5V5H15M12,19A3,3 0 0,1 9,16A3,3 0 0,1 12,13A3,3 0 0,1 15,16A3,3 0 0,1 12,19M17,3H5C3.89,3 3,3.9 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V7L17,3Z";
const mdiSwitchIcon =
  "M13 5C15.21 5 17 6.79 17 9C17 10.5 16.2 11.77 15 12.46V11.24C15.61 10.69 16 9.89 16 9C16 7.34 14.66 6 13 6S10 7.34 10 9C10 9.89 10.39 10.69 11 11.24V12.46C9.8 11.77 9 10.5 9 9C9 6.79 10.79 5 13 5M20 20.5C19.97 21.32 19.32 21.97 18.5 22H13C12.62 22 12.26 21.85 12 21.57L8 17.37L8.74 16.6C8.93 16.39 9.2 16.28 9.5 16.28H9.7L12 18V9C12 8.45 12.45 8 13 8S14 8.45 14 9V13.47L15.21 13.6L19.15 15.79C19.68 16.03 20 16.56 20 17.14V20.5M20 2H4C2.9 2 2 2.9 2 4V12C2 13.11 2.9 14 4 14H8V12L4 12L4 4H20L20 12H18V14H20V13.96L20.04 14C21.13 14 22 13.09 22 12V4C22 2.9 21.11 2 20 2Z";

@customElement("switch-manager-switch-editor")
export class SwitchManagerSwitchEditor extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;
  @property({ type: Boolean }) narrow = false;
  @property({ attribute: false }) panel!: Panel;
  @property({ attribute: false }) route?: Route;
  @property({ attribute: false }) params!: Record<string, string>;

  @property({ attribute: false }) blueprint?: Blueprint;
  @property({ attribute: false }) config?: SwitchConfig;
  @property({ type: Boolean }) disabled = false;

  @state() private _subscribedMonitor?: () => void;
  @state() private _reloadListener?: () => void;
  @state() private _updateListener?: () => void;
  @state() private sequence: unknown[] = [];
  @state() private button_index = 0;
  @state() private action_index = 0;
  @state() private is_new = true;
  @state() private _is_yaml = false;
  @state() private _dirty = false;
  @state() private _debug = false;
  @state() private _block_save = false;
  @state() private _errors?: string;
  @state() private _loadError?: string;
  // What the real lights are showing, once the device has answered.
  @state() private _lightStates: LightState[] = [];
  private _lightsUnsubscribe?: () => void;
  private _lightsRequest = 0;
  @state() private _flashState?: FlashState;
  @state() private _blink?: { color: string; brightness: number; count: number };
  @state() private _savedFlash?: FlashSettings;
  // What is under the picture, for a device with lights.
  @state() private _view: "actions" | "lights" = "actions";
  @state() private _iconOpen = false;
  private _blinks = 0;
  private _blinkTimer?: number;
  // Which view the editor state belongs to ("edit:<id>" / "new:<blueprint>").
  private _loadedKey = "";

  get isDirty(): boolean {
    return this._dirty && !this._loadError;
  }

  @query("#switch-svg") svg!: SVGSVGElement;
  @query("switch-manager-button-actions")
  button_actions!: HTMLElement & { flash: (idx: number) => void };
  @query("ha-yaml-editor") _yamlEditor?: HTMLElement & {
    setValue: (v: unknown) => void;
  };

  render() {
    if (!this.config) {
      return html`
        <div class="toolbar">
          ${this._renderBackButton()}
          <div class="main-title">Switch Manager</div>
        </div>
        <div class="state-message">
          ${this._loadError
            ? html`<ha-alert alert-type="error">${this._loadError}</ha-alert>`
            : "Loading…"}
        </div>
      `;
    }

    const hasError = !!this.config._error;
    const view = this.blueprint?.lights ? this._view : "actions";

    return html`
      <div class="toolbar">
        ${this._renderBackButton()}
        <div class="main-title">${this.config.name}</div>
        <switch-manager-menu align="left">
          <div
            class="menu-item"
            ?disabled=${!this.config || hasError}
            @click=${() => this._showIdentifierAutoDiscoveryDialog()}
          >
            <ha-svg-icon .path=${mdiIdentifier}></ha-svg-icon>
            Identifier
          </div>
          <div class="menu-item" @click=${() => this._showRenameDialog()}>
            <ha-svg-icon .path=${mdiRename}></ha-svg-icon>
            Rename & describe
          </div>
          <div class="menu-item" @click=${this._showRoomDialog}>
            <ha-svg-icon .path=${mdiHome}></ha-svg-icon>
            Room
          </div>
          <div class="menu-item" @click=${this._rotate}>
            <ha-svg-icon .path=${mdiRotate}></ha-svg-icon>
            Rotate
          </div>
          <div
            class="menu-item"
            ?disabled=${!this.config || hasError}
            @click=${this._showVariablesEditorDialog}
          >
            <ha-svg-icon .path=${mdiVariables}></ha-svg-icon>
            Variables
          </div>
          <div
            class="menu-item"
            ?disabled=${!this.config || hasError}
            @click=${this._showCopyFromDialog}
          >
            <ha-svg-icon .path=${mdiCopy}></ha-svg-icon>
            Copy From
          </div>
          <div
            class="menu-item"
            ?disabled=${this.is_new || !this.config.valid_blueprint}
            @click=${this._changeDevice}
          >
            <ha-svg-icon .path=${mdiSwap}></ha-svg-icon>
            Change device
          </div>
          <div
            class="menu-item"
            ?disabled=${!this.config || this.is_new || hasError}
            @click=${this._toggleEnabled}
          >
            <ha-svg-icon .path=${"M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4M9,9V15H15V9"}></ha-svg-icon>
            ${this.config?.enabled ? "Disable" : "Enable"}
          </div>
          <div class="menu-divider"></div>
          <div
            class="menu-item"
            ?disabled=${!this.config || this.is_new || hasError}
            @click=${this._toggleDebug}
          >
            <ha-svg-icon .path=${"M14,12H10V10H14M14,16H10V14H14M20,8H17.19C16.74,7.22 16.12,6.55 15.37,6.04L17,4.41L15.59,3L13.42,5.17C12.96,5.06 12.5,5 12,5C11.5,5 11.04,5.06 10.59,5.17L8.41,3L7,4.41L8.62,6.04C7.88,6.55 7.26,7.22 6.81,8H4V10H6.09C6.04,10.33 6,10.66 6,11V12H4V14H6V15C6,15.34 6.04,15.67 6.09,16H4V18H6.81C7.85,19.79 9.78,21 12,21C14.22,21 16.15,19.79 17.19,18H20V16H17.91C17.96,15.67 18,15.34 18,15V14H20V12H18V11C18,10.66 17.96,10.33 17.91,10H20V8Z"}></ha-svg-icon>
            Debug
          </div>
          <div class="menu-divider"></div>
          <div
            class="menu-item ${classMap({ warning: !this.is_new })}"
            ?disabled=${this.is_new}
            @click=${this._deleteConfirm}
          >
            <ha-svg-icon .path=${mdiDelete}></ha-svg-icon>
            Delete
          </div>
        </switch-manager-menu>
      </div>

      <div class="view">
        <main>
          ${this._errors
            ? html`
                <ha-alert alert-type="error">
                  ${this._errors}
                  ${this.config.is_mismatch
                    ? html`<button slot="action" class="alert-action" @click=${this._fixMismatch}>Fix</button>`
                    : ""}
                </ha-alert>
              `
            : ""}
          ${!this.config.enabled
            ? html`
                <ha-alert alert-type="info">
                  Switch is disabled
                  <button slot="action" class="alert-action" @click=${this._toggleEnabled}>Enable</button>
                </ha-alert>
              `
            : ""}
          ${hasError
            ? nothing
            : html`
                <ha-card outlined class="device">
                  <div class="device-title">
                    <div class="device-name">${this.blueprint?.name}</div>
                    <div class="device-service">${this.blueprint?.service}</div>
                  </div>
                  <div id="switch-image" rotate="${this.config.rotate}">
                    ${!this.blueprint || this.blueprint?.has_image
                      ? html`<svg id="switch-svg"></svg>`
                      : html`<ha-svg-icon .path=${mdiSwitchIcon}></ha-svg-icon>`}
                    ${this.blueprint?.has_image
                      ? html`<switch-manager-button-icons
                          .blueprint=${this.blueprint}
                          .icons=${this.config.buttons.map((b) => b.icon)}
                          .rotate=${this.config.rotate || 0}
                        ></switch-manager-button-icons>`
                      : ""}
                  </div>
                  ${this._renderButtonHead()}
                  ${this.blueprint?.lights ? this._renderViews(view) : nothing}
                  ${this.blueprint?.lights
                    ? html`<switch-manager-lights
                        ?hidden=${view !== "lights"}
                        .hass=${this.hass}
                        .blueprint=${this.blueprint}
                        .lights=${this.config.lights}
                        .buttonIndex=${this.button_index}
                        .identifiers=${identifiersOf(this.config)}
                        .reported=${this._flashState}
                        .saved=${this._savedFlash}
                        @preview-flash=${(e: CustomEvent<{ button: number }>) =>
                          this._blinkButton(
                            e.detail.button,
                            this.config?.lights?.flash?.colors?.[e.detail.button]
                          )}
                        @lights-changed=${this._lightsChanged}
                      ></switch-manager-lights>`
                    : nothing}
                  <switch-manager-button-actions
                    ?hidden=${view !== "actions"}
                    .hass=${this.hass}
                    .blueprint_actions=${this.blueprint?.buttons[this.button_index]?.actions}
                    .config_actions=${this.config.buttons[this.button_index]?.actions}
                    .index=${this.action_index}
                    @changed=${this._actionChanged}
                  ></switch-manager-button-actions>
                </ha-card>

                <ha-card outlined class="sequence" ?hidden=${view !== "actions"}>
                  <div id="sequence-container">
                    <div class="header">
                      <h2 id="sequence-heading" class="name">Sequence</h2>
                      <switch-manager-menu align="left">
                      <div class="menu-item" @click=${this._toggleYaml}>
                        <ha-svg-icon .path=${this._is_yaml
                          ? "M21 13.1C20.9 13.1 20.7 13.2 20.6 13.3L19.6 14.3L21.7 16.4L22.7 15.4C22.9 15.2 22.9 14.8 22.7 14.6L21.4 13.3C21.3 13.2 21.2 13.1 21 13.1M19.1 14.9L13 20.9V23H15.1L21.2 16.9L19.1 14.9M21 3H13V9H21V3M19 7H15V5H19V7M13 18.06V11H21V11.1C20.24 11.1 19.57 11.5 19.19 11.89L18.07 13H15V16.07L13 18.06M11 3H3V13H11V3M9 11H5V5H9V11M11 20.06V15H3V21H11V20.06M9 19H5V17H9V19Z"
                          : "M8,12H16V14H8V12M10,20H6V4H13V9H18V12.1L20,10.1V8L14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H10V20M8,18H12.1L13,17.1V16H8V18M20.2,13C20.3,13 20.5,13.1 20.6,13.2L21.9,14.5C22.1,14.7 22.1,15.1 21.9,15.3L20.9,16.3L18.8,14.2L19.8,13.2C19.9,13.1 20,13 20.2,13M20.2,16.9L14.1,23H12V20.9L18.1,14.8L20.2,16.9Z"
                        }></ha-svg-icon>
                        ${this._is_yaml ? "Visual Editor" : "Yaml Editor"}
                      </div>
                      </switch-manager-menu>
                    </div>
                    <div class="sequence-options">
                      <ha-selector-select
                        id="mode-selector"
                        .hass=${this.hass}
                        .value=${this.config?.buttons[this.button_index]?.actions[this.action_index]?.mode}
                        label="Mode"
                        .selector=${{
                          select: {
                            mode: "dropdown",
                            options: SCRIPT_MODES.map((m) => ({
                              label: m.charAt(0).toUpperCase() + m.slice(1),
                              value: m,
                            })),
                          },
                        }}
                        @value-changed=${this._modeValueChanged}
                      ></ha-selector-select>
                      ${this._canLoop()
                        ? html`
                            <span id="loop-options">
                              <ha-formfield
                                label="Repeat until ${this._releaseTitle()}"
                                title="Run the sequence again and again until the release event of this button arrives"
                              >
                                <ha-switch
                                  .checked=${!!this._currentAction()?.loop}
                                  @change=${this._loopChanged}
                                ></ha-switch>
                              </ha-formfield>
                              ${this._currentAction()?.loop
                                ? html`<label id="loop-interval">
                                    <span>Interval (ms)</span>
                                    <input
                                      type="number"
                                      min="50"
                                      max="5000"
                                      step="50"
                                      .value=${String(this._currentAction()?.loop_interval ?? 250)}
                                      @change=${this._loopIntervalChanged}
                                    />
                                  </label>`
                                : nothing}
                            </span>
                          `
                        : nothing}
                    </div>
                    ${this._is_yaml
                      ? html`<ha-yaml-editor
                          .hass=${this.hass}
                          .value=${this.sequence}
                          @value-changed=${this._configSequenceChanged}
                        ></ha-yaml-editor>`
                      : html`<ha-automation-action
                          .hass=${this.hass}
                          role="region"
                          aria-labelledby="sequence-heading"
                          .actions=${this.sequence}
                          @value-changed=${this._configSequenceChanged}
                          .narrow=${this.narrow}
                          .disabled=${this.disabled}
                        ></ha-automation-action>`}
                  </div>
                </ha-card>
              `}
        </main>
        ${hasError
          ? nothing
          : html`
              <div class="fab-container">
                <switch-manager-fab
                  label="Save"
                  .path=${mdiSave}
                  collapse
                  @click=${this._save}
                  class=${classMap({ dirty: this._dirty, blocked: this._block_save })}
                ></switch-manager-fab>
              </div>
            `}
      </div>
    `;
  }

  // The selected button's name, with its icon beside it.
  private _renderButtonHead() {
    const button = this.config?.buttons[this.button_index];
    if (!this.blueprint || !button) return nothing;
    const name = buttonLabel(this.blueprint, this.button_index);
    return html`
      <div class="button-head">
        <span class="button-name">${name}</span>
        <button
          class="icon-toggle"
          aria-expanded=${this._iconOpen ? "true" : "false"}
          @click=${() => (this._iconOpen = !this._iconOpen)}
        >
          ${button.icon
            ? html`<ha-icon .icon=${button.icon}></ha-icon> Change icon`
            : "+ Add icon"}
        </button>
      </div>
      ${this._iconOpen
        ? html`<div class="icon-choice">
            <ha-selector
              .hass=${this.hass}
              .selector=${{ icon: {} }}
              .required=${false}
              .label=${`${name} icon`}
              .value=${button.icon || ""}
              @value-changed=${this._iconChanged}
            ></ha-selector>
            ${button.icon
              ? html`<button
                  class="icon-toggle"
                  @click=${() =>
                    this._iconChanged(new CustomEvent("value-changed", { detail: { value: "" } }))}
                >
                  Remove icon
                </button>`
              : nothing}
          </div>`
        : nothing}
    `;
  }

  private _renderViews(view: "actions" | "lights") {
    const waiting = flashWaiting(this._savedFlash, this._flashState).any;
    return html`<div class="views" role="tablist">
      ${(["actions", "lights"] as const).map(
        (v) => html`<button
          role="tab"
          aria-selected=${v === view ? "true" : "false"}
          @click=${() => (this._view = v)}
        >
          ${v === "actions" ? "Actions" : "Lights"}
          ${v === "lights" && waiting
            ? html`<span class="waiting" title="Waiting for the remote">waiting</span>`
            : nothing}
        </button>`
      )}
    </div>`;
  }

  private _renderBackButton() {
    return html`<ha-icon-button
      .path=${mdiArrowLeft}
      label="Back"
      @click=${this._backTapped}
    ></ha-icon-button>`;
  }

  connectedCallback() {
    super.connectedCallback();
    // HA re-attaches this element after a spell in the background: reloading
    // then would discard unsaved changes.
    if (this.params && !this._dirty) this._loadConfig();
    else if (this.config && !this.config._error) {
      this._monitor();
      this._watchLights();
    }
    this._startListeners();
  }

  disconnectedCallback() {
    this._killListener("_reloadListener");
    this._killListener("_updateListener");
    this._killListener("_subscribedMonitor");
    this._unwatchLights();
    super.disconnectedCallback();
  }

  private get _paramsKey(): string {
    return "id" in this.params
      ? `edit:${this.params.id}`
      : `new:${this.params.blueprint}`;
  }

  // Back / forward can switch between two editor views without a remount.
  protected willUpdate(changed: Map<string, unknown>) {
    if (changed.has("params") && this._paramsKey !== this._loadedKey) {
      this._killListener("_subscribedMonitor");
      this._unwatchLights();
      this.config = undefined;
      this.blueprint = undefined;
      this.button_index = 0;
      this.action_index = 0;
      this._view = "actions";
      this._iconOpen = false;
      this._errors = undefined;
      this._block_save = false;
      this._is_yaml = false;
      this._dirty = false;
      this._loadConfig();
    }
  }

  private _killListener(
    name: "_reloadListener" | "_updateListener" | "_subscribedMonitor"
  ) {
    if (this[name]) {
      this[name]!();
      this[name] = undefined;
      return true;
    }
    return false;
  }

  private async _startListeners() {
    const unsubscribe = await this.hass.connection.subscribeEvents(
      (event: any) => {
        if (
          event.data.domain === "switch_manager" &&
          event.data.service === "reload"
        ) {
          this._loadConfig();
        }
      },
      "call_service"
    );
    if (!this.isConnected) {
      unsubscribe();
      return;
    }
    this._killListener("_reloadListener");
    this._reloadListener = unsubscribe;

    // A repair, an action or a rename changed a switch behind this editor.
    const unsubscribeUpdates = await this.hass.connection.subscribeEvents(
      (event: any) => {
        if (String(this.config?.id) !== event.data.config_id) return;
        if (this._dirty) {
          showToast(this, "This switch was changed elsewhere, open it again");
        } else {
          this._loadConfig();
        }
      },
      "switch_manager_config_updated"
    );
    if (!this.isConnected) {
      unsubscribeUpdates();
      return;
    }
    this._killListener("_updateListener");
    this._updateListener = unsubscribeUpdates;
  }

  private async _loadConfig() {
    const key = this._paramsKey;
    this._loadedKey = key;
    this._loadError = undefined;
    try {
      if ("id" in this.params) {
        this.is_new = false;
        const res = await this.hass.callWS<ConfigsResponse>({
          type: wsType("configs"),
          config_id: this.params.id,
        });
        if (key !== this._loadedKey) return;
        if (!res.config) throw new Error("Switch not found");
        this._setConfig(res.config);
      } else {
        this.is_new = true;
        this._dirty = true;
        if ("blueprint" in this.params) {
          const res = await this._loadBlueprint(this.params.blueprint);
          if (key !== this._loadedKey) return;
          this._setConfig(createEmptyConfig(res.blueprint!));
          this._showRenameDialog(true);
        }
      }
    } catch (err: any) {
      if (key === this._loadedKey) {
        this._loadError = err?.message || "Could not load this switch";
      }
    }
  }

  private _loadBlueprint(id: string) {
    return this.hass.callWS<BlueprintsResponse>({
      type: wsType("blueprints"),
      blueprint_id: id,
    });
  }

  private _setConfig(config: SwitchConfig) {
    this.config = config;
    if (config._error) {
      this._errors = config._error;
      this._block_save = true;
      return;
    }
    this._savedFlash = structuredClone(config.lights?.flash);
    this._setBlueprint(config.blueprint);
    this._updateSequence();
    this._monitor();
    this._watchLights();
  }

  private _unwatchLights() {
    this._lightsRequest++;
    this._lightsUnsubscribe?.();
    this._lightsUnsubscribe = undefined;
    this._lightStates = [];
    this._flashState = undefined;
    this._blink = undefined;
    window.clearTimeout(this._blinkTimer);
  }

  // The device blinks on a press; so does the picture, in the reported color.
  private _blinkButton(button: number, color?: string) {
    const name = color || this._flashState?.colors[String(button)];
    const brightness = this._flashState?.brightness ?? 100;
    if (!this.blueprint?.lights?.flash || !name || !brightness) return;
    this._blink = { color: SCREEN[name], brightness, count: ++this._blinks };
    window.clearTimeout(this._blinkTimer);
    this._blinkTimer = window.setTimeout(() => (this._blink = undefined), 1300);
  }

  // The saved switch's first device: a new one has nothing to show yet.
  private async _watchLights() {
    this._unwatchLights();
    if (this.is_new || !this.blueprint?.lights || !this.config?.id) return;
    const request = this._lightsRequest;
    try {
      const unsubscribe = await subscribeLights(
        this.hass,
        (message) => {
          if (request !== this._lightsRequest) return;
          this._lightStates = message.available ? message.leds : [];
          this._flashState = message.available ? message.flash : undefined;
        },
        this.config.id
      );
      if (request !== this._lightsRequest || !this.isConnected) unsubscribe();
      else this._lightsUnsubscribe = unsubscribe;
    } catch {
      // The picture simply stays as it is.
    }
  }

  private _drawLights() {
    const svg = this.shadowRoot?.querySelector<SVGSVGElement>("#switch-svg");
    if (!svg || !this.blueprint) return;
    let layer = svg.querySelector<SVGGElement>("g.lights");
    if (!layer) {
      layer = document.createElementNS("http://www.w3.org/2000/svg", "g");
      layer.setAttribute("class", "lights");
      // Over the picture, under the button outlines.
      svg.insertBefore(layer, svg.querySelector(".button"));
    }
    render(svgPart`${lightShapes(this.blueprint, this._lightStates)}`, layer);
    const flash = this.blueprint.lights?.flash;
    if (flash) {
      // The press light sits on top of the button it is on.
      let spot = svg.querySelector<SVGGElement>("g.press-light");
      if (!spot) {
        spot = document.createElementNS("http://www.w3.org/2000/svg", "g");
        spot.setAttribute("class", "press-light");
        svg.append(spot);
      }
      render(svgPart`${flashShapes(flash, this._blink)}`, spot);
    }
    const lit = new Set(
      this._lightStates
        .filter((s) => s.lit)
        .map((s) => this.blueprint!.lights?.leds?.[s.led]?.button)
    );
    svg.querySelectorAll(".button").forEach((el) => {
      el.toggleAttribute("lit", lit.has(Number(el.getAttribute("index"))));
    });
  }

  protected updated() {
    this._drawLights();
    this._drawSelection();
  }

  // Two copies of the selected shape on top of everything else.
  private _drawSelection() {
    const svg = this.shadowRoot?.querySelector<SVGSVGElement>("#switch-svg");
    if (!svg) return;
    svg.querySelector("g.selection")?.remove();
    const selected = svg.querySelector(".button[selected]");
    if (!selected) return;
    const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
    group.setAttribute("class", "selection");
    for (const name of ["ring-dark", "ring-light"]) {
      const ring = selected.cloneNode(false) as SVGElement;
      for (const attribute of ["index", "selected", "empty", "lit", "pressed"]) {
        ring.removeAttribute(attribute);
      }
      ring.setAttribute("class", name);
      group.append(ring);
    }
    svg.append(group);
  }

  private _lightsChanged(e: CustomEvent<{ lights: SwitchLights }>) {
    this.config!.lights = e.detail.lights;
    this.requestUpdate("config");
    this._dirty = true;
  }

  private async _monitor() {
    if (this.is_new) return;
    this._killListener("_subscribedMonitor");

    const id = this.config!.id;
    const unsubscribe = await this.hass.connection.subscribeMessage(
      (msg: any) => {
        if (msg.event === "action_triggered") {
          if (!this.config?.identifier) return;
          if (
            msg.button === this.button_index &&
            (this.blueprint?.buttons[this.button_index]?.actions.length ?? 0) >
              1
          ) {
            this.button_actions.flash(msg.action);
          }
          this._blinkButton(msg.button);
          if (this.blueprint?.buttons?.length === 1) {
            showToast(this, "Button Pressed");
            return;
          }
          const rect = this.svg?.querySelector(`[index="${msg.button}"]`);
          if (rect) {
            rect.removeAttribute("pressed");
            rect.setAttribute("pressed", "");
            setTimeout(() => rect.removeAttribute("pressed"), 1000);
          }
        }
        if (
          (msg.event === "incoming" || msg.event === "action_triggered") &&
          this._debug
        ) {
          console.log(msg);
        }
      },
      { type: wsType("config/monitor"), config_id: id }
    );
    if (!this.isConnected || this.config?.id !== id) {
      unsubscribe();
      return;
    }
    this._killListener("_subscribedMonitor");
    this._subscribedMonitor = unsubscribe;
  }

  private _setBlueprint(blueprint: Blueprint) {
    this.blueprint = blueprint;
    this.requestUpdate();
    this._drawSVG();
  }

  private async _drawSVG() {
    if (!this.blueprint?.has_image) return;
    await this.updateComplete;

    // Reset SVG
    const oldSvg = this.svg;
    if (oldSvg) {
      const newSvg = oldSvg.cloneNode(false) as SVGSVGElement;
      oldSvg.parentNode!.replaceChild(newSvg, oldSvg);
    }

    const img = new Image();
    img.src = assetUrl(`${this.blueprint.id}.png`);
    img.onload = () => {
      const svg = this.svg;
      if (!svg) return;
      svg.setAttributeNS(null, "viewBox", `0 0 ${img.width} ${img.height}`);

      const svgImg = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "image"
      );
      svgImg.setAttributeNS(null, "x", "0");
      svgImg.setAttributeNS(null, "y", "0");
      svgImg.setAttributeNS(null, "width", img.width.toString());
      svgImg.setAttributeNS(null, "height", img.height.toString());
      svgImg.setAttributeNS("http://www.w3.org/1999/xlink", "href", img.src);
      svgImg.setAttributeNS(null, "visibility", "visible");
      svg.prepend(svgImg);
      this._drawLights();
    };

    if (this.blueprint.buttons.length > 1) {
      this.blueprint.buttons.forEach((btn, idx) => {
        let el: SVGElement;
        if (btn.x > -1 && btn.y > -1 && btn.width > 0 && btn.height > 0) {
          el = document.createElementNS("http://www.w3.org/2000/svg", "rect");
          el.setAttributeNS(null, "x", btn.x.toString());
          el.setAttributeNS(null, "y", btn.y.toString());
          el.setAttributeNS(null, "width", btn.width.toString());
          el.setAttributeNS(null, "height", btn.height.toString());
        } else if (btn.x > -1 && btn.y > -1 && btn.width > 0) {
          el = document.createElementNS("http://www.w3.org/2000/svg", "circle");
          el.setAttributeNS(null, "cx", btn.x.toString());
          el.setAttributeNS(null, "cy", btn.y.toString());
          el.setAttributeNS(null, "r", btn.width.toString());
        } else if (btn.d) {
          el = document.createElementNS("http://www.w3.org/2000/svg", "path");
          el.setAttributeNS(null, "d", btn.d.toString());
        } else {
          return;
        }

        el.setAttribute("class", "button");
        el.setAttribute("index", idx.toString());
        if (this.button_index === idx) el.setAttribute("selected", "");
        if (!this._buttonTotalSequence(this.config!.buttons[idx])) {
          el.setAttribute("empty", "");
        }
        el.addEventListener("click", (e: Event) => {
          e.preventDefault();
          e.stopPropagation();
          this._setButtonIndex(
            parseInt((e.target as SVGElement).getAttribute("index")!)
          );
        });
        this.svg?.append(el);
      });
    }
    this._drawLights();
    this._drawSelection();
  }

  private _buttonTotalSequence(button: { actions: { sequence: unknown[] }[] }) {
    let total = 0;
    button.actions.forEach((a) => (total += a.sequence.length));
    return total;
  }

  private _updateSequence(newSequence?: unknown[]) {
    if (newSequence) {
      this.config!.buttons[this.button_index].actions[
        this.action_index
      ].sequence = newSequence;
    }
    this.sequence = [
      ...(this.config?.buttons[this.button_index]?.actions[this.action_index]
        ?.sequence || []),
    ];
  }

  private _validate(): boolean {
    this._errors = undefined;
    if (!this.config?.identifier) {
      // Opened from the save flow: once an identifier is set, continue the
      // interrupted save so it is actually persisted (fixes the popup
      // re-appearing on every save when the stored identifier is empty).
      this._showIdentifierAutoDiscoveryDialog({ continueSave: true });
      return false;
    }
    return true;
  }

  private _save() {
    if (this._block_save || !this._validate() || !this.config || this.config._error) return;

    this._block_save = true;
    this._dirty = false;

    this.hass
      .callWS<SaveConfigResponse>({
        type: wsType("config/save"),
        config: {
          ...this.config,
          ...(this.config.lights
            ? { lights: finishedLights(this.config.lights) }
            : {}),
          blueprint: (this.config.blueprint as any).id,
        },
      })
      .then((res) => {
        if (this.is_new) {
          this.is_new = false;
          this.config!.id = res.config_id;
          // Replace: "back" must not return to the "new switch" step.
          this._loadedKey = `edit:${res.config_id}`;
          navigate(navigateTo(`edit/${res.config_id}`), true);
          this._monitor();
        }
        this._savedFlash = structuredClone(this.config?.lights?.flash);
        // The identifier, and so the device to mirror, may have changed.
        this._watchLights();
        showToast(this, "Switch Saved");
      })
      .catch((err) => {
        showToast(this, err.message);
        this._errors = err.message;
        this._dirty = true;
      })
      .finally(() => (this._block_save = false));
  }

  private _backTapped() {
    goHome();
  }

  private _actionChanged(e: CustomEvent) {
    this._setActionIndex(e.detail.index);
  }

  private _setButtonIndex(idx: number) {
    if (idx !== this.button_index) {
      this.button_index = idx;
      this._iconOpen = false;
      this.svg?.querySelector("[selected]")?.removeAttribute("selected");
      this.svg?.querySelector(`[index="${idx}"]`)?.setAttribute("selected", "");
      this._setActionIndex(0);
    }
  }

  private _setActionIndex(idx: number) {
    this.action_index = idx;
    this._updateSequence();
    if (this._is_yaml) this._yamlEditor?.setValue(this.sequence);
  }

  private _configSequenceChanged(e: CustomEvent) {
    let value = e.detail.value;
    if (this._is_yaml && (!value || !Array.isArray(value))) {
      value = [];
    }
    this.requestUpdate("config");
    this._updateSequence(value);
    this._errors = undefined;
    this._dirty = true;
  }

  private _iconChanged(e: CustomEvent) {
    e.stopPropagation();
    const button = this.config?.buttons[this.button_index];
    const icon = e.detail.value || null;
    if (!button || (button.icon || null) === icon) return;
    button.icon = icon;
    this._iconOpen = false;
    this.requestUpdate("config");
    this._dirty = true;
  }

  private _rotate() {
    this.config!.rotate = this.config!.rotate >= 3 ? 0 : this.config!.rotate + 1;
    this.requestUpdate("config");
    this._dirty = true;
  }

  private _toggleDebug() {
    this._debug = !this._debug;
    showToast(this, `Debug ${this._debug ? "Enabled. View dev console" : "Disabled"}`);
  }

  private _toggleYaml() {
    this._is_yaml = !this._is_yaml;
    this.updateComplete.then(() => {
      if (this._is_yaml) this._yamlEditor?.setValue(this.sequence);
    });
  }

  private _currentAction() {
    return this.config?.buttons[this.button_index]?.actions[this.action_index];
  }

  private _currentBlueprintAction() {
    return this.blueprint?.buttons[this.button_index]?.actions[this.action_index];
  }

  private _canLoop(): boolean {
    const idx = this._currentBlueprintAction()?.release_index;
    return idx !== undefined && idx !== null;
  }

  private _releaseTitle(): string {
    const idx = this._currentBlueprintAction()?.release_index;
    if (idx === undefined || idx === null) return "release";
    return this.blueprint?.buttons[this.button_index]?.actions[idx]?.title ?? "release";
  }

  private _loopChanged(e: Event) {
    const action = this._currentAction();
    if (!action) return;
    const checked = (e.target as HTMLInputElement).checked;
    if (!!action.loop !== checked) {
      action.loop = checked;
      if (checked && !action.loop_interval) action.loop_interval = 250;
      this.requestUpdate("config");
      this._dirty = true;
    }
  }

  private _loopIntervalChanged(e: Event) {
    const action = this._currentAction();
    if (!action) return;
    let value = parseInt((e.target as HTMLInputElement).value, 10);
    if (isNaN(value)) value = 250;
    value = Math.min(5000, Math.max(50, value));
    if (action.loop_interval !== value) {
      action.loop_interval = value;
      this.requestUpdate("config");
      this._dirty = true;
    }
  }

  private _modeValueChanged(e: CustomEvent) {
    const current = this.config?.buttons[this.button_index]?.actions[this.action_index]?.mode;
    if (current !== e.detail.value) {
      this.config!.buttons[this.button_index].actions[this.action_index].mode = e.detail.value;
      this.requestUpdate("config");
      this._dirty = true;
    }
  }

  private _toggleEnabled() {
    if (!this.config || this.is_new) return;
    this.config.enabled = !this.config.enabled;
    this.hass.callWS({
      type: wsType("config/enabled"),
      enabled: this.config.enabled,
      config_id: this.config.id,
    });
    this.requestUpdate("config");
  }

  private _fixMismatch() {
    if (!this.config) return;
    this.hass
      .callWS<SaveConfigResponse>({
        type: wsType("config/save"),
        config: { ...this.config, blueprint: (this.config.blueprint as any).id },
        fix_mismatch: true,
      })
      .then((res) => {
        // The backend reshapes the buttons to the blueprint, so adopt the config it
        // returns instead of keeping the mismatched one around - otherwise the editor
        // stays blank and the error comes back on the next load.
        this._errors = undefined;
        this._block_save = false;
        this.button_index = 0;
        this.action_index = 0;
        this._setConfig(res.config);
        showToast(this, "Mismatch Fixed");
      })
      .catch((err) => {
        this._errors = err.message;
        showToast(this, err.message);
      });
  }

  private _deleteConfirm() {
    if (this.is_new) return;
    showDialog(
      this,
      "switch-manager-dialog-confirm",
      () => import("./dialogs/confirm"),
      {
        title: "Delete switch?",
        text: `${this.config?.name} will be permanently deleted.`,
        confirmText: "Delete",
        dismissText: "Cancel",
        confirm: () => {
          this.hass
            .callWS({ type: wsType("config/delete"), config_id: this.config!.id!.toString() })
            .then(() => goHome());
        },
        confirmation: true,
        destructive: true,
      }
    );
  }

  // continueSave: opened because Save was pressed without an identifier.
  // creating: the identifier step of a brand-new switch (after the rename).
  private _showIdentifierAutoDiscoveryDialog({
    continueSave = false,
    creating = false,
  }: { continueSave?: boolean; creating?: boolean } = {}) {
    showDialog(
      this,
      "switch-manager-dialog-identifier-auto-discovery",
      () => import("./dialogs/identifier-auto-discovery"),
      {
        switch_id: this.config?.id,
        identifier: this.config?.identifier,
        extra_identifiers: this.config?.extra_identifiers,
        blueprint: this.blueprint,
        // Opened because Save was pressed without an identifier: tell the
        // user why the dialog is back instead of looking like a loop (#76).
        required: continueSave,
        update: (data: {
          identifier: string;
          extra_identifiers: string[];
        }) => {
          this.config!.identifier = data.identifier;
          this.config!.extra_identifiers = data.extra_identifiers;
          this._dirty = true;
          this.requestUpdate();
          // When the dialog interrupted a save (missing identifier), persist
          // immediately instead of forcing the user to press Save again.
          if (continueSave && data.identifier) this._save();
        },
        onClose: (saved: boolean) => {
          // Cancelling the identifier step of a new switch abandons it: without
          // an identifier it cannot be saved anyway, and the user asked to
          // cancel rather than to continue (#76).
          if (creating && !saved && !this.config?.identifier) goHome();
        },
      }
    );
  }

  // creating: first rename right after picking a blueprint for a new switch.
  private _showRenameDialog(creating = false) {
    showDialog(
      this,
      "switch-manager-dialog-rename-switch",
      () => import("./dialogs/rename-switch"),
      {
        config: this.config,
        update: (data: { name: string; description: string | null }) => {
          this.config!.name = data.name;
          this.config!.description = data.description;
          this._dirty = true;
          this.requestUpdate();
        },
        onClose: (saved: boolean) => {
          if (!creating) return;
          // Save continues with the identifier step; Cancel/ESC/backdrop
          // abandons the new switch instead of moving on (#76).
          if (saved) this._showIdentifierAutoDiscoveryDialog({ creating: true });
          else goHome();
        },
      }
    );
  }

  private _showRoomDialog = () => {
    showDialog(
      this,
      "switch-manager-dialog-set-room",
      () => import("./dialogs/set-room"),
      {
        config: this.config,
        areas: this.hass.areas,
        update: (data: { area: string | null }) => {
          this.config!.area = data.area;
          this._dirty = true;
          this.requestUpdate();
        },
      }
    );
  };

  private _changeDevice() {
    // It works on the saved switch; leaving now would lose these edits.
    if (this._dirty) {
      showToast(this, "Save your changes before changing the device");
      return;
    }
    const id = this.config!.id;
    showDialog(
      this,
      "switch-manager-dialog-blueprint-selector",
      () => import("./dialogs/blueprint-selector"),
      {
        onSelect: (blueprint: Blueprint) =>
          navigate(navigateTo(`change/${id}/${blueprint.id}`)),
      }
    );
  }

  private _showCopyFromDialog() {
    showDialog(
      this,
      "switch-manager-dialog-copy-from",
      () => import("./dialogs/copy-from"),
      {
        blueprint_id: (this.config?.blueprint as any)?.id,
        current_switch_id: this.config?.id,
        update: (data: any) => {
          this.config!.buttons = data.buttons;
          if (data.variables !== false) this.config!.variables = data.variables;
          if (data.lights) this.config!.lights = data.lights;
          this._dirty = true;
          this._updateSequence();
          this._drawSVG();
        },
        onClose: () => {},
      }
    );
  }

  private _showVariablesEditorDialog() {
    showDialog(
      this,
      "switch-manager-dialog-variables-editor",
      () => import("./dialogs/variables-editor"),
      {
        config: this.config,
        update: (data: { variables: Record<string, unknown> }) => {
          this.config!.variables = data.variables;
          this._dirty = true;
          this.requestUpdate();
        },
        onClose: () => {},
      }
    );
  }

  static styles = [
    pageStyles,
    lightStyles,
    css`
      /* Black and white only: any color here could be read as a light. */
      @keyframes pressed {
        to {
          stroke: #000;
          stroke-width: 9;
          filter: drop-shadow(0 0 2px #fff) drop-shadow(0 0 2px #fff);
        }
      }
      .toolbar {
        position: sticky;
        top: 0;
        z-index: 5;
      }
      main {
        max-width: 1040px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      ha-card {
        display: block;
        --mdc-select-fill-color: transparent;
      }
      ha-alert {
        display: block;
      }
      .alert-action {
        background: none;
        border: none;
        cursor: pointer;
        font: inherit;
        font-weight: 500;
        color: var(--primary-color);
        min-height: 40px;
        padding: 8px 12px;
      }
      .state-message {
        padding: 24px;
        text-align: center;
        color: var(--secondary-text-color);
      }
      .device-title {
        padding: 16px 16px 12px;
        overflow-wrap: anywhere;
      }
      .device-name {
        font-size: 18px;
        font-weight: 500;
      }
      .device-service {
        font-size: 14px;
        color: var(--secondary-text-color);
      }
      /* The picture sits on its own neutral stage, apart from the tabs. */
      [hidden] {
        display: none !important;
      }
      .button-head {
        display: flex;
        align-items: center;
        gap: 12px;
        margin: 0 16px 8px;
      }
      .button-name {
        flex: 1;
        min-width: 0;
        font-weight: 500;
        overflow-wrap: anywhere;
      }
      .icon-toggle {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        min-height: 40px;
        padding: 6px 12px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
        border-radius: 8px;
        background: none;
        color: var(--primary-color);
        font: inherit;
        cursor: pointer;
        white-space: nowrap;
      }
      .views {
        display: flex;
        margin: 0 12px 12px;
        padding: 3px;
        gap: 3px;
        border-radius: 12px;
        background: rgba(127, 127, 127, 0.14);
      }
      .views button {
        flex: 1;
        min-height: 40px;
        border: none;
        border-radius: 9px;
        background: none;
        color: var(--secondary-text-color);
        font: inherit;
        font-weight: 500;
        cursor: pointer;
      }
      .views button[aria-selected="true"] {
        background: var(--card-background-color);
        color: var(--primary-text-color);
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
      }
      .views .waiting {
        margin-left: 6px;
        font-size: 12px;
        color: var(--warning-color, #ffa600);
      }
      .icon-choice {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 8px;
        margin: 0 12px 12px;
      }
      .icon-choice ha-selector {
        align-self: stretch;
        display: block;
      }
      #switch-image {
        position: relative;
        display: flex;
        justify-content: center;
        align-items: center;
        margin: 0 12px 12px;
        padding: 20px;
        border-radius: 12px;
        background: rgba(127, 127, 127, 0.12);
      }
      #switch-image > svg {
        display: block;
        overflow: visible;
        width: 100%;
        max-width: 640px;
        height: 340px;
      }
      /* Sideways: a square box, so the turned picture stays on the stage. */
      #switch-image[rotate="1"] > svg,
      #switch-image[rotate="3"] > svg {
        width: min(340px, 100%);
        height: auto;
        aspect-ratio: 1;
      }
      #switch-image[rotate="1"] > svg {
        rotate: 90deg;
      }
      #switch-image[rotate="2"] > svg {
        rotate: 180deg;
      }
      #switch-image[rotate="3"] > svg {
        rotate: 270deg;
      }
      #switch-image ha-svg-icon {
        color: var(--primary-color);
        --mdc-icon-size: 200px;
        width: 200px;
        height: 200px;
      }
      #switch-image svg image {
        filter: drop-shadow(0px 0px 8px #00000055);
      }
      #switch-image svg .button {
        fill: #00000000;
        stroke: #80808066;
        stroke-width: 2;
        vector-effect: non-scaling-stroke;
        cursor: pointer;
      }
      #switch-image svg .button[empty] {
        fill: #cfcfcf66;
      }
      /* A lit button shows the light's own color and nothing on top of it. */
      #switch-image svg .button[lit],
      #switch-image svg .button[selected] {
        fill: #00000000;
      }
      @media (hover: hover) {
        #switch-image svg .button:not([selected]):hover {
          stroke: #000;
          stroke-dasharray: 3 3;
          filter: drop-shadow(0 0 1px #fff) drop-shadow(0 0 1px #fff);
        }
      }
      #switch-image svg .button[pressed] {
        animation: 0.4s pressed;
        animation-iteration-count: 2;
        animation-direction: alternate;
      }
      /* Selection: black and white dashes, seen on any device and any light. */
      #switch-image svg .selection * {
        fill: none;
        vector-effect: non-scaling-stroke;
        pointer-events: none;
      }
      #switch-image svg .selection .ring-dark {
        stroke: #000;
        stroke-width: 6;
      }
      #switch-image svg .selection .ring-light {
        stroke: #fff;
        stroke-width: 3;
        stroke-dasharray: 7 5;
      }
      #sequence-container {
        padding: 8px 16px 16px;
      }
      .header {
        display: flex;
        align-items: center;
      }
      .header .name {
        flex: 1;
        margin: 0;
        font-size: 18px;
        font-weight: 500;
      }
      .sequence-options {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 12px 20px;
        margin: 4px 0 16px;
      }
      #loop-options {
        display: inline-flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 12px;
        font-size: 14px;
      }
      #loop-interval {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      #loop-interval input {
        width: 88px;
        min-height: 40px;
        box-sizing: border-box;
        padding: 6px 10px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
        border-radius: 8px;
        background: var(--card-background-color);
        color: var(--primary-text-color);
        font: inherit;
      }
      #loop-interval input:focus {
        outline: none;
        border-color: var(--primary-color);
      }
      .fab-container {
        position: fixed;
        right: 0;
        bottom: 0;
        overflow: hidden;
        padding: 16px;
        padding-bottom: calc(16px + env(safe-area-inset-bottom));
        z-index: 1;
        /* The hidden Save button must not leave a dead area over the editor. */
        pointer-events: none;
      }
      switch-manager-fab {
        pointer-events: auto;
        position: relative;
      }
      switch-manager-fab[collapse] {
        bottom: calc(-80px - env(safe-area-inset-bottom));
        transition: bottom 0.3s;
      }
      switch-manager-fab.dirty {
        bottom: 0;
      }
      switch-manager-fab.blocked {
        bottom: calc(-80px - env(safe-area-inset-bottom));
      }
      @media (max-width: 700px) {
        #switch-image {
          padding: 16px;
        }
        #switch-image > svg {
          height: 300px;
        }
      }
    `,
  ];
}
