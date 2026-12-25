import { LitElement, html, css, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type {
  HomeAssistant,
  Panel,
  Route,
  SwitchConfig,
  SwitchListItem,
  ConfigsResponse,
} from "./types";
import {
  wsType,
  navigateTo,
  navigate,
  showToast,
  showDialog,
  assetUrl,
} from "./helpers";

import "./dialogs/blueprint-selector";
import "./switch-manager-menu";
import "./switch-manager-fab";

// MDI icon paths
const mdiPlus = "M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z";
const mdiStop =
  "M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4M9,9V15H15V9";
const mdiPlay =
  "M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M10,16.5L16,12L10,7.5V16.5Z";
const mdiDelete =
  "M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z";
const mdiGestureTapButton =
  "M13 5C15.21 5 17 6.79 17 9C17 10.5 16.2 11.77 15 12.46V11.24C15.61 10.69 16 9.89 16 9C16 7.34 14.66 6 13 6S10 7.34 10 9C10 9.89 10.39 10.69 11 11.24V12.46C9.8 11.77 9 10.5 9 9C9 6.79 10.79 5 13 5M20 20.5C19.97 21.32 19.32 21.97 18.5 22H13C12.62 22 12.26 21.85 12 21.57L8 17.37L8.74 16.6C8.93 16.39 9.2 16.28 9.5 16.28H9.7L12 18V9C12 8.45 12.45 8 13 8S14 8.45 14 9V13.47L15.21 13.6L19.15 15.79C19.68 16.03 20 16.56 20 17.14V20.5M20 2H4C2.9 2 2 2.9 2 4V12C2 13.11 2.9 14 4 14H8V12L4 12L4 4H20L20 12H18V14H20V13.96L20.04 14C21.13 14 22 13.09 22 12V4C22 2.9 21.11 2 20 2Z";
const mdiArrowUp = "M7,15L12,10L17,15H7Z";
const mdiArrowDown = "M7,10L12,15L17,10H7Z";
const mdiContentCopy =
  "M19,21H8V7H19M19,5H8A2,2 0 0,0 6,7V21A2,2 0 0,0 8,23H19A2,2 0 0,0 21,21V7A2,2 0 0,0 19,5M16,1H4A2,2 0 0,0 2,3V17H4V3H16V1Z";
const mdiMagnify =
  "M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z";

@customElement("switch-manager-index")
export class SwitchManagerIndex extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;
  @property({ type: Boolean }) narrow = false;
  @property({ attribute: false }) panel!: Panel;
  @property({ attribute: false }) route?: Route;

  @state() private _data: SwitchListItem[] = [];
  @state() private _loading = true;
  @state() private _error = "";
  @state() private _filter = "";
  @state() private _sortColumn = "name";
  @state() private _sortDirection: "asc" | "desc" = "asc";
  @state() private _groupByRoom = false;

  connectedCallback() {
    super.connectedCallback();
    try {
      const saved = JSON.parse(
        localStorage.getItem("switchManagerSort") || "{}"
      );
      if (saved.column) this._sortColumn = saved.column;
      if (saved.direction) this._sortDirection = saved.direction;
      this._groupByRoom = !!saved.groupByRoom;
    } catch {}
    this._populateSwitches();
  }

  // Room name for a switch; areas renamed in Home Assistant show up straight away.
  private _room(item: SwitchListItem): string {
    if (!item.area) return "";
    return this.hass.areas?.[item.area]?.name || item.area;
  }

  private get _filteredSortedData(): SwitchListItem[] {
    let items = this._data;

    if (this._filter) {
      const f = this._filter.toLowerCase();
      items = items.filter(
        (item) =>
          item.name.toLowerCase().includes(f) ||
          item.description.toLowerCase().includes(f) ||
          item.service.toLowerCase().includes(f) ||
          item.type.toLowerCase().includes(f) ||
          this._room(item).toLowerCase().includes(f)
      );
    }

    const col = this._sortColumn;
    const dir = this._sortDirection === "asc" ? 1 : -1;
    const value = (item: SwitchListItem) =>
      col === "area"
        ? this._room(item).toLowerCase()
        : String((item as any)[col] || "").toLowerCase();
    const sorted = [...items].sort((a, b) => {
      if (col === "enabled") {
        return ((a.enabled ? 1 : 0) - (b.enabled ? 1 : 0)) * dir;
      }
      return value(a).localeCompare(value(b)) * dir;
    });

    if (!this._groupByRoom) return sorted;

    // Rooms in alphabetical order with "No room" last; the chosen sort applies inside
    // each room (Array.sort is stable, so the order above is kept within a group).
    return sorted.sort((a, b) => {
      const ra = this._room(a);
      const rb = this._room(b);
      if (!ra && !rb) return 0;
      if (!ra) return 1;
      if (!rb) return -1;
      return ra.localeCompare(rb);
    });
  }

  private _saveSort() {
    localStorage.setItem(
      "switchManagerSort",
      JSON.stringify({
        column: this._sortColumn,
        direction: this._sortDirection,
        groupByRoom: this._groupByRoom,
      })
    );
  }

  private _toggleGroupByRoom() {
    this._groupByRoom = !this._groupByRoom;
    this._saveSort();
  }

  private _toggleSort(column: string) {
    if (this._sortColumn === column) {
      this._sortDirection = this._sortDirection === "asc" ? "desc" : "asc";
    } else {
      this._sortColumn = column;
      this._sortDirection = "asc";
    }
    this._saveSort();
  }

  private _sortIcon(column: string) {
    if (this._sortColumn !== column) return nothing;
    return html`<ha-svg-icon
      .path=${this._sortDirection === "asc" ? mdiArrowUp : mdiArrowDown}
    ></ha-svg-icon>`;
  }

  private _getOverflowItems(
    item: SwitchListItem
  ): { path: string; label: string; action: () => void; warning?: boolean }[] {
    return [
      {
        path: item.enabled ? mdiStop : mdiPlay,
        label: item.enabled ? "Disable" : "Enable",
        action: () => this._toggleEnabled(item.switch_id, item.enabled),
      },
      {
        path: mdiContentCopy,
        label: "Duplicate",
        action: () => this._duplicate(item.switch_id),
      },
      {
        path: mdiDelete,
        label: "Delete",
        action: () => this._deleteConfirm(item),
        warning: true,
      },
    ];
  }

  render() {
    const data = this._filteredSortedData;
    return html`
      <div class="toolbar">
        <ha-menu-button
          .hass=${this.hass}
          .narrow=${this.narrow}
        ></ha-menu-button>
        <div class="main-title">Switch Manager</div>
        <div class="version">v${this.panel.config.version}</div>
      </div>
      <div class="view ${this.narrow ? "narrow" : ""}">
          <div class="content">
            <div class="search-bar">
              <ha-svg-icon .path=${mdiMagnify}></ha-svg-icon>
              <input
                type="text"
                placeholder="Search"
                .value=${this._filter}
                @input=${(e: Event) => {
                  this._filter = (e.target as HTMLInputElement).value;
                }}
              />
              <button
                class="group-toggle ${this._groupByRoom ? "active" : ""}"
                @click=${() => this._toggleGroupByRoom()}
              >
                Group by room
              </button>
            </div>
            <div class="table">
              <div class="thead">
                <div class="tr">
                  <div class="th col-image"></div>
                  <div
                    class="th col-name sortable"
                    @click=${() => this._toggleSort("name")}
                  >
                    Name ${this._sortIcon("name")}
                  </div>
                  ${!this.narrow
                    ? html`
                        <div
                          class="th col-room sortable"
                          @click=${() => this._toggleSort("area")}
                        >
                          Room ${this._sortIcon("area")}
                        </div>
                        <div
                          class="th col-service sortable"
                          @click=${() => this._toggleSort("service")}
                        >
                          Service ${this._sortIcon("service")}
                        </div>
                        <div
                          class="th col-type sortable"
                          @click=${() => this._toggleSort("type")}
                        >
                          Type ${this._sortIcon("type")}
                        </div>
                      `
                    : nothing}
                  <div class="th col-actions"></div>
                </div>
              </div>
              <div class="tbody">
                ${data.length === 0
                  ? html`<div class="empty">
                      ${this._error
                        ? this._error
                        : this._loading
                        ? "Loading…"
                        : this._data.length === 0
                        ? "No Switches configured"
                        : "No matches found"}
                    </div>`
                  : data.map(
                      (item, i) => html`
                        ${this._groupHeader(data, i)}
                        <div
                          class="tr row-item"
                          @click=${() => this._editSwitch(item.switch_id)}
                        >
                          <div class="td col-image">
                            ${item.switch.valid_blueprint &&
                            item.switch.blueprint.has_image
                              ? html`<img
                                  src="${assetUrl(
                                    item.blueprint_id + ".png"
                                  )}"
                                />`
                              : html`<ha-svg-icon
                                  .path=${mdiGestureTapButton}
                                ></ha-svg-icon>`}
                          </div>
                          <div class="td col-name">
                            <span class="name-text">
                              ${item.error
                                ? html`<span class="error"
                                    >${item.name} (${item.error})</span
                                  >`
                                : item.name}
                            </span>
                            ${item.description
                              ? html`<span class="description-text"
                                  >${item.description}</span
                                >`
                              : nothing}
                            ${!item.enabled
                              ? html`<span class="disabled-badge"
                                  >Disabled</span
                                >`
                              : nothing}
                          </div>
                          ${!this.narrow
                            ? html`
                                <div class="td col-room">
                                  ${this._room(item)}
                                </div>
                                <div class="td col-service">
                                  ${item.service}
                                </div>
                                <div class="td col-type">${item.type}</div>
                              `
                            : nothing}
                          <div class="td col-actions" @click=${(e: Event) => e.stopPropagation()}>
                            <switch-manager-menu align="left">
                              ${this._getOverflowItems(item).map(
                                (mi) => html`
                                  <div
                                    class="menu-item ${mi.warning ? "warning" : ""}"
                                    @click=${mi.action}
                                  >
                                    <ha-svg-icon .path=${mi.path}></ha-svg-icon>
                                    ${mi.label}
                                  </div>
                                `
                              )}
                            </switch-manager-menu>
                          </div>
                        </div>
                      `
                    )}
              </div>
            </div>
            <div class="fab-container">
              <switch-manager-fab
                label="Add Switch"
                .path=${mdiPlus}
                @click=${this._showBlueprintDialog}
              ></switch-manager-fab>
            </div>
          </div>
      </div>
    `;
  }

  // Header row shown above the first switch of each room when grouping is on.
  private _groupHeader(data: SwitchListItem[], index: number) {
    if (!this._groupByRoom) return nothing;
    const room = this._room(data[index]);
    if (index > 0 && this._room(data[index - 1]) === room) return nothing;
    const count = data.filter((item) => this._room(item) === room).length;
    return html`<div class="group-header">
      ${room || "No room"} <span class="group-count">${count}</span>
    </div>`;
  }

  private _populateSwitches() {
    this.hass
      .callWS<ConfigsResponse>({ type: wsType("configs") })
      .then((res) => {
        const items: SwitchListItem[] = [];
        Object.values(res.configs).forEach((sw: any) => {
          const bp = sw.valid_blueprint
            ? sw.blueprint
            : { id: sw.blueprint, service: "", name: "" };
          items.push({
            switch: sw,
            blueprint_id: bp.id,
            switch_id: sw.id,
            error: sw._error,
            enabled: sw.enabled,
            name: sw.name,
            service: bp.service || "",
            type: bp.name || "",
            area: sw.area || "",
            description: sw.description || "",
            actions: sw.id,
          });
        });
        this._data = items;
        this._loading = false;
        this._error = "";
      })
      .catch((err) => {
        this._loading = false;
        this._error = err?.message || "Could not load switches";
      });
  }

  private _editSwitch(id: string) {
    navigate(navigateTo(`edit/${id}`));
  }

  private async _toggleEnabled(switchId: string, currentEnabled: boolean) {
    try {
      const res = await this.hass.callWS<{ enabled: boolean }>({
        type: wsType("config/enabled"),
        enabled: !currentEnabled,
        config_id: switchId,
      });
      this._populateSwitches();
      showToast(this, `Switch ${res.enabled ? "Enabled" : "Disabled"}`);
    } catch (e: any) {
      showToast(this, e.message);
    }
  }

  private async _duplicate(switchId: string) {
    try {
      const res = await this.hass.callWS<{ config_id: string }>({
        type: wsType("config/duplicate"),
        config_id: switchId,
      });
      showToast(this, "Switch Duplicated");
      navigate(navigateTo(`edit/${res.config_id}`));
    } catch (e: any) {
      showToast(this, e.message);
    }
  }

  private async _deleteConfirm(item: SwitchListItem) {
    showDialog(
      this,
      "switch-manager-dialog-confirm",
      () => import("./dialogs/confirm"),
      {
        title: "Delete switch?",
        text: `${item.name} will be permanently deleted.`,
        confirmText: "Delete",
        dismissText: "Cancel",
        confirm: () => this._delete(item.switch_id),
        confirmation: true,
        destructive: true,
      }
    );
  }

  private async _delete(switchId: string) {
    try {
      await this.hass.callWS({
        type: wsType("config/delete"),
        config_id: switchId.toString(),
      });
      this._populateSwitches();
      showToast(this, "Switch Deleted");
    } catch (e: any) {
      showToast(this, e.message);
    }
  }

  private _showBlueprintDialog() {
    showDialog(
      this,
      "switch-manager-dialog-blueprint-selector",
      () => import("./dialogs/blueprint-selector"),
      {}
    );
  }

  static styles = css`
    :host {
      display: block;
    }
    .view {
      display: block;
      height: calc(100vh - var(--header-height, 56px));
      height: calc(100dvh - var(--header-height, 56px));
      box-sizing: border-box;
      /* Room to scroll the last row out from under the "Add Switch" button. */
      padding-bottom: calc(88px + env(safe-area-inset-bottom));
      overflow-y: auto;
    }
    .toolbar {
      display: flex;
      align-items: center;
      height: var(--header-height, 56px);
      box-sizing: border-box;
      padding: 0 12px;
      background-color: var(
        --app-header-background-color,
        var(--primary-color)
      );
      color: var(--app-header-text-color, var(--text-primary-color, #fff));
      font-size: 20px;
      font-weight: 400;
    }
    .toolbar .main-title {
      flex: 1;
      margin: 0 16px;
    }
    .toolbar .version {
      font-size: 14px;
      opacity: 0.8;
    }
    .menu-item ha-svg-icon {
      color: var(--secondary-text-color);
    }
    .menu-item.warning,
    .menu-item.warning ha-svg-icon {
      color: var(--error-color, #db4437);
    }
    .content {
      padding: 0;
    }

    /* Search */
    .search-bar {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 16px;
      background: var(--card-background-color, var(--ha-card-background, var(--secondary-background-color)));
      border-bottom: 1px solid var(--divider-color);
      color: var(--secondary-text-color);
    }
    .search-bar ha-svg-icon {
      flex-shrink: 0;
      --mdc-icon-size: 24px;
    }
    .search-bar input {
      flex: 1;
      min-width: 0;
      min-height: 36px;
      background: none;
      border: none;
      outline: none;
      font-size: 1em;
      color: var(--primary-text-color);
      font-family: inherit;
    }
    .search-bar input::placeholder {
      color: var(--secondary-text-color);
    }

    /* Table */
    .table {
      width: 100%;
    }
    .thead {
      border-bottom: 1px solid var(--divider-color);
    }
    .tr {
      display: flex;
      align-items: center;
    }
    .th {
      font-size: 0.75rem;
      font-weight: 500;
      color: var(--primary-text-color);
      padding: 8px 16px;
      user-select: none;
    }
    .th.sortable {
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .th.sortable:hover {
      color: var(--primary-color);
    }
    .th ha-svg-icon {
      width: 16px;
      height: 16px;
    }
    .row-item {
      border-bottom: 1px solid var(--divider-color);
      cursor: pointer;
    }
    .row-item:hover {
      background: var(--secondary-background-color);
    }
    .td {
      padding: 0 16px;
    }

    /* Columns */
    .col-image {
      width: 90px;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .col-image img {
      max-width: 100%;
      max-height: 48px;
      display: block;
      /* White devices would vanish on a light theme without an edge. */
      filter: drop-shadow(0 0 3px rgba(0, 0, 0, 0.3));
    }
    .col-image ha-svg-icon {
      color: var(--primary-color);
      width: 40px;
      height: 40px;
    }
    .col-name {
      flex: 1;
      min-width: 0;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .name-text {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .description-text {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 0.85rem;
      color: var(--secondary-text-color);
    }
    .disabled-badge {
      flex-shrink: 0;
      font-size: 0.75rem;
      padding: 2px 8px;
      border-radius: 12px;
      border: 1px solid var(--divider-color);
      color: var(--secondary-text-color);
      white-space: nowrap;
    }
    .col-service {
      width: 15%;
      flex-shrink: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .col-type {
      width: 15%;
      flex-shrink: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .col-room {
      width: 15%;
      flex-shrink: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .group-toggle {
      flex-shrink: 0;
      min-height: 36px;
      padding: 4px 12px;
      border: 1px solid var(--divider-color);
      border-radius: 16px;
      background: none;
      color: var(--secondary-text-color);
      font: inherit;
      font-size: 0.85em;
      cursor: pointer;
    }
    .group-toggle.active {
      border-color: var(--primary-color);
      color: var(--primary-color);
    }
    .group-header {
      padding: 8px 16px;
      background: var(--secondary-background-color);
      border-bottom: 1px solid var(--divider-color);
      color: var(--secondary-text-color);
      font-size: 0.85em;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .group-count {
      margin-left: 6px;
      opacity: 0.7;
    }
    .col-actions {
      width: 48px;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: visible;
    }

    /* Phones: description and badge go under the name instead of beside it. */
    .narrow .col-image {
      width: 72px;
    }
    .narrow .col-image img {
      max-width: 48px;
    }
    .narrow .row-item {
      min-height: 64px;
    }
    .narrow .td {
      padding: 0 8px;
    }
    .narrow .th {
      padding: 12px 8px;
    }
    .narrow .col-image.td {
      padding: 4px 8px;
    }
    .narrow .col-name.td {
      flex-direction: column;
      align-items: flex-start;
      gap: 2px;
      padding-top: 8px;
      padding-bottom: 8px;
    }
    .narrow .name-text {
      max-width: 100%;
      white-space: normal;
      overflow-wrap: anywhere;
    }
    .narrow .description-text {
      max-width: 100%;
    }

    .error {
      color: var(--error-color, red);
    }
    .warning {
      color: var(--error-color);
    }
    .empty {
      text-align: center;
      padding: 32px;
      color: var(--secondary-text-color);
      font-size: 1.2em;
    }
    .fab-container {
      position: fixed;
      right: 0;
      bottom: 0;
      padding: 1.2em;
      padding-bottom: calc(1.2em + env(safe-area-inset-bottom));
      z-index: 1;
    }
  `;
}
