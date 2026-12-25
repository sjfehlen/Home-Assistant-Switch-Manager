import { LitElement, html, css } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import type { HomeAssistant, BlueprintButtonAction, SwitchConfigButtonAction } from "./types";

// Custom tab strip — replaces HA's legacy paper-tabs/paper-tab, which current HA
// no longer auto-loads. Plain buttons + CSS, so it never drifts with HA.
@customElement("switch-manager-button-actions")
export class SwitchManagerButtonActions extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;
  @property({ attribute: false }) blueprint_actions?: BlueprintButtonAction[];
  @property({ attribute: false }) config_actions?: SwitchConfigButtonAction[];
  @property({ type: Number, reflect: true }) index = 0;
  // Not cached: the strip is created only once there are tabs to show.
  @query(".tabs") tabs?: HTMLElement;
  // There are tabs out of sight on that side.
  @state() private _left = false;
  @state() private _right = false;
  private _observed?: HTMLElement;
  // Also fires when the strip is shown again after being hidden.
  private _observer = new ResizeObserver(() => {
    this._reveal();
    this._overflow();
  });

  disconnectedCallback() {
    this._observer.disconnect();
    this._observed = undefined;
    super.disconnectedCallback();
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) this.requestUpdate();
  }

  protected updated(changed: Map<string, unknown>) {
    const tabs = this.tabs ?? undefined;
    if (tabs !== this._observed) {
      this._observer.disconnect();
      this._observed = tabs;
      if (tabs) this._observer.observe(tabs);
    }
    if (changed.has("index") || changed.has("blueprint_actions")) this._reveal();
    this._overflow();
  }

  // Scrolls the strip only, never the page.
  private _reveal() {
    const tabs = this.tabs;
    const tab = tabs?.querySelector<HTMLElement>(".selected");
    if (!tabs || !tab || !tabs.clientWidth) return;
    const view = tabs.getBoundingClientRect();
    const box = tab.getBoundingClientRect();
    // Room for the arrows at the edges.
    const edge = 40;
    if (box.left < view.left + edge) tabs.scrollLeft -= view.left + edge - box.left;
    else if (box.right > view.right - edge) tabs.scrollLeft += box.right - view.right + edge;
  }

  private _overflow() {
    const tabs = this.tabs;
    if (!tabs) return;
    this._left = tabs.scrollLeft > 1;
    this._right = tabs.scrollLeft + tabs.clientWidth < tabs.scrollWidth - 1;
  }

  private _page(direction: number) {
    this.tabs?.scrollBy({ left: direction * this.tabs.clientWidth * 0.6, behavior: "smooth" });
  }

  render() {
    if (!this.blueprint_actions || this.blueprint_actions.length <= 1) {
      return html``;
    }

    return html`
      <div class="strip">
      ${this._left
        ? html`<button class="more left" aria-label="Show earlier actions" @click=${() => this._page(-1)}>‹</button>`
        : ""}
      ${this._right
        ? html`<button class="more right" aria-label="Show more actions" @click=${() => this._page(1)}>›</button>`
        : ""}
      <div class="tabs" role="tablist" @scroll=${this._overflow}>
        ${this.blueprint_actions.map((action, idx) => {
          const seqLen = this.config_actions?.[idx]?.sequence?.length || 0;
          return html`
            <button
              class="tab ${idx === this.index ? "selected" : ""}"
              role="tab"
              index="${idx}"
              @click=${() => this._select(idx)}
            >
              <span class="title">${action.title}</span>
              ${seqLen ? html`<span class="chip">${seqLen}</span>` : ""}
              ${action.title === "init"
                ? html`<ha-svg-icon
                    class="init-icon"
                    .path=${"M7,8L2.5,12L7,16V8M17,8V16L21.5,12L17,8M12,10A2,2 0 0,0 10,12A2,2 0 0,0 12,14A2,2 0 0,0 14,12A2,2 0 0,0 12,10Z"}
                  ></ha-svg-icon>`
                : ""}
            </button>
          `;
        })}
      </div>
      </div>
    `;
  }

  flash(index: number) {
    const tab = this.tabs?.querySelector(`[index="${index}"]`) as HTMLElement;
    if (tab) {
      tab.removeAttribute("feedback");
      tab.setAttribute("feedback", "");
      setTimeout(() => tab.removeAttribute("feedback"), 1000);
    }
  }

  private _select(idx: number) {
    this.dispatchEvent(new CustomEvent("changed", { detail: { index: idx } }));
  }

  static styles = css`
    @keyframes feedback {
      to {
        border-color: #00e903;
        color: #00e903;
      }
    }
    :host {
      display: block;
    }
    .strip {
      position: relative;
      border-top: 1px solid var(--divider-color);
    }
    .tabs {
      display: flex;
      overflow-x: auto;
      overscroll-behavior-x: contain;
      scrollbar-width: none;
      padding: 0 8px;
    }
    .tabs::-webkit-scrollbar {
      display: none;
    }
    /* Centred when they fit, and still reachable from the start when not. */
    .tab:first-child {
      margin-left: auto;
    }
    .tab:last-child {
      margin-right: auto;
    }
    .more {
      position: absolute;
      top: 0;
      bottom: 0;
      z-index: 1;
      width: 40px;
      border: none;
      padding: 0;
      font-size: 26px;
      color: var(--primary-text-color);
      cursor: pointer;
    }
    .more.left {
      left: 0;
      text-align: left;
      padding-left: 8px;
      background: linear-gradient(to right, var(--card-background-color) 55%, transparent);
    }
    .more.right {
      right: 0;
      text-align: right;
      padding-right: 8px;
      background: linear-gradient(to left, var(--card-background-color) 55%, transparent);
    }
    .tab {
      flex: 0 0 auto;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 48px;
      padding: 8px 20px;
      background: none;
      border: none;
      border-bottom: 3px solid transparent;
      color: var(--secondary-text-color);
      font: inherit;
      font-weight: 500;
      cursor: pointer;
      white-space: nowrap;
    }
    .title::first-letter {
      text-transform: uppercase;
    }
    .title {
      display: inline-block;
    }
    .tab.selected {
      border-bottom-color: var(--primary-color);
      color: var(--primary-color);
    }
    .tab[feedback] {
      animation: 0.4s feedback;
      animation-iteration-count: 2;
      animation-direction: alternate;
    }
    .chip {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 20px;
      height: 20px;
      padding: 0 6px;
      box-sizing: border-box;
      border-radius: 10px;
      font-size: 12px;
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    .init-icon {
      --mdc-icon-size: 18px;
      width: 18px;
      height: 18px;
    }
    @media (max-width: 700px) {
      .tab {
        padding: 8px 14px;
      }
    }
  `;
}
