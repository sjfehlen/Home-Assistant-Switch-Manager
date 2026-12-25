// A device picture with its buttons numbered, so "Button 2" in the change
// device list means something.
import { LitElement, html, css, svg } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type { Blueprint, BlueprintButton } from "./types";
import { assetUrl } from "./helpers";

function centre(b: BlueprintButton): [number, number] | undefined {
  if (b.x > -1 && b.y > -1 && b.width > 0) {
    // Rectangles are anchored top left, circles at their centre.
    return b.height > 0 ? [b.x + b.width / 2, b.y + b.height / 2] : [b.x, b.y];
  }
  return undefined;
}

@customElement("switch-manager-button-map")
export class SwitchManagerButtonMap extends LitElement {
  @property({ attribute: false }) blueprint!: Blueprint;
  @state() private _size?: [number, number];
  private _loaded = "";

  protected updated() {
    const id = this.blueprint?.id;
    if (!this.blueprint?.has_image || id === this._loaded) return;
    this._loaded = id;
    this._size = undefined;
    const img = new Image();
    img.onload = () => {
      if (id === this._loaded) this._size = [img.width, img.height];
    };
    img.src = assetUrl(`${id}.png`);
  }

  render() {
    if (!this._size) return html``;
    const [width, height] = this._size;
    const radius = Math.max(width, height) * 0.065;
    const numbered = this.blueprint.buttons.length > 1;
    // Buttons drawn as free paths are measured once they are on screen.
    return html`<svg viewBox="0 0 ${width} ${height}">
      <image href=${assetUrl(`${this.blueprint.id}.png`)} width=${width} height=${height}></image>
      ${numbered
        ? this._markers(radius, width).map(
            ([i, x, y]) => svg`<circle cx=${x} cy=${y} r=${radius}></circle>
              <text x=${x} y=${y} font-size=${radius * 1.3}>${i + 1}</text>`
          )
        : ""}
    </svg>`;
  }

  // Buttons can share a spot (a wheel you also press): set those side by side.
  private _markers(radius: number, width: number): [number, number, number][] {
    const placed: [number, number, number][] = [];
    const clashes = (x: number, y: number) =>
      placed.some(([, px, py]) => Math.hypot(px - x, py - y) < radius * 1.9);
    this.blueprint.buttons.forEach((button, i) => {
      const at = centre(button) || this._pathCentre(button.d);
      if (!at) return;
      let [x, y] = at;
      for (let step = 1; clashes(x, y) && step < 12; step++) {
        const side = step % 2 ? 1 : -1;
        x = at[0] + side * Math.ceil(step / 2) * radius * 2;
        x = Math.min(Math.max(x, radius), width - radius);
        if (step > 5) y = at[1] + radius * 2;
      }
      placed.push([i, x, y]);
    });
    return placed;
  }

  private _pathCentre(d?: string): [number, number] | undefined {
    if (!d) return undefined;
    const ns = "http://www.w3.org/2000/svg";
    const probe = document.createElementNS(ns, "svg");
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", d);
    probe.appendChild(path);
    probe.style.cssText = "position:absolute;width:0;height:0";
    document.body.appendChild(probe);
    const box = path.getBBox();
    probe.remove();
    return [box.x + box.width / 2, box.y + box.height / 2];
  }

  static styles = css`
    :host {
      display: block;
      height: 150px;
    }
    svg {
      width: 100%;
      height: 100%;
      filter: drop-shadow(0 0 3px rgba(0, 0, 0, 0.3));
    }
    circle {
      fill: var(--primary-color);
    }
    text {
      fill: var(--text-primary-color, #fff);
      text-anchor: middle;
      dominant-baseline: central;
      font-weight: 700;
    }
  `;
}
