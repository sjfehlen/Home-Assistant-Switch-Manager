// Proposes where each configured action lands when a switch moves to another
// blueprint. Pure functions: the user can change every proposal before saving.
import type {
  Blueprint,
  BlueprintButton,
  SwitchConfig,
  SwitchConfigButtonAction,
} from "./types";

export const SKIP = "skip";
/** "button:action", SKIP, or "" while the user still has to choose. */
export type Choice = string;

export interface Source {
  key: string;
  button: number;
  action: number;
  title: string;
  data: SwitchConfigButtonAction;
}

export const keyOf = (button: number, action: number) => `${button}:${action}`;

/** Every configured action: the ones that must not get lost. */
export function findSources(config: SwitchConfig, from: Blueprint): Source[] {
  const found: Source[] = [];
  config.buttons.forEach((btn, button) => {
    btn.actions.forEach((data, action) => {
      if (!data.sequence?.length) return;
      found.push({
        key: keyOf(button, action),
        button,
        action,
        title:
          from.buttons[button]?.actions[action]?.title || `action ${action + 1}`,
        data,
      });
    });
  });
  return found;
}

// Blueprints name the same gesture differently.
export function actionKind(title: string): string {
  const t = title.toLowerCase().trim().replace(/[_\s]+/g, " ");
  if (/^(press|single|single press|single click|short|short press|short release|click|pressed|press 1x)$/.test(t))
    return "press";
  if (/^(press 2x|double|double press|double click|double tap)$/.test(t))
    return "double";
  if (/^(press 3x|triple|triple press|triple click)$/.test(t)) return "triple";
  if (/^(press 4x|quadruple|quadruple press)$/.test(t)) return "quadruple";
  if (/^(press 5x|quintuple|quintuple press)$/.test(t)) return "quintuple";
  if (/^(hold|long|long press|held|press and hold)$/.test(t)) return "hold";
  if (/^(release|released|hold \(released\)|long \(released\)|long release|long press release|hold release)$/.test(t))
    return "release";
  if (/^(rotate|twist) (right|clockwise)$/.test(t)) return "rotate right";
  if (/^(rotate|twist) (left|anti-?clockwise|counter-?clockwise)$/.test(t))
    return "rotate left";
  return t;
}

const ROLES = ["on", "off", "up", "down", "left", "right", "toggle"];
const OPPOSITES: [string[], string[]][] = [
  [["on", "up"], ["off", "down"]],
  [["left"], ["right"]],
];

// Buttons have no names; the event values of a press usually say what they are
// for ("on_press", "arrow_left_click", ...).
export function buttonRoles(button: BlueprintButton | undefined): string[] {
  if (!button) return [];
  const conditions = [
    button.conditions,
    ...button.actions
      .filter((a) => ["press", "init"].includes(actionKind(a.title)))
      .map((a) => a.conditions),
  ];
  const words = new Set<string>();
  conditions.forEach((condition) => {
    const values = Array.isArray(condition)
      ? condition.map((c: any) => String(c.value))
      : String(condition || "").match(/'[^']*'|"[^"]*"/g) || [];
    values.forEach((value) =>
      value
        .toLowerCase()
        .split(/[^a-z]+/)
        .forEach((word) => words.add(word))
    );
  });
  return ROLES.filter((role) => words.has(role));
}

export function buttonLabel(blueprint: Blueprint, index: number): string {
  const role = buttonRoles(blueprint.buttons[index])[0];
  const name =
    blueprint.buttons.length === 1 ? "Button" : `Button ${index + 1}`;
  return role ? `${name} (${role})` : name;
}

function opposed(a: string[], b: string[]): boolean {
  const has = (roles: string[], group: string[]) =>
    roles.some((r) => group.includes(r));
  return OPPOSITES.some(
    ([x, y]) => (has(a, x) && has(b, y)) || (has(a, y) && has(b, x))
  );
}

// Pairs each configured old button with at most one new button: same role
// first, then same position, then whatever is left in order.
function pairButtons(
  from: Blueprint,
  to: Blueprint,
  configured: number[]
): Map<number, number> {
  const pairs = new Map<number, number>();
  const taken = new Set<number>();
  const roles = (bp: Blueprint, i: number) => buttonRoles(bp.buttons[i]);
  const pass = (fits: (s: number, d: number) => boolean) => {
    configured.forEach((s) => {
      if (pairs.has(s)) return;
      const d = to.buttons.findIndex((_, i) => !taken.has(i) && fits(s, i));
      if (d < 0) return;
      pairs.set(s, d);
      taken.add(d);
    });
  };
  const shared = (s: number, d: number) =>
    roles(from, s).filter((r) => roles(to, d).includes(r)).length;
  pass((s, d) => s === d && shared(s, d) > 0);
  pass((s, d) => shared(s, d) > 0);
  pass((s, d) => s === d && !opposed(roles(from, s), roles(to, d)));
  pass((s, d) => !opposed(roles(from, s), roles(to, d)));
  return pairs;
}

export function suggest(
  from: Blueprint,
  to: Blueprint,
  sources: Source[]
): Record<string, Choice> {
  const choices: Record<string, Choice> = {};
  sources.forEach((s) => (choices[s.key] = ""));

  // Same model: everything stays where it is.
  if (from.id === to.id) {
    sources.forEach((s) => {
      if (to.buttons[s.button]?.actions[s.action]) choices[s.key] = s.key;
    });
    return choices;
  }

  const pairs = pairButtons(from, to, [...new Set(sources.map((s) => s.button))]);
  const used = new Set<string>();
  const match = (same: (a: string, b: string) => boolean) => {
    sources.forEach((source) => {
      const button = pairs.get(source.button);
      if (choices[source.key] || button === undefined) return;
      const action = to.buttons[button].actions.findIndex(
        (a, i) => !used.has(keyOf(button, i)) && same(source.title, a.title)
      );
      if (action < 0) return;
      choices[source.key] = keyOf(button, action);
      used.add(choices[source.key]);
    });
  };
  match((a, b) => a.toLowerCase() === b.toLowerCase());
  match((a, b) => actionKind(a) === actionKind(b));
  return choices;
}

/** Can the destination end a "repeat until release" run? */
export function canLoop(to: Blueprint, choice: Choice): boolean {
  const [button, action] = choice.split(":").map(Number);
  const release = to.buttons[button]?.actions[action]?.release_index;
  return release !== undefined && release !== null;
}

/**
 * Button icons on the new device: each follows the button most of its actions
 * move to. An icon on a button with no actions keeps its position if free.
 * One entry per new button; icons that find no place are simply absent.
 */
export function moveIcons(
  config: SwitchConfig,
  to: Blueprint,
  sources: Source[],
  choices: Record<string, Choice>
): (string | null)[] {
  const icons: (string | null)[] = to.buttons.map(() => null);
  const place = (button: number, icon: string) => {
    if (button >= icons.length || icons[button]) return false;
    icons[button] = icon;
    return true;
  };
  const idle: [number, string][] = [];
  config.buttons.forEach((button, index) => {
    if (!button.icon) return;
    const own = sources.filter((s) => s.button === index);
    if (!own.length) {
      idle.push([index, button.icon]);
      return;
    }
    const votes = new Map<number, number>();
    own.forEach((s) => {
      const choice = choices[s.key];
      if (!choice || choice === SKIP) return;
      const destination = Number(choice.split(":")[0]);
      votes.set(destination, (votes.get(destination) || 0) + 1);
    });
    [...votes.entries()]
      .sort((a, b) => b[1] - a[1])
      .some(([destination]) => place(destination, button.icon!));
  });
  idle.forEach(([index, icon]) => place(index, icon));
  return icons;
}
