// The user's icons drawn over a device picture. It fills the box the picture is
// centred in, so icons stay upright while the picture turns, and it never takes
// clicks away from the buttons underneath.
import { LitElement, html, css, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type { Blueprint } from "./types";
import { assetUrl } from "./helpers";
import { buttonBox, spread } from "./geometry";

@customElement("switch-manager-button-icons")
export class SwitchManagerButtonIcons extends LitElement {
  @property({ attribute: false }) blueprint!: Blueprint;
  @property({ attribute: false }) icons: (string | null | undefined)[] = [];
  @property({ type: Number }) rotate = 0;
  // List thumbnails: smaller badges that fill more of each button.
  @property({ type: Boolean, reflect: true }) compact = false;
  @state() private _size?: [number, number];
  @state() private _box?: [number, number];
  private _loaded = "";
  private _observer = new ResizeObserver(() => this._measure());

  connectedCallback() {
    super.connectedCallback();
    if (this.parentElement) this._observer.observe(this.parentElement);
  }

  disconnectedCallback() {
    this._observer.disconnect();
    super.disconnectedCallback();
  }

  // The picture next to us: the space it takes, before any rotation.
  private _measure() {
    const picture = this.parentElement?.querySelector<HTMLElement | SVGElement>("img, svg");
    if (!picture) return;
    const box: [number, number] = [picture.clientWidth, picture.clientHeight];
    if (box[0] !== this._box?.[0] || box[1] !== this._box?.[1]) this._box = box;
  }

  protected updated() {
    // After layout: a turn changes the picture's box without resizing ours.
    requestAnimationFrame(() => this._measure());
    const id = this.blueprint?.id;
    if (!this.blueprint?.has_image || id === this._loaded) return;
    this._loaded = id;
    this._size = undefined;
    const img = new Image();
    img.onload = () => {
      if (id !== this._loaded) return;
      this._size = [img.width, img.height];
      requestAnimationFrame(() => this._measure());
    };
    img.src = assetUrl(`${id}.png`);
  }

  render() {
    if (!this._size || !this._box || !this.icons.some(Boolean)) return nothing;
    const [width, height] = this._size;
    const scale = Math.min(this._box[0] / width, this._box[1] / height);
    const single = this.blueprint.buttons.length === 1;
    const boxes = this.blueprint.buttons.map((button, i) => {
      if (!this.icons[i]) return undefined;
      // One-button blueprints have no coordinates: use the middle.
      return single
        ? { x: width * 0.3, y: height * 0.3, width: width * 0.4, height: height * 0.4 }
        : buttonBox(button);
    });
    const fit = (b: { width: number; height: number }, part: number) =>
      Math.min(b.width, b.height) * scale * part;
    // Thumbnails: one size that fits the smallest button, so every badge can
    // stay on its own button.
    const shared = this.compact
      ? Math.min(...boxes.map((b) => (b ? fit(b, 0.8) : 44)))
      : 0;
    const sizes = boxes.map((b) =>
      b
        ? Math.round(
            this.compact
              ? Math.min(22, Math.max(10, shared))
              : Math.min(44, Math.max(14, fit(b, 0.6)))
          )
        : 0
    );
    // Turn each centre with the picture; the icon itself stays upright.
    const angle = (this.rotate * Math.PI) / 2;
    const points = boxes.map((b): [number, number] | undefined => {
      if (!b) return undefined;
      const x = (b.x + b.width / 2 - width / 2) * scale;
      const y = (b.y + b.height / 2 - height / 2) * scale;
      return [
        x * Math.cos(angle) - y * Math.sin(angle),
        x * Math.sin(angle) + y * Math.cos(angle),
      ];
    });
    return spread(points, Math.max(...sizes) + (this.compact ? 2 : 8)).map((point, i) =>
      point
        ? html`<span
            class="badge"
            data-button=${i}
            style="left: calc(50% + ${point[0]}px); top: calc(50% + ${point[1]}px); --mdc-icon-size: ${sizes[i]}px"
          >
            <ha-icon .icon=${this.icons[i]}></ha-icon>
          </span>`
        : nothing
    );
  }

  static styles = css`
    :host {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }
    /* Light disc, dark glyph, dark rim: readable on white and black devices. */
    .badge {
      position: absolute;
      transform: translate(-50%, -50%);
      display: flex;
      padding: 3px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.94);
      color: #1c1c1c;
      box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.45), 0 1px 4px rgba(0, 0, 0, 0.5);
    }
    :host([compact]) .badge {
      padding: 1px;
    }
    ha-icon {
      display: flex;
    }
  `;
}
