import { LitElement, html, css } from "lit";
import { customElement, state } from "lit/decorators.js";
import type {
  HomeAssistant,
  Blueprint,
  SwitchConfig,
  ConfigsResponse,
} from "../types";
import {
  wsType,
  notifyDialogClosed,
  trackDialog,
  identifierUsers,
} from "../helpers";
import "../switch-manager-dialog";

const INSTANCE_ALL = "__all__";
const INSTANCE_CUSTOM = "__custom__";
const Z2M_DEFAULT_BASE_TOPIC = "zigbee2mqtt";

@customElement("switch-manager-dialog-identifier-auto-discovery")
export class SwitchManagerDialogIdentifierAutoDiscovery extends LitElement {
  @state() private _params?: any;
  // One row per device; the first is the switch's primary identifier.
  @state() private _rows: string[] = [""];
  // The row discovery fills; `_waiting` lets it replace what is there.
  @state() private _target = 0;
  @state() private _waiting = false;
  @state() private _others: SwitchConfig[] = [];
  @state() private _discovered: { identifier: string; name?: string }[] = [];
  @state() private _listening = false;
  // Zigbee2MQTT: base topics of the instances found on the broker and what
  // the user picked from them (ALL, CUSTOM or one base topic).
  @state() private _instances: string[] = [];
  @state() private _instanceChoice: string = INSTANCE_ALL;
  @state() private _customBaseTopic = "";
  @state() private _instancesLoading = false;
  @state() private _error = "";
  private _unsubscribe?: () => void;
  private hass!: HomeAssistant;

  public showDialog(params: any) {
    trackDialog(this);
    this._params = params;
    this._rows = this._initialRows();
    this._target = 0;
    this._waiting = false;
    this._others = [];
    this._discovered = [];
    this._instances = [];
    this._instanceChoice = INSTANCE_ALL;
    this._customBaseTopic = "";
    this._error = "";
    this.hass =
      (this.parentElement as any)?.hass ||
      (document.querySelector("home-assistant") as any)?.hass;
    this._loadOthers();
    if ((params.blueprint as Blueprint)?.is_zigbee2mqtt) {
      this._loadInstances().then(() => this._startDiscovery());
    } else {
      this._startDiscovery();
    }
  }

  private _initialRows(): string[] {
    return [
      this._params.identifier || "",
      ...((!this._params.single && this._params.extra_identifiers) || []),
    ];
  }

  private async _loadOthers() {
    try {
      const res = await this.hass.callWS<ConfigsResponse>({
        type: wsType("configs"),
      });
      this._others = Object.values(res.configs);
    } catch {
      // Only used for a warning.
    }
  }

  private async _loadInstances() {
    this._instancesLoading = true;
    try {
      const res = await this.hass.callWS<{ instances: string[] }>({
        type: wsType("zigbee2mqtt/instances"),
      });
      this._instances = res.instances || [];
    } catch {
      this._instances = [];
    } finally {
      this._instancesLoading = false;
    }
  }

  // Base topics discovery should listen on; undefined keeps the blueprint default.
  private _baseTopics(): string[] | undefined {
    if (!this._params?.blueprint?.is_zigbee2mqtt) return undefined;
    if (this._instanceChoice === INSTANCE_CUSTOM) {
      const custom = this._customBaseTopic.trim().replace(/^\/+|\/+$/g, "");
      return custom ? [custom] : undefined;
    }
    if (this._instanceChoice === INSTANCE_ALL) {
      return this._instances.length ? this._instances : undefined;
    }
    return [this._instanceChoice];
  }

  // Topics actually subscribed, shown as a hint below the input.
  private _discoveryTopics(): string[] {
    const format: string = this._params?.blueprint?.mqtt_topic_format || "";
    const bases = this._baseTopics();
    if (!bases) return [format];
    const rest = format.split("/").slice(1).join("/");
    return bases.map((b) => (rest ? `${b}/${rest}` : b));
  }

  private _onInstanceChange(e: Event) {
    this._instanceChoice = (e.target as HTMLSelectElement).value;
    this._restartDiscovery();
  }

  private _onCustomBaseTopicChange(e: Event) {
    this._customBaseTopic = (e.target as HTMLInputElement).value;
    this._restartDiscovery();
  }

  private _restartDiscovery() {
    this._stopDiscovery();
    this._discovered = [];
    this._startDiscovery();
  }

  public isDirty(): boolean {
    return (
      !!this._params &&
      JSON.stringify(this._rows) !== JSON.stringify(this._initialRows())
    );
  }

  public closeDialog() {
    this._close(false);
  }

  // onClose(saved) lets the caller tell Save from Cancel/ESC/backdrop (#76).
  private _close(saved: boolean) {
    if (!this._params) return;
    this._stopDiscovery();
    const params = this._params;
    this._params = undefined;
    params.onClose?.(saved);
    notifyDialogClosed(this);
  }

  private async _startDiscovery() {
    const blueprint = this._params.blueprint as Blueprint;
    if (!blueprint) return;

    this._listening = true;
    try {
      this._unsubscribe = await this.hass.connection.subscribeMessage(
        (msg: any) => {
          if (
            msg.identifier &&
            !this._discovered.some((d) => d.identifier === msg.identifier)
          ) {
            this._discovered = [
              ...this._discovered,
              { identifier: msg.identifier, name: msg.name },
            ];
          }
          // Auto-fill so the user doesn't have to know that the list entry
          // must be tapped (#71). A device already listed is left alone.
          if (
            msg.identifier &&
            (this._waiting || !this._rows[this._target]) &&
            !this._takenElsewhere(msg.identifier)
          ) {
            this._selectIdentifier(msg.identifier);
          }
        },
        {
          type: wsType("blueprints/auto_discovery"),
          blueprint_id: blueprint.id,
          ...(this._baseTopics() ? { base_topics: this._baseTopics() } : {}),
        }
      );
    } catch {
      this._listening = false;
    }
  }

  private _stopDiscovery() {
    this._unsubscribe?.();
    this._unsubscribe = undefined;
    this._listening = false;
  }

  render() {
    if (!this._params) return html``;
    return html`
      <switch-manager-dialog
        @closed=${this.closeDialog}
        heading="Switch Identifier"
      >
        <div class="content">
          ${this._rows.map((value, i) => this._renderRow(value, i))}
          ${this._params.single
            ? ""
            : html`<button class="add" @click=${this._addRow}>
                  Add identifier
                </button>
                ${this._rows.length > 1
                  ? html`<div class="identifier-ref hint">
                      Each of these devices runs this switch's actions.
                    </div>`
                  : ""}`}
          ${this._error ? html`<div class="error">${this._error}</div>` : ""}
          ${this._params.required && !this._rows[0]
            ? html`<div class="identifier-ref hint">
                A switch needs an identifier before it can be saved. Press a
                button on the switch and pick it from the list below, or type
                the identifier yourself.
              </div>`
            : ""}

          ${this._params.blueprint?.event_type === "event_entity"
            ? html`<div class="identifier-ref">
                Identifier is the Home Assistant <b>device id</b> of the remote;
                its <code>event.*</code> entities are used.
                |
                <a href="/config/devices/dashboard" target="_blank" rel="noreferrer"
                  >Devices</a
                >
              </div>`
            : this._params.blueprint?.mqtt_topic_format
            ? html`${this._params.blueprint.is_zigbee2mqtt
                  ? this._renderInstanceSelector()
                  : ""}
                <div class="identifier-ref">
                  MQTT Discovery Topic${this._discoveryTopics().length > 1 ? "s" : ""}:
                  <b>${this._discoveryTopics().join(", ")}</b>
                  |
                  <a href="/config/mqtt" target="_blank" rel="noreferrer"
                    >MQTT Tool</a
                  >
                </div>`
            : this._params.blueprint?.event_type
            ? html`<div class="identifier-ref">
                Event Type: <b>${this._params.blueprint.event_type}</b>
                |
                <a href="/developer-tools/event" target="_blank" rel="noreferrer"
                  >Event Tool</a
                >
              </div>`
            : ""}

          ${this._listening
            ? html`
                <div class="discovery">
                  <p>
                    Press a button on your switch to auto-discover its
                    identifier${this._rows.length > 1
                      ? ` for row ${this._target + 1}`
                      : ""}...
                  </p>
                  <div class="spinner"></div>
                  ${this._discovered.length
                    ? html`
                        <div class="discovered-list">
                          ${this._discovered.map(
                            (d) => html`
                              <div
                                class="list-item ${this._rows.includes(d.identifier)
                                  ? "selected"
                                  : ""}"
                                @click=${() => this._selectIdentifier(d.identifier)}
                              >
                                ${d.name
                                  ? html`<b>${d.name}</b>
                                      <span class="list-item-sub">${d.identifier}</span>`
                                  : d.identifier}
                              </div>
                            `
                          )}
                        </div>
                      `
                    : ""}
                </div>
              `
            : ""}
        </div>
        <button slot="actions" @click=${this.closeDialog}>Cancel</button>
        <button slot="actions" class="primary" @click=${this._save}>Save</button>
      </switch-manager-dialog>
    `;
  }

  private _renderInstanceSelector() {
    if (this._instancesLoading) {
      return html`<div class="identifier-ref">Looking for Zigbee2MQTT instances...</div>`;
    }
    return html`
      <div class="instance-select">
        <label>
          Zigbee2MQTT instance
          <select .value=${this._instanceChoice} @change=${this._onInstanceChange}>
            ${this._instances.length
              ? html`<option value=${INSTANCE_ALL}>
                    All (${this._instances.length} found)
                  </option>
                  ${this._instances.map(
                    (i) => html`<option value=${i}>${i}</option>`
                  )}`
              : html`<option value=${INSTANCE_ALL}>
                  Default (${Z2M_DEFAULT_BASE_TOPIC})
                </option>`}
            <option value=${INSTANCE_CUSTOM}>Custom base topic...</option>
          </select>
        </label>
        ${this._instanceChoice === INSTANCE_CUSTOM
          ? html`<input
              class="text-input"
              type="text"
              placeholder="Base topic, e.g. zigbee2mqtt"
              .value=${this._customBaseTopic}
              @change=${this._onCustomBaseTopicChange}
            />`
          : ""}
        ${!this._instances.length
          ? html`<div class="identifier-ref hint">
              No Zigbee2MQTT instance detected on the broker (no retained
              <code>+/bridge/state</code>). Listening on the blueprint default;
              pick "Custom base topic..." if yours differs.
            </div>`
          : ""}
      </div>
    `;
  }

  private _renderRow(value: string, i: number) {
    const single = this._params.single;
    const many = this._rows.length > 1;
    const users = identifierUsers(
      this._others,
      this._params.blueprint?.id,
      this._params.switch_id,
      value
    );
    return html`
      <div class="row ${many && i === this._target ? "target" : ""}">
        <input
          class="text-input"
          type="text"
          placeholder="Identifier"
          aria-label=${i ? `Identifier ${i + 1}` : "Identifier"}
          .value=${value}
          @focus=${() => {
            this._target = i;
            this._waiting = false;
          }}
          @input=${(e: InputEvent) =>
            this._setRow(i, (e.target as HTMLInputElement).value)}
        />
        ${!single && this._listening
          ? html`<button
              class="detect"
              aria-pressed=${this._waiting && this._target === i}
              @click=${() => {
                this._target = i;
                this._waiting = true;
              }}
            >
              Detect
            </button>`
          : ""}
        ${!single && many
          ? html`<button
              class="remove"
              aria-label="Remove identifier ${i + 1}"
              @click=${() => this._removeRow(i)}
            >
              ✕
            </button>`
          : ""}
      </div>
      ${users.length
        ? html`<div class="warning">
            Also used by ${users.join(", ")}: both will run.
          </div>`
        : ""}
    `;
  }

  private _setRow(i: number, value: string) {
    this._rows = this._rows.map((row, n) => (n === i ? value : row));
    this._error = "";
  }

  private _addRow() {
    this._rows = [...this._rows, ""];
    this._target = this._rows.length - 1;
    this._waiting = false;
    this._error = "";
  }

  private _removeRow(i: number) {
    this._rows = this._rows.filter((_, n) => n !== i);
    if (this._target > i) this._target--;
    this._target = Math.min(this._target, this._rows.length - 1);
    this._waiting = false;
    this._error = "";
  }

  private _takenElsewhere(id: string): boolean {
    return (
      this._rows.some((row, n) => n !== this._target && row.trim() === id) ||
      !!this._params.exclude?.includes(id)
    );
  }

  private _selectIdentifier(id: string) {
    this._waiting = false;
    if (this._takenElsewhere(id)) {
      this._error = "That identifier is already listed.";
      return;
    }
    this._setRow(this._target, id);
  }

  private _save() {
    const rows = this._rows.map((row) => row.trim());
    if (rows.length === 1 && !rows[0]) {
      // Don't close silently with an empty identifier: the editor would only
      // re-open this dialog on the next save, which looks like a loop (#71).
      this._error =
        "Enter an identifier or press a button on the switch and select it below.";
      return;
    }
    if (rows.some((row) => !row)) {
      this._error = "Fill in or remove the empty identifier.";
      return;
    }
    const all = [...rows, ...(this._params.exclude || [])];
    if (new Set(all).size !== all.length) {
      this._error = "The same identifier is listed twice.";
      return;
    }
    this._params?.update?.({
      identifier: rows[0],
      extra_identifiers: rows.slice(1),
    });
    this._close(true);
  }

  static styles = css`
    .content {
      min-width: 0;
    }
    .row {
      display: flex;
      gap: 6px;
      margin-bottom: 8px;
    }
    .row.target .text-input {
      border-color: var(--primary-color);
    }
    .row button {
      flex-shrink: 0;
    }
    .row button,
    .add {
      min-height: 44px;
      min-width: 44px;
      padding: 0 12px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
      border-radius: 8px;
      background: none;
      color: var(--primary-color);
      font: inherit;
      cursor: pointer;
    }
    .row button[aria-pressed="true"] {
      border-color: var(--primary-color);
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.1));
    }
    .warning {
      margin: -2px 0 8px;
      font-size: 0.9em;
      color: var(--warning-color, #b26a00);
      overflow-wrap: anywhere;
    }
    .text-input {
      min-width: 0;
      width: 100%;
      box-sizing: border-box;
      min-height: 44px;
      padding: 10px 12px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
      border-radius: 8px;
      background: var(--card-background-color, transparent);
      color: var(--primary-text-color);
      font: inherit;
    }
    .text-input:focus {
      outline: none;
      border-color: var(--primary-color);
    }
    .instance-select {
      margin-top: 16px;
    }
    .instance-select label {
      display: block;
      font-size: 0.9em;
      color: var(--secondary-text-color);
    }
    .instance-select select {
      display: block;
      width: 100%;
      box-sizing: border-box;
      margin-top: 4px;
      min-height: 44px;
      padding: 10px 12px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
      border-radius: 8px;
      background: var(--card-background-color, transparent);
      color: var(--primary-text-color);
      font: inherit;
    }
    .instance-select select:focus {
      outline: none;
      border-color: var(--primary-color);
    }
    .instance-select .text-input {
      margin-top: 8px;
    }
    .identifier-ref.hint {
      margin-top: 8px;
    }
    .error {
      margin-top: 8px;
      font-size: 0.9em;
      color: var(--error-color, #db4437);
    }
    .identifier-ref {
      margin-top: 16px;
      overflow-wrap: anywhere;
      font-size: 0.9em;
      color: var(--secondary-text-color);
    }
    .identifier-ref a {
      color: var(--primary-color);
    }
    .discovery {
      margin-top: 16px;
      text-align: center;
    }
    .discovered-list {
      margin-top: 8px;
      text-align: left;
    }
    .list-item {
      cursor: pointer;
      padding: 12px 8px;
      border-radius: 4px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
      margin-top: 4px;
    }
    .list-item.selected {
      border-color: var(--primary-color);
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.1));
    }
    .list-item-sub {
      display: block;
      font-size: 0.8em;
      color: var(--secondary-text-color);
      word-break: break-all;
    }
    .list-item:hover {
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.1));
    }
    .spinner {
      width: 32px;
      height: 32px;
      margin: 12px auto;
      border: 3px solid var(--divider-color, rgba(127, 127, 127, 0.3));
      border-top-color: var(--primary-color);
      border-radius: 50%;
      animation: spin 0.9s linear infinite;
    }
    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
  `;
}
