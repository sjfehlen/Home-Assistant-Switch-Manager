import { Blueprint, SwitchConfig } from "./types";

export const DOMAIN = "switch_manager";
export const SCRIPT_MODES = ["single", "restart", "queued", "parallel"];

export function navigateTo(path?: string): string {
  return path ? `/${DOMAIN}/${path}` : `/${DOMAIN}`;
}

// HA serves the blueprint images with a 31 day Cache-Control and no versioning, so a
// replaced image would never show up. The panel module is loaded as ...panel.js?<version>;
// reuse that query so every release fetches the images fresh.
const ASSET_VERSION = (() => {
  try {
    return new URL(import.meta.url).search;
  } catch {
    return "";
  }
})();

export function assetUrl(file: string): string {
  return `/assets/${DOMAIN}/${file}${ASSET_VERSION}`;
}

export function wsType(type: string): string {
  return `${DOMAIN}/${type}`;
}

export const HOME_PATH = `/${DOMAIN}`;

// Mirrors HA's own navigate(): each in-panel view is a history entry that
// remembers where it came from, so browser / app "back" stays inside the panel.
// `replace` keeps the current entry (and its state) and only changes the URL.
export function navigate(path: string, replace = false): void {
  if (replace) {
    history.replaceState(history.state, "", path);
  } else {
    history.pushState({ from: location.pathname }, "", path);
  }
  window.dispatchEvent(
    new CustomEvent("location-changed", { detail: { replace } })
  );
}

// HA's dialog manager closes a dialog's history entry with an asynchronous
// history.back(); wait for it before touching history ourselves.
export async function dialogHistorySettled(): Promise<void> {
  const start = Date.now();
  await new Promise((resolve) => setTimeout(resolve));
  while (history.state?.dialog && Date.now() - start < 1000) {
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
}

let leaving = false;

function stepBack(): Promise<void> {
  return new Promise((resolve) => {
    const done = () => {
      window.removeEventListener("popstate", done);
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(done, 1000);
    window.addEventListener("popstate", done);
    history.back();
  });
}

const inSubView = () => location.pathname.startsWith(`${HOME_PATH}/`);
const cameFromPanel = () => !!history.state?.from?.startsWith(HOME_PATH);

// Back to the switch list: step back through the panel's own entries, otherwise
// (deep link, opened from elsewhere) replace this entry, so this never leaves
// the panel.
export async function goHome(): Promise<void> {
  if (leaving) return;
  leaving = true;
  try {
    await dialogHistorySettled();
    for (let level = 0; level < 5 && inSubView(); level++) {
      if (!cameFromPanel()) {
        navigate(HOME_PATH, true);
        break;
      }
      await stepBack();
    }
  } finally {
    leaving = false;
  }
}

// One view up: the panel view we came from, or `fallback` in place.
export async function goBack(fallback: string): Promise<void> {
  if (leaving) return;
  leaving = true;
  try {
    await dialogHistorySettled();
    if (cameFromPanel()) await stepBack();
    else navigate(fallback, true);
  } finally {
    leaving = false;
  }
}

// Our own dialogs that are currently open, so an idle return can tell whether
// closing them would throw away typed input.
type PanelDialog = HTMLElement & {
  closeDialog: () => void;
  isDirty?: () => boolean;
};

const openDialogs = new Set<PanelDialog>();

export function trackDialog(dialog: PanelDialog): void {
  openDialogs.add(dialog);
}

export function hasOpenDialog(): boolean {
  return openDialogs.size > 0;
}

export function hasUnsavedDialogInput(): boolean {
  return [...openDialogs].some((d) => !!d.isDirty?.());
}

export function closeOpenDialogs(): void {
  [...openDialogs].forEach((d) => d.closeDialog());
}

export function createEmptyConfig(blueprint: Blueprint): SwitchConfig {
  const config: SwitchConfig = {
    id: null,
    name: "New Switch",
    enabled: true,
    identifier: "",
    extra_identifiers: [],
    blueprint: blueprint,
    valid_blueprint: true,
    buttons: [],
    is_mismatch: false,
    rotate: 0,
  };

  blueprint.buttons.forEach((btn, btnIdx) => {
    config.buttons[btnIdx] = { actions: [] };
    btn.actions.forEach((_action, actIdx) => {
      config.buttons[btnIdx].actions[actIdx] = {
        mode: SCRIPT_MODES[0],
        sequence: [],
      };
    });
  });

  return config;
}

export function fireEvent(
  node: HTMLElement,
  type: string,
  detail?: unknown
): void {
  const event = new CustomEvent(type, {
    bubbles: true,
    composed: true,
    detail,
  });
  node.dispatchEvent(event);
}

// Tell HA's dialog manager that a dialog closed. HA keeps a stack of open
// dialogs plus a history entry per dialog; without this event the stack grows
// with every dialog we open and a later HA navigation closes all of them at
// once (#76). Must be fired after any follow-up dialog has been shown, so the
// history state already points at the new dialog.
export function notifyDialogClosed(node: HTMLElement): void {
  openDialogs.delete(node as PanelDialog);
  fireEvent(node, "dialog-closed", { dialog: node.localName });
}

export function showToast(node: HTMLElement, message: string): void {
  fireEvent(node, "hass-notification", { message });
}

export function showDialog(
  node: HTMLElement,
  dialogTag: string,
  dialogImport: () => Promise<unknown>,
  dialogParams: Record<string, unknown>
): void {
  fireEvent(node, "show-dialog", {
    dialogTag,
    dialogImport,
    dialogParams,
  });
}

export const identifiersOf = (config: SwitchConfig): string[] => [
  config.identifier || "",
  ...(config.extra_identifiers || []),
];

// Names of other switches on this blueprint that listen to `identifier`: they
// would all run, which may or may not be what the user wants.
export function identifierUsers(
  configs: SwitchConfig[],
  blueprintId: string,
  selfId: string | null | undefined,
  identifier: string
): string[] {
  const value = identifier.trim();
  if (!value) return [];
  return configs
    .filter(
      (c) =>
        String(c.id) !== String(selfId) &&
        ((c.blueprint as any)?.id ?? c.blueprint) === blueprintId &&
        identifiersOf(c).includes(value)
    )
    .map((c) => c.name);
}
