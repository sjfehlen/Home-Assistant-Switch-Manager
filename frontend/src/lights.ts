// The indicator lights and LED bars a blueprint describes: their types, and how
// what the real ones are showing is drawn over a device picture.
import { css, svg, nothing } from "lit";
import { styleMap } from "lit/directives/style-map.js";
import { keyed } from "lit/directives/keyed.js";
import type { Blueprint, HomeAssistant } from "./types";
import { wsType } from "./helpers";
import { hasSource, stateList, type Source } from "./targets";

export interface BarParams {
  color: number;
  brightness: number;
}

export interface BlueprintLed {
  // A light that belongs to one button
  button?: number;
  // A bar, placed in picture pixels
  name?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  when_on?: BarParams;
  when_off?: BarParams;
  effect?: number;
}

// One small light that only blinks when a button is pressed
export interface BlueprintFlash {
  x: number;
  y: number;
  r: number;
  buttons: { button: number; color: number }[];
}

export interface BlueprintLights {
  colors: string[];
  levels: number[];
  leds?: BlueprintLed[];
  flash?: BlueprintFlash;
}

// Chosen settings; anything left out is never written
export interface FlashSettings {
  colors?: Record<string, string>;
  brightness?: number;
}

// What the device last reported
export interface FlashState {
  asleep: boolean;
  colors: Record<string, string>;
  brightness: number | null;
}

// What was saved for a press light that the device does not report yet: a
// battery device only takes it when it next wakes.
export function flashWaiting(saved?: FlashSettings, reported?: FlashState) {
  const colors = reported
    ? Object.entries(saved?.colors ?? {}).filter(([b, c]) => reported.colors[b] !== c)
    : [];
  const brightness =
    reported && saved?.brightness !== undefined && saved.brightness !== reported.brightness
      ? saved.brightness
      : undefined;
  return { colors, brightness, any: colors.length > 0 || brightness !== undefined };
}

// The same screen colors the backend mirrors with.
export const SCREEN: Record<string, string> = {
  white: "#fff4cc", red: "#ff0000", orange: "#ff8000", yellow: "#ffd500",
  green: "#00d000", cyan: "#00d0ff", blue: "#0048ff", purple: "#8000ff",
  magenta: "#ff00cc", pink: "#ff5c99",
};

export interface Look {
  off?: boolean;
  color?: string | number;
  brightness?: number;
}

// A further state of a button light with its own look
export interface Row extends Look {
  state: string | string[];
}

export interface Alert extends Source {
  state?: string | string[];
  color?: string | number;
  brightness?: number;
  effect?: number;
}

export interface LedSettings extends Source {
  active?: string | string[];
  rows?: Row[];
  on?: Look;
  off?: Look;
  unavailable?: Look;
  alerts?: Alert[];
}

export interface SwitchLights {
  flash?: FlashSettings;
  night?: (Look & { entity?: string | null }) | null;
  leds?: Record<string, LedSettings>;
}

export interface LightState {
  led: number;
  lit: boolean;
  color: string | null;
  brightness: number;
  effect: string | null;
}

export interface LightsMessage {
  config_id: string;
  available: boolean;
  leds: LightState[];
  flash?: FlashState;
}

export function subscribeLights(
  hass: HomeAssistant,
  callback: (message: LightsMessage) => void,
  configId?: string
): Promise<() => void> {
  return hass.connection.subscribeMessage(callback, {
    type: wsType("lights/subscribe"),
    ...(configId ? { config_id: configId } : {}),
  });
}

/** Settings with the unfinished rows left out. */
export function finishedLights(lights: SwitchLights): SwitchLights {
  const leds: Record<string, LedSettings> = {};
  for (const [key, led] of Object.entries(lights.leds ?? {})) {
    const copy = withoutDevices(led);
    if (copy.active && !stateList(copy.active).length) delete copy.active;
    if (copy.rows) copy.rows = copy.rows.filter((r) => stateList(r.state).length);
    if (copy.alerts) {
      copy.alerts = copy.alerts
        .map(withoutDevices)
        .filter((a) => hasSource(a) && (a.state === undefined || stateList(a.state).length));
    }
    // A button light with nothing left to follow is not controlled.
    if (led.alerts || led.on || led.off || hasSource(copy)) leds[key] = copy;
  }
  return lights.leds ? { ...lights, leds } : { ...lights };
}

/**
 * The press light of a device: where it is (dark: it is normally off), and one
 * blink when `color` is given.
 */
export function flashShapes(
  flash: BlueprintFlash,
  blink?: { color: string; brightness: number; count: number }
) {
  return svg`
    <circle class="led-spot" cx=${flash.x} cy=${flash.y} r=${flash.r}></circle>
    ${
      blink
        ? keyed(
            blink.count,
            svg`<circle class="led-blink" cx=${flash.x} cy=${flash.y} r=${flash.r * 1.5}
              style=${styleMap({
                fill: blink.color,
                "--glow": blink.color,
                "--peak": String(opacity(blink.brightness)),
              })}></circle>`
          )
        : nothing
    }`;
}

const WHITE = "#fff4cc";

// Nearly solid, so the color reads as itself on light and dark devices alike.
// Dimmer lights let more of the picture through; the hue never changes.
const opacity = (brightness: number) => 0.55 + 0.45 * Math.min(1, brightness / 100);

// A device still waiting for one of its entities to be chosen is not saved.
function withoutDevices<T extends Source>(source: T): T {
  if (!source.target?.device_id) return { ...source };
  const target = { ...source.target };
  delete target.device_id;
  const copy = { ...source, target };
  if (!hasSource(copy)) delete (copy as Source).target;
  return copy;
}

function animation(effect: string | null): string {
  if (!effect || effect === "solid") return "";
  if (/chase|rise|fall/.test(effect)) return "chase";
  if (/blink|siren/.test(effect)) {
    return effect.startsWith("slow") ? "blink slow" : "blink";
  }
  return "pulse";
}

/**
 * SVG for the lights of a device, in picture pixels. `height` is the picture's:
 * a thin bar is widened in a thumbnail so that it can still be seen.
 */
export function lightShapes(
  blueprint: Blueprint,
  states: LightState[],
  thumbnail?: { height: number }
) {
  const leds = blueprint.lights?.leds ?? [];
  return states.map((state) => {
    const led = leds[state.led];
    if (!led) return nothing;
    const bar = led.button === undefined;
    // An unlit bar still has to cover the lit one in the device picture.
    if (!state.lit && !bar) return nothing;
    const color = state.color ?? WHITE;
    const white = color === WHITE;
    const style = {
      fill: color,
      stroke: white ? "#d99a00" : color,
      "--glow": white ? "#ffc83d" : color,
      opacity: String(opacity(state.brightness)),
    };
    const moving = state.lit ? animation(state.effect) : "";

    if (bar) {
      let x = led.x!;
      let width = led.width!;
      if (thumbnail) {
        const wide = Math.max(width, thumbnail.height / 14);
        x -= (wide - width) / 2;
        width = wide;
      }
      const piece = led.height! / 4;
      return svg`
        <g class="light bar" data-led=${state.led}>
          <rect class="base" x=${x} y=${led.y} width=${width} height=${led.height} rx="3"></rect>
          ${
            state.lit
              ? svg`<rect
                  class="glow ${moving}"
                  x=${x} y=${led.y} width=${width}
                  height=${moving === "chase" ? piece : led.height}
                  rx="3"
                  style=${styleMap({
                    ...style,
                    "--travel": `${led.height! - piece}px`,
                    "animation-direction": /rise/.test(state.effect ?? "") ? "reverse" : "normal",
                  })}
                ></rect>`
              : nothing
          }
        </g>`;
    }

    const button = blueprint.buttons[led.button!];
    if (!button) return nothing;
    const shape =
      button.x > -1 && button.y > -1 && button.width > 0
        ? button.height > 0
          ? svg`<rect class="glow ${moving}" x=${button.x} y=${button.y} width=${button.width}
              height=${button.height} rx="6" style=${styleMap(style)}></rect>`
          : svg`<circle class="glow ${moving}" cx=${button.x} cy=${button.y} r=${button.width}
              style=${styleMap(style)}></circle>`
        : button.d
        ? svg`<path class="glow ${moving}" d=${button.d} style=${styleMap(style)}></path>`
        : nothing;
    return svg`<g class="light" data-led=${state.led}>${shape}</g>`;
  });
}

export const lightStyles = css`
  .light {
    pointer-events: none;
  }
  .light .base {
    fill: #33363a;
  }
  .light .glow {
    stroke-width: 2;
    filter: drop-shadow(0 0 6px var(--glow));
  }
  .light .pulse {
    animation: light-pulse 2s ease-in-out infinite;
  }
  .light .blink {
    animation: light-blink 0.6s steps(1) infinite;
  }
  .light .blink.slow {
    animation-duration: 1.6s;
  }
  .light .chase {
    animation: light-chase 1.4s linear infinite;
  }
  /* Where the press light is: a dark lens, not a lit one. */
  .led-spot {
    fill: #2b2e33;
    stroke: #8a8a8a;
    stroke-width: 2;
    pointer-events: none;
  }
  .led-blink {
    pointer-events: none;
    filter: drop-shadow(0 0 6px var(--glow));
    animation: led-blink 1.2s ease-out forwards;
  }
  @keyframes led-blink {
    0%,
    55% {
      opacity: var(--peak);
    }
    100% {
      opacity: 0;
    }
  }
  @keyframes light-pulse {
    50% {
      opacity: 0.15;
    }
  }
  @keyframes light-blink {
    50% {
      opacity: 0.08;
    }
  }
  @keyframes light-chase {
    to {
      transform: translateY(var(--travel));
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .light .glow {
      animation: none !important;
    }
  }
`;
