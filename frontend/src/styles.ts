import { css } from "lit";

// Shared by the list and the editor so both read like a native HA page.
export const pageStyles = css`
  :host {
    display: block;
    font-family: var(--ha-font-family-body, Roboto, sans-serif);
  }
  .toolbar {
    display: flex;
    align-items: center;
    gap: 4px;
    height: var(--header-height, 56px);
    box-sizing: border-box;
    padding: 0 12px;
    background: var(--app-header-background-color, var(--primary-color));
    color: var(--app-header-text-color, var(--text-primary-color, #fff));
    border-bottom: var(--app-header-border-bottom, none);
    font-size: 20px;
    font-weight: 400;
  }
  .toolbar .main-title {
    flex: 1;
    min-width: 0;
    margin: 0 12px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .view {
    height: calc(100vh - var(--header-height, 56px));
    height: calc(100dvh - var(--header-height, 56px));
    box-sizing: border-box;
    overflow-y: auto;
    /* Room to scroll the last item out from under the floating button. */
    padding-bottom: calc(96px + env(safe-area-inset-bottom));
  }
  main {
    max-width: 1100px;
    margin: 0 auto;
    padding: 12px;
    box-sizing: border-box;
  }
  .menu-item ha-svg-icon {
    color: var(--secondary-text-color);
  }
  .menu-item.warning,
  .menu-item.warning ha-svg-icon {
    color: var(--error-color, #db4437);
  }
`;

// A neutral box behind device pictures, so white devices and tall remotes read
// the same on light and dark themes.
export const thumbStyles = css`
  .thumb {
    width: 56px;
    height: 56px;
    box-sizing: border-box;
    padding: 5px;
    border-radius: 10px;
    background: rgba(127, 127, 127, 0.16);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .thumb {
    position: relative;
  }
  .thumb-icon {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    display: flex;
    padding: 3px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.94);
    color: #1c1c1c;
    box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.45);
    --mdc-icon-size: 20px;
  }
  .thumb img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    filter: drop-shadow(0 0 2px rgba(0, 0, 0, 0.35));
  }
  .thumb ha-svg-icon {
    color: var(--primary-color);
    --mdc-icon-size: 32px;
    width: 32px;
    height: 32px;
  }
`;
