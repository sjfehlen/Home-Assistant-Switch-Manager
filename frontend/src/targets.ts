// What a light or a notification watches: one entity, or a Home Assistant target
// (entities, devices, areas, floors, labels) narrowed to one kind of thing.
import type { HomeAssistant } from "./types";

export interface Target {
  entity_id?: string[];
  device_id?: string[];
  area_id?: string[];
  floor_id?: string[];
  label_id?: string[];
}

export interface Source {
  entity?: string | null;
  target?: Target;
  kind?: string;
}

const KEYS = ["entity_id", "device_id", "area_id", "floor_id", "label_id"] as const;

// title, one of them, the word for on, the word for off
export const KINDS: Record<string, [string, string, string, string]> = {
  lights: ["Lights", "light", "On", "Off"],
  switches: ["Switches", "switch", "On", "Off"],
  doors: ["Doors", "door", "Open", "Closed"],
  windows: ["Windows", "window", "Open", "Closed"],
  motion: ["Motion and occupancy", "motion sensor", "Detected", "Clear"],
  locks: ["Locks", "lock", "Unlocked", "Locked"],
  covers: ["Blinds and curtains", "blind", "Open", "Closed"],
  fans: ["Fans", "fan", "On", "Off"],
  media: ["Media players", "media player", "Playing or on", "Off or paused"],
};

// The states worth offering for one entity; the first is "on", the second "off".
const STATE_CHOICES: Record<string, string[]> = {
  binary_sensor: ["on", "off"],
  light: ["on", "off"],
  switch: ["on", "off"],
  input_boolean: ["on", "off"],
  fan: ["on", "off"],
  cover: ["open", "closed"],
  valve: ["open", "closed"],
  lock: ["unlocked", "locked", "jammed"],
  person: ["home", "not_home"],
  device_tracker: ["home", "not_home"],
  alarm_control_panel: ["triggered", "disarmed", "armed_away", "armed_home", "armed_night"],
  vacuum: ["cleaning", "docked", "error"],
  media_player: ["playing", "off", "paused"],
};

const OFF_WORDS = ["off", "closed", "locked", "not_home", "disarmed", "docked", "idle", "paused", "standby"];

export const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export function hasSource(source: Source): boolean {
  return !!source.entity || KEYS.some((k) => source.target?.[k]?.length);
}

const PLACES = ["area_id", "floor_id", "label_id"] as const;

/** Areas, floors and labels stand for entities that have to be found. */
export function expands(source: Source): boolean {
  return PLACES.some((k) => source.target?.[k]?.length);
}

export const stateList = (value?: string | string[] | null): string[] =>
  ([] as string[]).concat(value ?? []);

export function pickerValue(source: Source): Target | undefined {
  return source.target ?? (source.entity ? { entity_id: [source.entity] } : undefined);
}

/** What to store for the picker's value: a lone entity stays a plain `entity`. */
export function fromPicker(value: any, kind: string): Source {
  const target: Target = {};
  for (const key of KEYS) {
    const ids = ([] as string[]).concat(value?.[key] ?? []).filter(Boolean);
    if (ids.length) target[key] = ids;
  }
  const none = { entity: undefined, target: undefined, kind: undefined };
  const source = { ...none, target };
  if (!hasSource(source)) return none;
  // A picked device waits here until one of its entities is chosen.
  if (!expands(source)) {
    return target.entity_id?.length === 1 && !target.device_id
      ? { ...none, entity: target.entity_id[0] }
      : source;
  }
  return { ...source, kind };
}

/** The device swapped for the chosen one of its entities. */
export function chooseEntity(source: Source, device: string, entity: string, kind: string): Source {
  const value = pickerValue(source) ?? {};
  return fromPicker(
    {
      ...value,
      device_id: (value.device_id ?? []).filter((d) => d !== device),
      entity_id: [...new Set([...(value.entity_id ?? []), entity])],
    },
    kind
  );
}

export function entityName(hass: HomeAssistant, entity: string): string {
  return (hass as any).states?.[entity]?.attributes?.friendly_name ?? entity;
}

// Home Assistant's own wording, so a door reads Open rather than on.
export function stateName(hass: HomeAssistant, entity: string, state: string): string {
  const stateObj = (hass as any).states?.[entity];
  const format = (hass as any).formatEntityState;
  return stateObj && format
    ? format(stateObj, state)
    : capital(state.replace(/_/g, " "));
}

function pair(hass: HomeAssistant, source: Source): [string, string] {
  if (expands(source)) {
    const kind = KINDS[source.kind ?? "lights"];
    return [kind[2], kind[3]];
  }
  const words = (source.target?.entity_id ?? []).map((entity) => {
    const choices = STATE_CHOICES[entity.split(".")[0]] ?? ["on", "off"];
    return [stateName(hass, entity, choices[0]), stateName(hass, entity, choices[1])];
  });
  const same = words.every((w) => w.join() === words[0].join());
  return same && words.length ? (words[0] as [string, string]) : ["On or open", "Off or closed"];
}

/** The words for on and off, for the rows of a button light. */
export function onOffWords(hass: HomeAssistant, source: Source): [string, string] {
  return source.target ? pair(hass, source) : ["On", "Off"];
}

// Where no single entity says what its states are: what suits the kind.
const KIND_STATES: Record<string, string[]> = {
  lights: ["on", "off"],
  switches: ["on", "off"],
  doors: ["on", "off"],
  windows: ["on", "off"],
  motion: ["on", "off"],
  locks: ["unlocked", "locked", "jammed", "unlocking", "locking", "open"],
  covers: ["open", "closed", "opening", "closing"],
  fans: ["on", "off"],
  media: ["playing", "paused", "idle", "on", "off", "standby"],
};

/** A state as words, for one entity or for several. */
export function stateText(hass: HomeAssistant, source: Source, state: string): string {
  if (source.entity && !source.target) return stateName(hass, source.entity, state);
  if ((state === "on" || state === "off") && source.target) {
    return pair(hass, source)[state === "on" ? 0 : 1];
  }
  return capital(state.replace(/_/g, " "));
}

/** States to offer as [value, text] when there is no single entity to ask. */
export function stateOptions(hass: HomeAssistant, source: Source): [string, string][] {
  const values = expands(source)
    ? KIND_STATES[source.kind ?? "lights"]
    : [
        ...new Set(
          (source.target?.entity_id ?? []).flatMap(
            (e) => STATE_CHOICES[e.split(".")[0]] ?? ["on", "off"]
          )
        ),
      ];
  return values.map((v) => [v, stateText(hass, source, v)]);
}

// What kind of thing is watched: chosen states only make sense within one.
export function signature(source: Source): string {
  if (expands(source)) return source.kind ?? "lights";
  const ids = source.target?.entity_id ?? (source.entity ? [source.entity] : []);
  return [...new Set(ids.map((e) => e.split(".")[0]))].sort().join();
}

/** A notification's states, kept meaningful when what it watches changes. */
export function carryStates(before: Source, after: Source, states: string[]): string[] {
  if (hasSource(before) && signature(before) === signature(after)) return states;
  // A device whose entity is not chosen yet says nothing about states.
  if (!after.entity && !expands(after) && after.target?.device_id) return states;
  const choices = expands(after)
    ? KIND_STATES[after.kind ?? "lights"]
    : STATE_CHOICES[signature(after)];
  // A sensor, a select and the like: nothing to guess.
  if (!choices) return [];
  const kept = states.filter((s) => choices.includes(s));
  if (kept.length) return kept;
  return [choices[states.length && OFF_WORDS.includes(states[0]) ? 1 : 0]];
}

/** "Front door", "any of Lamp, Spot", "any door in Living Room or Kitchen" ... */
export function describe(
  hass: HomeAssistant,
  source: Source,
  labels: Record<string, string>
): string {
  if (!source.target) return source.entity ? entityName(hass, source.entity) : "";
  const ha = hass as any;
  const target = source.target;
  const direct = (target.entity_id ?? []).map((e) => entityName(hass, e));
  if (!expands(source)) {
    if (target.device_id?.length) return "a device with no entity chosen yet";
    return `any of ${direct.join(", ")}`;
  }
  const places = [
    ["in", (target.area_id ?? []).map((id) => ha.areas?.[id]?.name ?? id)],
    ["on", (target.floor_id ?? []).map((id) => ha.floors?.[id]?.name ?? id)],
    [
      "on",
      (target.device_id ?? []).map(
        (id) => ha.devices?.[id]?.name_by_user ?? ha.devices?.[id]?.name ?? id
      ),
    ],
    ["labelled", (target.label_id ?? []).map((id) => labels[id] ?? id)],
  ]
    .filter(([, names]) => names.length)
    .map(([word, names]) => `${word} ${(names as string[]).join(" or ")}`);
  const also = direct.length ? `, or ${direct.join(" or ")},` : "";
  return `any ${KINDS[source.kind ?? "lights"][1]} ${places.join(" or ")}${also}`;
}
