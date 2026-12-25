import { LitElement, html, css } from "lit";
import { customElement, state } from "lit/decorators.js";
import type { HomeAssistant, Blueprint, BlueprintsResponse } from "../types";
import { wsType, navigateTo, navigate, assetUrl, notifyDialogClosed, trackDialog, dialogHistorySettled } from "../helpers";
import "../switch-manager-dialog";
import { thumbStyles } from "../styles";

@customElement("switch-manager-dialog-blueprint-selector")
export class SwitchManagerDialogBlueprintSelector extends LitElement {
  @state() private _params?: any;
  @state() private _blueprints: Blueprint[] = [];
  @state() private _filter = "";
  @state() private _protocol = "";
  @state() private _loading = false;
  @state() private _error = "";
  private hass!: HomeAssistant;

  public showDialog(params: any) {
    trackDialog(this);
    this._params = params;
    this.hass = (this.parentElement as any)?.hass || (document.querySelector("home-assistant") as any)?.hass;
    this._loadBlueprints();
  }

  public closeDialog() {
    if (!this._params) return;
    this._params = undefined;
    this._blueprints = [];
    this._filter = "";
    this._protocol = "";
    notifyDialogClosed(this);
  }

  private _protoKey(bp: Blueprint): string {
    // Event-entity blueprints share one generic event_type, so the integration
    // they belong to (Matter, Hue, ...) comes from the service field instead.
    if (bp.event_type === "event_entity") {
      return (bp.service || "").toLowerCase();
    }
    return (bp.event_type || "").split(/[._]/)[0];
  }

  private async _loadBlueprints() {
    this._loading = true;
    this._error = "";
    try {
      const res = await this.hass.callWS<BlueprintsResponse>({
        type: wsType("blueprints"),
      });
      this._blueprints = Object.values(res.blueprints);
    } catch (err: any) {
      this._error = err?.message || "Could not load blueprints";
    }
    this._loading = false;
  }

  render() {
    if (!this._params) return html``;

    const counts = new Map<string, number>();
    for (const bp of this._blueprints) {
      const k = this._protoKey(bp);
      if (k) counts.set(k, (counts.get(k) || 0) + 1);
    }
    const options = [...counts.entries()].sort((a, b) => b[1] - a[1]);

    const filtered = this._blueprints.filter((bp) => {
      const matchText =
        !this._filter ||
        bp.name.toLowerCase().includes(this._filter.toLowerCase()) ||
        bp.service.toLowerCase().includes(this._filter.toLowerCase());
      const matchProto =
        !this._protocol || this._protoKey(bp) === this._protocol;
      return matchText && matchProto;
    });

    return html`
      <switch-manager-dialog wide @closed=${this.closeDialog} heading=${this._params.onSelect ? "Select new device" : "Select Blueprint"}>
        <div class="filters">
          <input
            class="search"
            type="text"
            placeholder="Search"
            .value=${this._filter}
            @input=${(e: Event) =>
              (this._filter = (e.target as HTMLInputElement).value)}
          />
          <select
            class="protocol"
            .value=${this._protocol}
            @change=${(e: Event) =>
              (this._protocol = (e.target as HTMLSelectElement).value)}
          >
            <option value="">All (${this._blueprints.length})</option>
            ${options.map(
              ([key, count]) =>
                html`<option value=${key}>${key} (${count})</option>`
            )}
          </select>
        </div>
        ${this._loading
          ? html`<p class="state">Loading…</p>`
          : this._error
          ? html`<p class="state">${this._error}</p>`
          : filtered.length === 0
          ? html`<p class="state">No matching blueprints</p>`
          : ""}
        <div class="blueprints">
          ${filtered.map(
            (bp) => html`
              <ha-card
                outlined
                class="blueprint-item"
                @click=${() => this._selectBlueprint(bp)}
              >
                <div class="card-content">
                  <div class="image thumb">
                    ${bp.has_image
                      ? html`<img alt="" loading="lazy" src="${assetUrl(bp.id + ".png")}" />`
                      : html`<ha-svg-icon
                          .path=${"M13 5C15.21 5 17 6.79 17 9C17 10.5 16.2 11.77 15 12.46V11.24C15.61 10.69 16 9.89 16 9C16 7.34 14.66 6 13 6S10 7.34 10 9C10 9.89 10.39 10.69 11 11.24V12.46C9.8 11.77 9 10.5 9 9C9 6.79 10.79 5 13 5M20 20.5C19.97 21.32 19.32 21.97 18.5 22H13C12.62 22 12.26 21.85 12 21.57L8 17.37L8.74 16.6C8.93 16.39 9.2 16.28 9.5 16.28H9.7L12 18V9C12 8.45 12.45 8 13 8S14 8.45 14 9V13.47L15.21 13.6L19.15 15.79C19.68 16.03 20 16.56 20 17.14V20.5M20 2H4C2.9 2 2 2.9 2 4V12C2 13.11 2.9 14 4 14H8V12L4 12L4 4H20L20 12H18V14H20V13.96L20.04 14C21.13 14 22 13.09 22 12V4C22 2.9 21.11 2 20 2Z"}
                        ></ha-svg-icon>`}
                  </div>
                  <div class="info">
                    <div class="name">${bp.name}</div>
                    <div class="service">${bp.service}</div>
                  </div>
                </div>
              </ha-card>
            `
          )}
        </div>
        <button slot="actions" @click=${this.closeDialog}>Cancel</button>
      </switch-manager-dialog>
    `;
  }

  private async _selectBlueprint(bp: Blueprint) {
    // Close first and let HA remove the dialog's history entry, so "back" from
    // the new switch lands straight on the list.
    const onSelect = this._params?.onSelect;
    this.closeDialog();
    await dialogHistorySettled();
    if (onSelect) onSelect(bp);
    else navigate(navigateTo(`new/${bp.id}`));
  }

  static styles = [
    thumbStyles,
    css`
      .filters {
        position: sticky;
        top: -8px;
        z-index: 1;
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: -8px;
        padding: 8px 0;
        background: var(--card-background-color, #1c1c1c);
      }
      .search,
      .protocol {
        flex: 1 1 200px;
        min-width: 0;
        min-height: 44px;
        box-sizing: border-box;
        padding: 8px 12px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
        border-radius: 8px;
        background: var(--card-background-color, transparent);
        color: var(--primary-text-color);
        font: inherit;
      }
      .state {
        color: var(--secondary-text-color);
        text-align: center;
      }
      .blueprints {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
        gap: 8px;
      }
      .blueprint-item {
        cursor: pointer;
      }
      .blueprint-item:hover {
        background: var(--secondary-background-color);
      }
      .card-content {
        padding: 8px;
        text-align: center;
      }
      .image.thumb {
        width: 100%;
        height: 104px;
        padding: 8px;
      }
      .image.thumb ha-svg-icon {
        --mdc-icon-size: 56px;
        width: 56px;
        height: 56px;
      }
      .name {
        margin-top: 8px;
        font-size: 14px;
        font-weight: 500;
        overflow-wrap: anywhere;
      }
      .service {
        font-size: 12px;
        color: var(--secondary-text-color);
      }
    `,
  ];
}
