// Settings for the lights of the selected button, the LED bar and night time.
import { LitElement, html, css, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type { Blueprint, HomeAssistant } from "./types";
import {
  SCREEN, flashWaiting, type Alert, type FlashSettings, type FlashState, type LedSettings,
  type Look, type SwitchLights,
} from "./lights";
import { buttonLabel } from "./mapping";
import { wsType } from "./helpers";
import {
  KINDS, capital, carryStates, chooseEntity, describe, entityName, expands, fromPicker,
  hasSource, onOffWords, pickerValue, signature, stateList, stateName, stateOptions,
  stateText, type Source,
} from "./targets";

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

// One state is stored as it is, several as a list.
const single = (states: string[]) => (states.length === 1 ? states[0] : states);

@customElement("switch-manager-lights")
export class SwitchManagerLights extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;
  @property({ attribute: false }) blueprint!: Blueprint;
  @property({ attribute: false }) lights?: SwitchLights;
  @property({ type: Number }) buttonIndex = 0;
  // The switch's devices: their own entities do not count as part of a room.
  @property({ attribute: false }) identifiers: string[] = [];
  // For a press light: what the device reports, and what was last saved.
  @property({ attribute: false }) reported?: FlashState;
  @property({ attribute: false }) saved?: FlashSettings;
  @state() private _labels: Record<string, string> = {};
  @state() private _watched: Record<string, string[]> = {};
  private _asked = new Set<string>();
  @state() private _devices: Record<string, string[]> = {};

  connectedCallback() {
    super.connectedCallback();
    this._asked.clear();
    this.updateComplete.then(() => this._loadLabels());
  }

  private async _loadLabels() {
    try {
      const labels = await this.hass.callWS<{ label_id: string; name: string }[]>({
        type: "config/label_registry/list",
      });
      this._labels = Object.fromEntries(labels.map((l) => [l.label_id, l.name]));
    } catch {
      // Labels then read as their ids.
    }
  }

  private get _spec() {
    return this.blueprint.lights!;
  }

  // The selected button's own light first, then whatever belongs to the whole
  // switch, under its own heading.
  render() {
    const flash = this._spec.flash;
    const leds = this._spec.leds ?? [];
    const index = leds.findIndex((l) => l.button === this.buttonIndex);
    const bar = leds.findIndex((l) => l.button === undefined);
    const flashes = !!flash?.buttons.some((b) => b.button === this.buttonIndex);
    return html`
      ${flashes
        ? this._renderFlash()
        : index > -1
          ? this._renderIndicator(index)
          : html`<p class="hint none">
              ${buttonLabel(this.blueprint, this.buttonIndex)} has no light of its own.
            </p>`}
      <section class="switch">
        <h3>Switch settings</h3>
        <p class="hint">For the whole switch, whichever button is selected.</p>
        ${flash
          ? this._renderFlashBrightness()
          : html`${bar > -1 ? this._renderBar(bar) : nothing}${this._renderNight()}`}
      </section>
    `;
  }

  private _setFlash(patch: FlashSettings) {
    const next: FlashSettings = { ...this.lights?.flash, ...patch };
    if (next.colors && !Object.keys(next.colors).length) delete next.colors;
    if (next.brightness === undefined) delete next.brightness;
    const lights: SwitchLights = { ...this.lights, flash: next };
    if (!Object.keys(next).length) delete lights.flash;
    this._emit(lights);
  }

  private _percent(level: number) {
    return level ? `${level}%` : "Off";
  }

  // One light that only blinks on a press: a color per button.
  private _renderFlash() {
    const flash = this._spec.flash!;
    const button = this.buttonIndex;
    const key = String(button);
    const draft = this.lights?.flash ?? {};
    const color = draft.colors?.[key] ?? "";
    const colors = (value: string) => {
      const next = { ...draft.colors };
      if (value) next[key] = value;
      else delete next[key];
      this._setFlash({ colors: next });
    };
    const reported = this.reported;
    const name = reported?.colors[key];
    const waiting = flashWaiting(this.saved, reported).colors;
    return html`
      <details class="flash" open>
        <summary>
          <span>${buttonLabel(this.blueprint, button)} blink</span>
          <em>${color ? capital(color) : "Not changed"}</em>
        </summary>
        <div class="body">
          <p class="hint">
            This remote has one small light at its top left. It blinks when a
            button is pressed; it cannot stay on or follow anything.
          </p>
          <div class="swatches">
            ${flash.buttons.map((b) => {
              const shown =
                draft.colors?.[String(b.button)] ?? reported?.colors[String(b.button)];
              return html`<span class="swatch ${b.button === button ? "current" : ""}">
                <i style="border-color: ${shown ? SCREEN[shown] : "transparent"}"></i>
                ${buttonLabel(this.blueprint, b.button)}: ${shown ? capital(shown) : "unknown"}
              </span>`;
            })}
          </div>
          <div class="row">
            ${this._select("Blink color", color, [["", "Leave as is"], ...this._colors()], colors)}
          </div>
          <button
            class="add"
            ?disabled=${!(color || name)}
            @click=${() =>
              this.dispatchEvent(new CustomEvent("preview-flash", { detail: { button } }))}
          >
            Show blink on picture
          </button>
          ${reported
            ? html`<p class="hint status">
                Remote reports: ${name ? capital(name) : "unknown color"}.
              </p>`
            : html`<p class="hint status">
                Nothing is known from the remote yet: save the switch with its
                identifier, and check it is in Z-Wave JS.
              </p>`}
          ${this._renderUnsent(
            draft.colors?.[key] !== this.saved?.colors?.[key],
            waiting.map(([b, c]) => `${buttonLabel(this.blueprint, Number(b))} ${capital(c)}`)
          )}
        </div>
      </details>
    `;
  }

  // One brightness for the whole remote.
  private _renderFlashBrightness() {
    const brightness = this.lights?.flash?.brightness;
    const reported = this.reported;
    const waiting = flashWaiting(this.saved, reported).brightness;
    return html`
      <details class="brightness">
        <summary>
          <span>Blink brightness</span>
          <em>${waiting !== undefined
            ? "Waiting for the remote"
            : brightness === undefined
              ? "Not changed"
              : this._percent(brightness)}</em>
        </summary>
        <div class="body">
          <div class="row">
            ${this._select(
              "Brightness (whole remote)",
              brightness ?? "",
              [
                ["", "Leave as is"],
                ...this._spec.levels.map((l): [number, string] => [l, this._percent(l)]),
              ],
              (v) => this._setFlash({ brightness: v === "" ? undefined : Number(v) })
            )}
          </div>
          ${reported
            ? html`<p class="hint status">
                Remote reports: ${reported.brightness === null
                  ? "unknown"
                  : this._percent(reported.brightness)}.
              </p>`
            : nothing}
          ${this._renderUnsent(
            !!reported && brightness !== this.saved?.brightness,
            waiting === undefined ? [] : [`brightness ${this._percent(waiting)}`]
          )}
        </div>
      </details>
    `;
  }

  // Chosen against reported, without claiming anything that is not known.
  private _renderUnsent(unsaved: boolean, waiting: string[]) {
    return html`
      ${unsaved ? html`<p class="hint unsaved">Save to apply your change.</p>` : nothing}
      ${waiting.length
        ? html`<p class="hint pending">
            Waiting for the remote: ${waiting.join(", ")}. A change applies when
            the remote next wakes (on its own schedule, or when you wake it as
            its manual describes).
          </p>`
        : nothing}
    `;
  }

  private _led(index: number): LedSettings {
    return this.lights?.leds?.[index] ?? {};
  }

  private _renderIndicator(index: number) {
    const led = this._led(index);
    const followed = hasSource(led);
    const [on, off] = onOffWords(this.hass, led);
    const active = stateList(led.active);
    const rows = led.rows ?? [];
    const words = (states: string[]) =>
      states.map((s) => stateText(this.hass, led, s)).join(" or ");
    const titles = {
      on: `When ${active.length ? words(active) : on.toLowerCase()}`,
      off: active.length || rows.length ? "Otherwise" : `When ${off.toLowerCase()}`,
      unavailable: "Unavailable",
    };
    // States chosen for one kind of thing mean nothing for another.
    const follow = (source: Source) =>
      this._setLed(index, {
        ...source,
        ...(hasSource(led) && signature(led) !== signature({ ...led, ...source })
          ? { active: undefined, rows: undefined }
          : {}),
      });
    const row = (key: (typeof STATES)[number]["key"]) => {
      const s = STATES.find((x) => x.key === key)!;
      return this._row(titles[key], led[key] ?? s.fallback, "Light off", (value) =>
        this._setLed(index, { [key]: value })
      );
    };
    return html`
      <details class="indicator" open>
        <summary>
          <span>${buttonLabel(this.blueprint, this.buttonIndex)} light</span>
          <em>${followed
            ? `Follows ${describe(this.hass, led, this._labels)}`
            : "Not controlled"}</em>
        </summary>
        <div class="body">
          ${this._source("Follow", led, "lights", follow)}
          ${led.target
            ? html`<p class="hint">
                A state counts if any of them is in it. Unavailable only if all
                of them are.
              </p>`
            : nothing}
          ${followed
            ? html`
                <div class="block">
                  ${this._states("Which states count as on", led, active, (list) =>
                    this._setLed(index, { active: list.length ? list : undefined })
                  )}
                  ${active.length
                    ? nothing
                    : html`<p class="hint">
                        Left empty, anything that is not off, closed or locked.
                      </p>`}
                  ${row("on")}
                </div>
                ${rows.map((extra, i) => {
                  const states = stateList(extra.state);
                  const change = (patch: Partial<typeof extra>) =>
                    this._setLed(index, {
                      rows: rows.map((r, n) => (n === i ? { ...r, ...patch } : r)),
                    });
                  return html`<div class="block extra">
                    <div class="head">
                      <strong>${states.length ? `When ${words(states)}` : "Choose a state"}</strong>
                      <button
                        class="remove"
                        aria-label="Remove state ${i + 1}"
                        @click=${() => this._setLed(index, { rows: rows.filter((_, n) => n !== i) })}
                      >
                        ✕
                      </button>
                    </div>
                    ${this._states("State", led, states, (list) => change({ state: list }))}
                    ${this._row("Color", extra, "Light off", (value) =>
                      this._setLed(index, {
                        rows: rows.map((r, n) =>
                          n === i ? { state: r.state, ...value } : r
                        ),
                      }),
                      false,
                      `State ${i + 1}`
                    )}
                  </div>`;
                })}
                <button
                  class="add"
                  @click=${() =>
                    this._setLed(index, {
                      rows: [...rows, { state: [], color: "red", brightness: 100 }],
                    })}
                >
                  Add another state
                </button>
                ${row("off")} ${row("unavailable")}
              `
            : html`<p class="hint">
                Pick an entity, a room, a floor, a device or a label to have this
                light show its state. Without one the light is left alone.
              </p>`}
        </div>
      </details>
    `;
  }

  private _renderBar(index: number) {
    const led = this._led(index);
    const alerts = led.alerts ?? [];
    const set = [led.on, led.off].some(Boolean) || alerts.length;
    const name = this._spec.leds![index].name ?? "LED bar";
    return html`
      <details class="bar">
        <summary>
          <span>${name}</span>
          <em>${set
            ? alerts.length
              ? `${alerts.length} notification${alerts.length > 1 ? "s" : ""}`
              : "Custom colors"
            : "Not controlled"}</em>
        </summary>
        <div class="body">
          ${this._row("Dimmer on", led.on, "Leave as is", (value) =>
            this._setLed(index, { on: value }), true)}
          ${this._row("Dimmer off", led.off, "Leave as is", (value) =>
            this._setLed(index, { off: value }), true)}
          ${this._spec.leds![index].effect === undefined
            ? nothing
            : html`
                <h4>Notifications</h4>
                <p class="hint">
                  Change the whole bar's color while something is true, for
                  example red while a door is open.
                  ${alerts.length > 1
                    ? "If several are true, the one highest in this list shows."
                    : ""}
                </p>
                ${alerts.map((alert, i) => this._renderAlert(index, alerts, alert, i))}
                <button
                  class="add"
                  @click=${() =>
                    this._setLed(index, {
                      alerts: [
                        ...alerts,
                        { state: "on", color: "red", brightness: 100, effect: 1 },
                      ],
                    })}
                >
                  Add notification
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
    const states = stateList(alert.state ?? "on");
    const stateWords = states.map((s) => stateText(this.hass, alert, s)).join(" or ");
    const effect = alert.effect ?? 1;
    const color = String(alert.color ?? "red");
    const effectName = EFFECTS.find(([value]) => value === effect)?.[1] ?? "Solid";
    return html`
      <div class="alert">
        <div class="head">
          <span class="dot" style="background: ${SCREEN[color] ?? color}"></span>
          <strong>
            ${hasSource(alert)
              ? states.length
                ? `${capital(color)}, ${effectName.toLowerCase()}, while ${describe(
                    this.hass,
                    alert,
                    this._labels
                  )} is ${stateWords}`
                : "Choose a state"
              : "New notification: choose what to watch"}
          </strong>
          <button
            class="remove"
            aria-label="Remove notification ${i + 1}"
            @click=${() => this._setLed(index, { alerts: alerts.filter((_, n) => n !== i) })}
          >
            ✕
          </button>
        </div>
        ${this._source("When this", alert, "doors", (source) =>
          // A state that means nothing for the new choice is replaced.
          change({
            ...source,
            state: single(carryStates(alert, { ...alert, ...source }, states)),
          })
        )}
        ${this._states("Is", alert, states, (list) => change({ state: single(list) }))}
        <div class="row alert-look">
          ${this._select("Bar color", color, this._colors(), (v) => change({ color: v }))}
          ${this._select("Effect", effect, EFFECTS, (v) => change({ effect: Number(v) }))}
          ${this._select("Brightness", alert.brightness ?? 100, this._levels(100, false), (v) =>
            change({ brightness: Number(v) })
          )}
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
          <em>${night.entity
            ? `When ${entityName(this.hass, night.entity)} is on`
            : "Not set"}</em>
        </summary>
        <div class="body">
          ${this._entity("Night entity", night.entity, (entity) =>
            set(entity ? { entity, off: night.entity ? night.off : true } : { entity })
          )}
          <p class="hint">
            While this entity is on (or a sun is below the horizon).
            Notifications are not dimmed.
          </p>
          ${night.entity
            ? html`<div class="row night-look">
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
    bar = false,
    name = title
  ) {
    // On a bar "none" means untouched; on a button it means dark.
    const color = !look || look.off ? "" : look.color ?? "white";
    const brightness = look?.brightness ?? (bar ? 33 : 100);
    return html`
      <div class="row state">
        <span class="title">${title}</span>
        ${this._select(`${name} color`, color, [["", none], ...this._colors()], (v) => {
          if (v === "") change(bar ? undefined : { off: true });
          else change({ color: v, brightness: color === "" && !bar ? 100 : brightness });
        }, true)}
        ${color === ""
          ? nothing
          : this._select(
              `${name} brightness`,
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

  // Home Assistant's own state picker where one entity is watched, so the
  // choices are its real states; otherwise the states that suit the kind.
  private _states(
    label: string,
    source: Source,
    value: string[],
    change: (states: string[]) => void
  ) {
    if (!hasSource(source)) return nothing;
    if (source.entity && !source.target) {
      return html`<ha-selector
        class="states"
        .hass=${this.hass}
        .selector=${{ state: { entity_id: source.entity, multiple: true } }}
        .required=${false}
        .label=${label}
        .value=${value}
        @value-changed=${(e: CustomEvent) => {
          e.stopPropagation();
          const next = stateList(e.detail.value).filter(Boolean);
          if (next.join() !== value.join()) change(next);
        }}
      ></ha-selector>`;
    }
    const options = stateOptions(this.hass, source);
    for (const v of value) {
      if (!options.some(([o]) => o === v)) options.push([v, stateText(this.hass, source, v)]);
    }
    return html`<div class="states">
      <span class="label">${label}</span>
      <div class="chips" role="group" aria-label=${label}>
        ${options.map(
          ([v, text]) => html`<button
            class="chip"
            aria-pressed=${value.includes(v) ? "true" : "false"}
            @click=${() =>
              change(value.includes(v) ? value.filter((x) => x !== v) : [...value, v])}
          >
            ${text}
          </button>`
        )}
        <input
          type="text"
          aria-label="Other state"
          placeholder="Other state…"
          @change=${(e: Event) => {
            const input = e.target as HTMLInputElement;
            const next = input.value.trim();
            input.value = "";
            if (next && !value.includes(next)) change([...value, next]);
          }}
        />
      </div>
    </div>`;
  }

  // A picked device: the user says which of its entities is meant.
  private _renderDevice(
    source: Source,
    device: string,
    kind: string,
    change: (source: Source) => void
  ) {
    const found = this._devices[device];
    if (!found) {
      if (!this._asked.has(device)) {
        this._asked.add(device);
        this.hass
          .callWS<{ entities: string[] }>({
            type: wsType("lights/device_entities"),
            device_id: device,
          })
          .then(
            (res) => (this._devices = { ...this._devices, [device]: res.entities }),
            () => this._asked.delete(device)
          );
      }
      return nothing;
    }
    const ha = this.hass as any;
    const name = ha.devices?.[device]?.name_by_user ?? ha.devices?.[device]?.name ?? "this device";
    const choose = (entity: string) => change(chooseEntity(source, device, entity, kind));
    // Only one thing it could mean.
    if (found.length === 1) queueMicrotask(() => choose(found[0]));
    return html`<div class="device-choice">
      <p class="hint">
        ${found.length
          ? `Which part of ${name} should be watched?`
          : `${name} has nothing that can be watched.`}
      </p>
      ${found.map((entity) => {
        const stateObj = ha.states?.[entity];
        return html`<button class="choice" @click=${() => choose(entity)}>
          <span>${entityName(this.hass, entity)}</span>
          <em>${stateObj ? stateName(this.hass, entity, stateObj.state) : entity.split(".")[0]}</em>
        </button>`;
      })}
    </div>`;
  }

  // Home Assistant's own target picker, with a choice of kind where it needs one.
  private _source(
    label: string,
    source: Source,
    kind: string,
    change: (source: Source) => void
  ) {
    const current = source.kind ?? kind;
    const value = pickerValue(source);
    return html`
      <div class="source">
        <span class="label">${label}</span>
        <ha-selector
          .hass=${this.hass}
          .selector=${{ target: {} }}
          .required=${false}
          .value=${value}
          @value-changed=${(e: CustomEvent) => {
            e.stopPropagation();
            const next = fromPicker(e.detail.value, current);
            const same =
              JSON.stringify(pickerValue(next)) === JSON.stringify(value);
            if (!same) change(next);
          }}
        ></ha-selector>
      </div>
      ${(source.target?.device_id ?? []).map((device) =>
        this._renderDevice(source, device, current, change)
      )}
      ${expands(source)
        ? html`<div class="row">
              ${this._select(
                "Which things there",
                current,
                Object.entries(KINDS).map(([key, k]): [string, string] => [key, k[0]]),
                (v) => change({ ...fromPicker(value, v) })
              )}
            </div>
            ${this._renderWatched(source, current)}`
        : nothing}
    `;
  }

  // What the choice comes to right now, worked out by the backend.
  private _renderWatched(source: Source, kind: string) {
    const request = {
      type: wsType("lights/watched"),
      target: source.target,
      kind,
      blueprint_id: this.blueprint.id,
      identifiers: this.identifiers,
    };
    const key = JSON.stringify(request);
    if (!this._asked.has(key)) {
      this._asked.add(key);
      this.hass.callWS<{ entities: string[] }>(request).then(
        (res) => (this._watched = { ...this._watched, [key]: res.entities }),
        () => this._asked.delete(key)
      );
    }
    const found = this._watched[key];
    if (!found) return nothing;
    const names = found.slice(0, 4).map((e) => entityName(this.hass, e)).join(", ");
    return html`<p class="hint watched">
      ${found.length
        ? `Watching ${found.length}: ${names}${found.length > 4 ? "…" : ""}`
        : "Nothing of this kind there, so it reads as unavailable."}
    </p>`;
  }

  private _setLed(index: number, patch: Partial<Record<keyof LedSettings, unknown>>) {
    const led: Record<string, unknown> = { ...this._led(index), ...patch };
    for (const key of Object.keys(led)) {
      const value = led[key];
      if (value === undefined || (Array.isArray(value) && !value.length)) delete led[key];
    }
    // Without its entity an indicator has nothing to follow.
    const indicator = this._spec.leds![index].button !== undefined;
    const leds = { ...this.lights?.leds };
    if (!Object.keys(led).length || (indicator && !hasSource(led as Source))) {
      delete leds[index];
    } else leds[index] = led as LedSettings;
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
      padding: 4px 0;
      overflow-wrap: anywhere;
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
    .source .label {
      display: block;
      margin-top: 8px;
      font-size: 12px;
      color: var(--secondary-text-color);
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
      flex: 0 0 104px;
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
    .add[disabled] {
      opacity: 0.5;
      cursor: default;
    }
    .swatches {
      display: flex;
      flex-wrap: wrap;
      gap: 6px 14px;
      margin-top: 10px;
      font-size: 13px;
    }
    .swatch {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .swatch.current {
      font-weight: 600;
    }
    /* A hollow ring: a sample of the color, not a light that is on. */
    .swatch i {
      width: 9px;
      height: 9px;
      border: 4px solid;
      border-radius: 50%;
      background: #2b2e33;
    }
    .hint.pending {
      color: var(--warning-color, #ffa600);
    }
    .block.extra {
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
      border-radius: 10px;
      padding: 8px 10px 10px;
      margin-top: 10px;
    }
    .states {
      display: block;
      margin-top: 8px;
    }
    .states .label {
      display: block;
      font-size: 12px;
      color: var(--secondary-text-color);
    }
    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 4px;
    }
    .chip {
      color: var(--primary-text-color);
      border-radius: 20px;
    }
    .chip[aria-pressed="true"] {
      background: var(--primary-color);
      border-color: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    .chips input {
      flex: 1 1 130px;
      width: auto;
    }
    .choice {
      display: flex;
      justify-content: space-between;
      gap: 8px;
      width: 100%;
      margin-top: 6px;
      text-align: left;
    }
    .choice em {
      font-style: normal;
      color: var(--secondary-text-color);
    }
    .alert {
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
      border-radius: 10px;
      padding: 8px 10px 10px;
      margin-top: 10px;
    }
    .head {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 8px;
    }
    .head strong {
      flex: 1;
      min-width: 0;
      font-weight: 500;
      font-size: 14px;
    }
    .dot {
      flex: 0 0 14px;
      height: 14px;
      border-radius: 50%;
      border: 1px solid rgba(127, 127, 127, 0.6);
    }
    h4 {
      margin: 16px 0 0;
    }
    .switch {
      margin-top: 16px;
      padding-top: 12px;
      border-top: 2px solid var(--divider-color, rgba(127, 127, 127, 0.3));
    }
    .switch h3 {
      margin: 0;
      font-size: 15px;
      font-weight: 500;
    }
    /* A long choice gets the line to itself rather than being cut off. */
    .night-look .grow:first-child {
      flex-basis: 100%;
    }
    .alert-look .grow {
      flex-basis: 150px;
    }
    @media (max-width: 500px) {
      .row.state {
        flex-wrap: wrap;
      }
      .row.state .title {
        flex-basis: 100%;
      }
    }
    .hint {
      margin: 6px 0 0;
      font-size: 13px;
      color: var(--secondary-text-color);
    }
  `;
}
