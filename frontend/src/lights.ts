// The indicator lights and LED bars a blueprint describes: their types, and how
// what the real ones are showing is drawn over a device picture.
import { css, svg, nothing } from "lit";
import { styleMap } from "lit/directives/style-map.js";
import type { Blueprint, HomeAssistant } from "./types";
import { wsType } from "./helpers";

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

export interface BlueprintLights {
  colors: string[];
  levels: number[];
  leds: BlueprintLed[];
}

export interface Look {
  off?: boolean;
  color?: string | number;
  brightness?: number;
}

export interface Alert {
  entity: string;
  state?: string;
  color?: string | number;
  brightness?: number;
  effect?: number;
}

export interface LedSettings {
  entity?: string | null;
  on?: Look;
  off?: Look;
  unavailable?: Look;
  alerts?: Alert[];
}

export interface SwitchLights {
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
    const copy = { ...led };
    if (copy.alerts) copy.alerts = copy.alerts.filter((a) => a.entity);
    leds[key] = copy;
  }
  return { ...lights, leds };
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
    const color = state.color ?? "#fff0c2";
    const white = color === "#fff0c2";
    const style = {
      fill: color,
      stroke: white ? "#d99a00" : color,
      "--glow": white ? "#ffc83d" : color,
      opacity: String(0.35 + 0.4 * Math.min(1, state.brightness / 100)),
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
                    opacity: String(0.55 + 0.45 * Math.min(1, state.brightness / 100)),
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
