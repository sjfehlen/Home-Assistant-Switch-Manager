// Settings for the lights of the selected button, the LED bar and night time.
import { LitElement, html, css, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import type { Blueprint, HomeAssistant } from "./types";
import type { Alert, LedSettings, Look, SwitchLights } from "./lights";
import { buttonLabel } from "./mapping";

const STATES = [
  { key: "on", title: "When on", fallback: { color: "white", brightness: 100 } as Look },
  { key: "off", title: "When off", fallback: { off: true } as Look },
  { key: "unavailable", title: "Unavailable", fallback: { color: "red", brightness: 30 } as Look },
] as const;

const EFFECTS: [number, string][] = [
  [1, "Solid"], [2, "Fast blink"], [3, "Slow blink"], [15, "Medium blink"], [4, "Pulse"],
  [5, "Chase"], [16, "Slow chase"], [17, "Fast chase"], [6, "Open and close"],
  [7, "Small to big"], [8, "Aurora"], [9, "Slow fall"], [10, "Medium fall"],
  [11, "Fast fall"], [12, "Slow rise"], [13, "Medium rise"], [14, "Fast rise"],
  [18, "Fast siren"], [19, "Slow siren"],
];

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

@customElement("switch-manager-lights")
export class SwitchManagerLights extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;
  @property({ attribute: false }) blueprint!: Blueprint;
  @property({ attribute: false }) lights?: SwitchLights;
  @property({ type: Number }) buttonIndex = 0;

  private get _spec() {
    return this.blueprint.lights!;
  }

  render() {
    const leds = this._spec.leds;
    const index = leds.findIndex((l) => l.button === this.buttonIndex);
    const bar = leds.findIndex((l) => l.button === undefined);
    return html`
      ${index > -1 ? this._renderIndicator(index) : nothing}
      ${bar > -1 ? this._renderBar(bar) : nothing}
      ${this._renderNight()}
    `;
  }

  private _led(index: number): LedSettings {
    return this.lights?.leds?.[index] ?? {};
  }

  private _renderIndicator(index: number) {
    const led = this._led(index);
    return html`
      <details class="indicator">
        <summary>
          <span>${buttonLabel(this.blueprint, this.buttonIndex)} light</span>
          <em>${led.entity ? `Follows ${this._name(led.entity)}` : "Not controlled"}</em>
        </summary>
        <div class="body">
          ${this._entity("Follow entity", led.entity, (entity) =>
            this._setLed(index, { entity })
          )}
          ${led.entity
            ? STATES.map((s) => {
                const look = led[s.key] ?? s.fallback;
                return this._row(s.title, look, "Light off", (value) =>
                  this._setLed(index, { [s.key]: value })
                );
              })
            : html`<p class="hint">
                Pick an entity to have this light show its state. Without one the
                light is left alone.
              </p>`}
        </div>
      </details>
    `;
  }

  private _renderBar(index: number) {
    const led = this._led(index);
    const alerts = led.alerts ?? [];
    const set = [led.on, led.off].some(Boolean) || alerts.length;
    const name = this._spec.leds[index].name ?? "LED bar";
    return html`
      <details class="bar">
        <summary>
          <span>${name}</span>
          <em>${set
            ? alerts.length
              ? `${alerts.length} alert${alerts.length > 1 ? "s" : ""}`
              : "Custom colors"
            : "Not controlled"}</em>
        </summary>
        <div class="body">
          ${this._row("Dimmer on", led.on, "Leave as is", (value) =>
            this._setLed(index, { on: value }), true)}
          ${this._row("Dimmer off", led.off, "Leave as is", (value) =>
            this._setLed(index, { off: value }), true)}
          ${this._spec.leds[index].effect === undefined
            ? nothing
            : html`
                <h4>Alerts</h4>
                <p class="hint">
                  While an entity is in the given state the whole bar shows the
                  alert. The first match wins.
                </p>
                ${alerts.map((alert, i) => this._renderAlert(index, alerts, alert, i))}
                <button
                  class="add"
                  @click=${() =>
                    this._setLed(index, {
                      alerts: [
                        ...alerts,
                        { entity: "", state: "on", color: "red", brightness: 100, effect: 1 },
                      ],
                    })}
                >
                  Add alert
                </button>
              `}
        </div>
      </details>
    `;
  }

  private _renderAlert(index: number, alerts: Alert[], alert: Alert, i: number) {
    const change = (patch: Partial<Alert>) =>
      this._setLed(index, {
        alerts: alerts.map((a, n) => (n === i ? { ...a, ...patch } : a)),
      });
    return html`
      <div class="alert">
        ${this._entity(`Alert ${i + 1} entity`, alert.entity, (entity) =>
          change({ entity: entity ?? "" })
        )}
        <div class="row">
          <label class="grow">
            <span>is</span>
            <input
              type="text"
              .value=${alert.state ?? "on"}
              @change=${(e: Event) =>
                change({ state: (e.target as HTMLInputElement).value.trim() || "on" })}
            />
          </label>
          ${this._select("Color", alert.color ?? "red", this._colors(), (v) =>
            change({ color: v })
          )}
          ${this._select("Effect", alert.effect ?? 1, EFFECTS, (v) =>
            change({ effect: Number(v) })
          )}
          ${this._select("Brightness", alert.brightness ?? 100, this._levels(100, false), (v) =>
            change({ brightness: Number(v) })
          )}
          <button
            class="remove"
            aria-label="Remove alert ${i + 1}"
            @click=${() => this._setLed(index, { alerts: alerts.filter((_, n) => n !== i) })}
          >
            ✕
          </button>
        </div>
      </div>
    `;
  }

  private _renderNight() {
    const night = this.lights?.night ?? {};
    const set = (patch: Record<string, unknown>) => {
      const next: Record<string, unknown> = { ...night, ...patch };
      for (const key of Object.keys(next)) {
        if (next[key] === undefined) delete next[key];
      }
      this._emit({ ...this.lights, night: next.entity ? next : null });
    };
    return html`
      <details class="night">
        <summary>
          <span>Night</span>
          <em>${night.entity ? `When ${this._name(night.entity)} is on` : "Not set"}</em>
        </summary>
        <div class="body">
          ${this._entity("Night entity", night.entity, (entity) =>
            set(entity ? { entity, off: night.entity ? night.off : true } : { entity })
          )}
          <p class="hint">
            For the whole switch, while this entity is on (or a sun is below the
            horizon). Alerts are not dimmed.
          </p>
          ${night.entity
            ? html`<div class="row">
                ${this._select(
                  "At night",
                  night.off ? "off" : "dim",
                  [["off", "Lights off"], ["dim", "Change the look"]],
                  (v) => set({ off: v === "off" ? true : undefined })
                )}
                ${night.off
                  ? nothing
                  : html`
                      ${this._select(
                        "Color",
                        night.color ?? "",
                        [["", "Same"], ...this._colors()],
                        (v) => set({ color: v || undefined })
                      )}
                      ${this._select(
                        "Brightness",
                        night.brightness ?? "",
                        [["", "Same"], ...this._levels(night.brightness, false)],
                        (v) => set({ brightness: v === "" ? undefined : Number(v) })
                      )}
                    `}
              </div>`
            : nothing}
        </div>
      </details>
    `;
  }

  // One state's color and brightness; the first color choice is "none".
  private _row(
    title: string,
    look: Look | undefined,
    none: string,
    change: (value: Look | undefined) => void,
    bar = false
  ) {
    // On a bar "none" means untouched; on a button it means dark.
    const color = !look || look.off ? "" : look.color ?? "white";
    const brightness = look?.brightness ?? (bar ? 33 : 100);
    return html`
      <div class="row state">
        <span class="title">${title}</span>
        ${this._select(`${title} color`, color, [["", none], ...this._colors()], (v) => {
          if (v === "") change(bar ? undefined : { off: true });
          else change({ color: v, brightness: color === "" && !bar ? 100 : brightness });
        }, true)}
        ${color === ""
          ? nothing
          : this._select(
              `${title} brightness`,
              brightness,
              this._levels(brightness, bar),
              (v) => change({ color, brightness: Number(v) }),
              true
            )}
      </div>
    `;
  }

  private _colors(): [string, string][] {
    return this._spec.colors.map((c) => [c, capital(c)]);
  }

  private _levels(current: number | undefined, zero: boolean): [number, string][] {
    const levels = new Set(this._spec.levels.filter((l) => zero || l > 0));
    if (current !== undefined) levels.add(current);
    return [...levels]
      .sort((a, b) => b - a)
      .map((l) => [l, `${l}%`]);
  }

  private _select(
    label: string,
    value: string | number,
    options: [string | number, string][],
    change: (value: string) => void,
    hideLabel = false
  ) {
    return html`<label class="grow">
      ${hideLabel ? nothing : html`<span>${label}</span>`}
      <select
        aria-label=${label}
        @change=${(e: Event) => change((e.target as HTMLSelectElement).value)}
      >
        ${options.map(
          ([v, text]) =>
            html`<option value=${v} .selected=${String(v) === String(value)}>${text}</option>`
        )}
      </select>
    </label>`;
  }

  private _entity(
    label: string,
    value: string | null | undefined,
    change: (entity: string | undefined) => void
  ) {
    return html`<ha-selector
      .hass=${this.hass}
      .selector=${{ entity: {} }}
      .required=${false}
      .label=${label}
      .value=${value || undefined}
      @value-changed=${(e: CustomEvent) => {
        e.stopPropagation();
        const next = e.detail.value || undefined;
        if (next !== (value || undefined)) change(next);
      }}
    ></ha-selector>`;
  }

  private _name(entity: string): string {
    const states = (this.hass as any).states;
    return states?.[entity]?.attributes?.friendly_name ?? entity;
  }

  private _setLed(index: number, patch: Partial<Record<keyof LedSettings, unknown>>) {
    const led: Record<string, unknown> = { ...this._led(index), ...patch };
    for (const key of Object.keys(led)) {
      const value = led[key];
      if (value === undefined || (Array.isArray(value) && !value.length)) delete led[key];
    }
    // Without its entity an indicator has nothing to follow.
    const indicator = this._spec.leds[index].button !== undefined;
    const leds = { ...this.lights?.leds };
    if (!Object.keys(led).length || (indicator && !led.entity)) delete leds[index];
    else leds[index] = led as LedSettings;
    this._emit({ ...this.lights, leds });
  }

  private _emit(lights: SwitchLights) {
    if (!lights.night) delete lights.night;
    this.dispatchEvent(new CustomEvent("lights-changed", { detail: { lights } }));
  }

  static styles = css`
    :host {
      display: block;
      margin: 0 12px 12px;
    }
    details {
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
      border-radius: 10px;
      margin-top: 8px;
    }
    summary {
      display: flex;
      align-items: center;
      gap: 8px;
      min-height: 44px;
      padding: 0 12px;
      cursor: pointer;
      font-weight: 500;
      list-style: none;
    }
    summary::-webkit-details-marker {
      display: none;
    }
    summary::after {
      content: "▾";
      color: var(--secondary-text-color);
    }
    details[open] summary::after {
      content: "▴";
    }
    summary em {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      text-align: right;
      font-style: normal;
      font-weight: 400;
      font-size: 14px;
      color: var(--secondary-text-color);
    }
    .body {
      padding: 0 12px 12px;
    }
    ha-selector {
      display: block;
    }
    .row {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      gap: 8px;
      margin-top: 8px;
    }
    .row.state {
      flex-wrap: nowrap;
      align-items: center;
    }
    .title {
      flex: 0 0 92px;
      font-size: 14px;
    }
    .grow {
      flex: 1 1 96px;
      min-width: 0;
    }
    label > span {
      display: block;
      font-size: 12px;
      color: var(--secondary-text-color);
    }
    select,
    input {
      width: 100%;
      min-height: 40px;
      box-sizing: border-box;
      padding: 6px 8px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
      border-radius: 8px;
      background: var(--card-background-color);
      color: var(--primary-text-color);
      font: inherit;
    }
    button {
      min-height: 40px;
      padding: 6px 12px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
      border-radius: 8px;
      background: none;
      color: var(--primary-color);
      font: inherit;
      cursor: pointer;
    }
    .add {
      margin-top: 8px;
    }
    .alert {
      border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
      padding-top: 8px;
      margin-top: 8px;
    }
    h4 {
      margin: 16px 0 0;
    }
    .hint {
      margin: 6px 0 0;
      font-size: 13px;
      color: var(--secondary-text-color);
    }
  `;
}
