// Moves a switch to another blueprint: review where every action lands, give the
// new device's identifier, save. Nothing is written before Save.
import { LitElement, html, css, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type {
  HomeAssistant,
  Blueprint,
  SwitchConfig,
  ConfigsResponse,
  BlueprintsResponse,
  SaveConfigResponse,
} from "./types";
import {
  wsType,
  navigateTo,
  navigate,
  goBack,
  HOME_PATH,
  showToast,
  showDialog,
  identifiersOf,
  identifierUsers,
} from "./helpers";
import {
  SKIP,
  Choice,
  Source,
  findSources,
  suggest,
  canLoop,
  keyOf,
  buttonLabel,
  moveIcons,
} from "./mapping";
import { pageStyles } from "./styles";
import "./switch-manager-button-map";

const mdiArrowLeft =
  "M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z";
const mdiArrowRight =
  "M4,11V13H16L10.5,18.5L11.92,19.92L19.84,12L11.92,4.08L10.5,5.5L16,11H4Z";

@customElement("switch-manager-change-device")
export class SwitchManagerChangeDevice extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;
  @property({ type: Boolean }) narrow = false;
  @property({ attribute: false }) params!: Record<string, string>;

  @state() private _config?: SwitchConfig;
  @state() private _target?: Blueprint;
  @state() private _sources: Source[] = [];
  @state() private _choices: Record<string, Choice> = {};
  // One per device; every one has to be entered again for the new kind.
  @state() private _identifiers: string[] = [""];
  @state() private _others: SwitchConfig[] = [];
  @state() private _error = "";
  @state() private _saving = false;
  private _proposal: Record<string, Choice> = {};
  private _loadedKey = "";

  /** Typed or re-arranged, and not saved: idle return must leave it alone. */
  get isDirty(): boolean {
    return (
      this._identifiers.some(Boolean) ||
      (!!this._config &&
        this._identifiers.length !== identifiersOf(this._config).length) ||
      this._sources.some((s) => this._choices[s.key] !== this._proposal[s.key])
    );
  }

  protected willUpdate(changed: Map<string, unknown>) {
    const key = `${this.params.id}/${this.params.blueprint}`;
    if (changed.has("params") && key !== this._loadedKey) this._load(key);
  }

  private async _load(key: string) {
    this._loadedKey = key;
    this._config = this._target = undefined;
    this._identifiers = [""];
    this._error = "";
    this._sources = [];
    try {
      const [configs, blueprints] = await Promise.all([
        this.hass.callWS<ConfigsResponse>({
          type: wsType("configs"),
          config_id: this.params.id,
        }),
        this.hass.callWS<BlueprintsResponse>({
          type: wsType("blueprints"),
          blueprint_id: this.params.blueprint,
        }),
      ]);
      if (key !== this._loadedKey) return;
      const config = configs.config;
      const target = blueprints.blueprint;
      if (!config) throw new Error("Switch not found");
      // An unknown id comes back as the id itself.
      if (!config.valid_blueprint || typeof target !== "object") {
        throw new Error("Blueprint is not loaded, check the logs");
      }
      this._sources = findSources(config, config.blueprint);
      this._proposal = suggest(config.blueprint, target, this._sources);
      this._choices = { ...this._proposal };
      this._identifiers = identifiersOf(config).map(() => "");
      this._config = config;
      this._target = target;
      this._loadOthers();
    } catch (err: any) {
      if (key === this._loadedKey) {
        this._error = err?.message || "Could not load this switch";
      }
    }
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

  render() {
    const config = this._config;
    const target = this._target;
    return html`
      <div class="toolbar">
        <ha-icon-button
          .path=${mdiArrowLeft}
          label="Back"
          @click=${this._back}
        ></ha-icon-button>
        <div class="main-title">
          Change device${config ? ` - ${config.name}` : ""}
        </div>
      </div>
      <div class="view">
        <main>
          ${config && target
            ? this._renderForm(config, target)
            : html`<div class="state-message">
                ${this._error
                  ? html`<ha-alert alert-type="error">${this._error}</ha-alert>`
                  : "Loading…"}
              </div>`}
        </main>
      </div>
    `;
  }

  private _renderForm(config: SwitchConfig, target: Blueprint) {
    const open = this._sources.filter((s) => !this._choices[s.key]).length;
    const skipped = this._sources.filter((s) => this._choices[s.key] === SKIP).length;
    const moved = this._sources.length - open - skipped;
    const missing = open
      ? `Choose what happens to ${open} more action${open > 1 ? "s" : ""}.`
      : this._identifiers.some((i) => !i.trim())
      ? this._identifiers.length > 1
        ? "Enter or remove every new identifier."
        : "Enter the new device's identifier."
      : new Set(this._identifiers.map((i) => i.trim())).size !==
        this._identifiers.length
      ? "The same identifier is listed twice."
      : "";
    const icons = moveIcons(config, target, this._sources, this._choices);
    const lost =
      config.buttons.filter((b) => b.icon).length - icons.filter(Boolean).length;
    return html`
      <ha-card outlined>
        <div class="devices">
          ${this._renderDevice(
            "Now",
            config.blueprint,
            config.buttons.map((b) => b.icon)
          )}
          <ha-svg-icon .path=${mdiArrowRight}></ha-svg-icon>
          ${this._renderDevice("New", target, icons)}
        </div>
        <div class="pick">
          <button @click=${this._pickBlueprint}>Pick a different device</button>
        </div>
      </ha-card>

      <ha-card outlined>
        <div class="section">
          <h2>Actions</h2>
          ${config.is_mismatch
            ? html`<p class="warn">
                This switch did not match its blueprint any more, so check each
                destination carefully.
              </p>`
            : nothing}
          ${this._sources.length
            ? this._sources.map((s) => this._renderSource(config, target, s))
            : html`<p class="hint">No actions are configured on this switch.</p>`}
        </div>
      </ha-card>

      <ha-card outlined>
        <div class="section">
          <h2>
            New device identifier${this._identifiers.length > 1 ? "s" : ""}
          </h2>
          ${this._identifiers.map((value, i) =>
            this._renderIdentifier(config, target, value, i)
          )}
          <button
            class="add"
            @click=${() => (this._identifiers = [...this._identifiers, ""])}
          >
            Add identifier
          </button>
          <p class="hint">
            ${target.service} identifiers. The old
            ${identifiersOf(config).length > 1 ? "ones were" : "one was"}
            <code>${identifiersOf(config).join(", ") || "empty"}</code>
            (${config.blueprint.service}) and will stop working for this switch.
          </p>
        </div>
      </ha-card>

      <p class="hint summary">
        Name, room, description, variables and enabled state are kept; rotation
        is reset. ${moved} action${moved === 1 ? "" : "s"} will move${skipped
          ? `, ${skipped} will be removed`
          : ""}.
      </p>
      ${lost
        ? html`<p class="warn summary">
            ${lost} button icon${lost > 1 ? "s have" : " has"} no place on the
            new device yet and will not be carried over.
          </p>`
        : nothing}
      ${target.id !== config.blueprint.id &&
      Object.keys(config.lights?.leds ?? config.lights?.flash ?? {}).length
        ? html`<p class="warn summary">
            Light settings are not carried over to a different kind of device.
          </p>`
        : nothing}
      ${missing ? html`<p class="warn summary">${missing}</p>` : nothing}
      <div class="buttons">
        <button class="outlined" @click=${this._back}>Cancel</button>
        <button
          class="primary"
          ?disabled=${!!missing || this._saving}
          @click=${this._save}
        >
          Save
        </button>
      </div>
    `;
  }

  private _renderIdentifier(
    config: SwitchConfig,
    target: Blueprint,
    value: string,
    i: number
  ) {
    const users = identifierUsers(this._others, target.id, config.id, value);
    return html`
      <div class="identifier">
        <input
          type="text"
          aria-label=${i ? `Identifier ${i + 1}` : "Identifier"}
          placeholder=${target.mqtt_topic_format || "Identifier"}
          .value=${value}
          @input=${(e: Event) =>
            this._setIdentifier(i, (e.target as HTMLInputElement).value)}
        />
        <button class="outlined" @click=${() => this._detect(i)}>Detect</button>
        ${this._identifiers.length > 1
          ? html`<button
              class="outlined remove"
              aria-label="Remove identifier ${i + 1}"
              @click=${() =>
                (this._identifiers = this._identifiers.filter(
                  (_, n) => n !== i
                ))}
            >
              ✕
            </button>`
          : nothing}
      </div>
      ${users.length
        ? html`<div class="warn">
            Also used by ${users.join(", ")}: both will run.
          </div>`
        : nothing}
    `;
  }

  private _setIdentifier(index: number, value: string) {
    this._identifiers = this._identifiers.map((old, i) =>
      i === index ? value : old
    );
  }

  private _renderDevice(
    caption: string,
    blueprint: Blueprint,
    icons: (string | null | undefined)[]
  ) {
    return html`<div class="device">
      <div class="caption">${caption}</div>
      <switch-manager-button-map
        .blueprint=${blueprint}
        .icons=${icons}
      ></switch-manager-button-map>
      <div class="device-name">${blueprint.name}</div>
      <div class="caption">${blueprint.service}</div>
    </div>`;
  }

  private _renderSource(config: SwitchConfig, target: Blueprint, source: Source) {
    const choice = this._choices[source.key];
    const steps = source.data.sequence.length;
    const loops =
      !!source.data.loop && canLoop(config.blueprint, source.key);
    const dropsLoop = loops && !!choice && choice !== SKIP && !canLoop(target, choice);
    const usedBy = (key: string) =>
      this._sources.find((s) => s !== source && this._choices[s.key] === key);
    return html`
      <div class="row ${choice ? "" : "open"}">
        <div class="from">
          <span class="what">
            ${config.buttons[source.button].icon
              ? html`<ha-icon
                  .icon=${config.buttons[source.button].icon}
                ></ha-icon>`
              : nothing}
            ${buttonLabel(config.blueprint, source.button)} · ${source.title}
          </span>
          <span class="hint">
            ${steps} step${steps > 1 ? "s" : ""} · ${source.data.mode}${loops
              ? " · repeats until release"
              : ""}
          </span>
        </div>
        <select
          aria-label="Destination for ${buttonLabel(config.blueprint, source.button)} ${source.title}"
          @change=${(e: Event) =>
            this._choose(source.key, (e.target as HTMLSelectElement).value)}
        >
          <option value="" disabled ?selected=${!choice}>Choose…</option>
          <option value=${SKIP} ?selected=${choice === SKIP}>Don't transfer</option>
          ${target.buttons.map(
            (button, b) => html`<optgroup label=${buttonLabel(target, b)}>
              ${button.actions.map((action, a) => {
                const key = keyOf(b, a);
                return html`<option value=${key} ?selected=${choice === key}>
                  ${buttonLabel(target, b)} · ${action.title}${usedBy(key)
                    ? " (in use)"
                    : ""}
                </option>`;
              })}
            </optgroup>`
          )}
        </select>
        ${!choice
          ? html`<span class="warn">No destination yet.</span>`
          : dropsLoop
          ? html`<span class="warn">
              Repeat until release is not available here and will be turned off.
            </span>`
          : nothing}
      </div>
    `;
  }

  // Taking a destination another action holds frees that one to be re-chosen,
  // so two actions can never end up in the same place.
  private _choose(source: string, choice: Choice) {
    const choices = { ...this._choices };
    if (choice !== SKIP) {
      Object.keys(choices).forEach((key) => {
        if (choices[key] === choice) choices[key] = "";
      });
    }
    choices[source] = choice;
    this._choices = choices;
  }

  private _back() {
    goBack(navigateTo(`edit/${this.params.id}`));
  }

  private _pickBlueprint() {
    showDialog(
      this,
      "switch-manager-dialog-blueprint-selector",
      () => import("./dialogs/blueprint-selector"),
      {
        onSelect: (blueprint: Blueprint) =>
          navigate(navigateTo(`change/${this.params.id}/${blueprint.id}`), true),
      }
    );
  }

  private _detect(index: number) {
    showDialog(
      this,
      "switch-manager-dialog-identifier-auto-discovery",
      () => import("./dialogs/identifier-auto-discovery"),
      {
        switch_id: this._config?.id,
        identifier: this._identifiers[index],
        single: true,
        exclude: this._identifiers
          .filter((_, i) => i !== index)
          .map((i) => i.trim())
          .filter(Boolean),
        blueprint: this._target,
        update: (data: { identifier: string }) =>
          this._setIdentifier(index, data.identifier),
      }
    );
  }

  private async _save() {
    const id = this.params.id;
    this._saving = true;
    try {
      await this.hass.callWS<SaveConfigResponse>({
        type: wsType("config/change_blueprint"),
        config_id: id,
        blueprint: this._target!.id,
        identifier: this._identifiers[0].trim(),
        extra_identifiers: this._identifiers.slice(1).map((i) => i.trim()),
        icons: moveIcons(
          this._config!,
          this._target!,
          this._sources,
          this._choices
        ),
        transfers: this._sources.map((s) => ({
          from: [s.button, s.action],
          to:
            this._choices[s.key] === SKIP
              ? null
              : this._choices[s.key].split(":").map(Number),
        })),
      });
      showToast(this, "Device changed");
      // Show the result in the editor: step back to it if we came from there.
      if (history.state?.from === `${HOME_PATH}/edit/${id}`) history.back();
      else navigate(navigateTo(`edit/${id}`), true);
    } catch (err: any) {
      showToast(this, err.message);
    }
    this._saving = false;
  }

  static styles = [
    pageStyles,
    css`
      main {
        max-width: 720px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      ha-card {
        display: block;
      }
      ha-alert {
        display: block;
      }
      .state-message {
        padding: 24px;
        text-align: center;
        color: var(--secondary-text-color);
      }
      .devices {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 12px;
      }
      .devices > ha-svg-icon {
        flex-shrink: 0;
        color: var(--secondary-text-color);
      }
      .device {
        flex: 1;
        min-width: 0;
        text-align: center;
      }
      .device-name {
        font-weight: 500;
        overflow-wrap: anywhere;
      }
      .caption,
      .hint {
        font-size: 13px;
        color: var(--secondary-text-color);
        overflow-wrap: anywhere;
      }
      .pick {
        text-align: center;
        padding: 0 12px 8px;
      }
      .section {
        padding: 16px;
      }
      h2 {
        margin: 0 0 4px;
        font-size: 18px;
        font-weight: 500;
      }
      .row {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding: 12px 0;
        border-top: 1px solid var(--divider-color);
      }
      .row:first-of-type {
        border-top: 0;
      }
      .from {
        display: flex;
        flex-direction: column;
      }
      .what ha-icon {
        --mdc-icon-size: 18px;
        vertical-align: text-bottom;
      }
      .what {
        font-weight: 500;
      }
      .warn {
        font-size: 13px;
        color: var(--warning-color, #b26a00);
      }
      select,
      input {
        min-height: 44px;
        min-width: 0;
        box-sizing: border-box;
        padding: 8px 12px;
        border: 1px solid var(--divider-color);
        border-radius: 8px;
        background: var(--card-background-color);
        color: var(--primary-text-color);
        font: inherit;
      }
      .row.open select {
        border-color: var(--warning-color, #b26a00);
      }
      .identifier {
        display: flex;
        gap: 8px;
        margin-top: 8px;
      }
      .add {
        padding: 0;
        margin-top: 4px;
      }
      button.remove {
        padding: 0 14px;
      }
      .identifier input {
        flex: 1;
      }
      button {
        min-height: 44px;
        padding: 0 20px;
        border: 1px solid transparent;
        border-radius: 22px;
        background: none;
        color: var(--primary-color);
        font: inherit;
        font-weight: 500;
        cursor: pointer;
      }
      button.outlined {
        border-color: var(--divider-color);
      }
      button.primary {
        background: var(--primary-color);
        color: var(--text-primary-color, #fff);
      }
      button:disabled {
        opacity: 0.45;
        cursor: default;
      }
      .summary {
        margin: 0 4px;
      }
      .buttons {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
      }
      @media (max-width: 700px) {
        .buttons button {
          flex: 1;
        }
      }
    `,
  ];
}
