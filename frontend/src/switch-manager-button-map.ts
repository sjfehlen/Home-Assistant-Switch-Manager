// A device picture with its buttons numbered, so "Button 2" in the change
// device list means something.
import { LitElement, html, css, svg } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type { Blueprint } from "./types";
import { assetUrl } from "./helpers";
import { buttonBox, spread } from "./geometry";
import "./switch-manager-button-icons";

@customElement("switch-manager-button-map")
export class SwitchManagerButtonMap extends LitElement {
  @property({ attribute: false }) blueprint!: Blueprint;
  @property({ attribute: false }) icons: (string | null | undefined)[] = [];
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
    const centres = spread(
      this.blueprint.buttons.map((button): [number, number] | undefined => {
        const box = buttonBox(button);
        return box && [box.x + box.width / 2, box.y + box.height / 2];
      }),
      radius * 2
    );
    return html`<svg viewBox="0 0 ${width} ${height}">
        <image href=${assetUrl(`${this.blueprint.id}.png`)} width=${width} height=${height}></image>
        ${numbered
          ? centres.map((at, i) => {
              if (!at) return "";
              // Make room for the icon drawn on the button itself.
              const shift = this.icons[i] ? radius * 1.5 : 0;
              const [x, y] = [at[0] - shift, at[1] - shift];
              return svg`<circle cx=${x} cy=${y} r=${radius}></circle>
                <text x=${x} y=${y} font-size=${radius * 1.3}>${i + 1}</text>`;
            })
          : ""}
      </svg>
      <switch-manager-button-icons
        .blueprint=${this.blueprint}
        .icons=${this.icons}
      ></switch-manager-button-icons>`;
  }

  static styles = css`
    :host {
      display: block;
      position: relative;
      height: 150px;
    }
    svg {
      overflow: visible;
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
