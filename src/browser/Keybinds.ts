export interface Keybind {
  name: string;
  key: string;
  characterName: string;
  alt: boolean;
  ctrl: boolean;
  shift: boolean;
  cmd: boolean;
  bindIndex: number;
  tapHoldType: string;
}

/** How a bind reads on a keyboard, with the key names as Riot spells them. */
export function keybindCombo(bind: Keybind): string {
  return [
    bind.ctrl ? "Ctrl" : null,
    bind.alt ? "Alt" : null,
    bind.shift ? "Shift" : null,
    bind.cmd ? "Cmd" : null,
    bind.key,
  ]
    .filter(Boolean)
    .join(" + ");
}

/** The slot is the action, the agent and the bind index: a primary and a secondary bind are two slots. */
export function keybindSlot(bind: Keybind): string {
  return `${bind.name} ${bind.characterName} ${bind.bindIndex}`;
}

export function indexKeybindsBySlot(binds: Keybind[]): Map<string, Keybind> {
  return new Map(binds.map((bind) => [keybindSlot(bind), bind]));
}

/** Whether the same slot in `live` is bound to something else, or not at all. */
export function keybindDiffers(bind: Keybind, live: Map<string, Keybind>): boolean {
  const other = live.get(keybindSlot(bind));
  if (!other) return true;
  return keybindCombo(other) !== keybindCombo(bind) || other.tapHoldType !== bind.tapHoldType;
}

/** How many of `binds` would change against `live`. */
export function countDifferingKeybinds(binds: Keybind[], live: Keybind[]): number {
  const index = indexKeybindsBySlot(live);
  return binds.filter((bind) => keybindDiffers(bind, index)).length;
}

/**
 * `VOICE_TeamPTTAction` becomes `VOICE Team PTT Action`: splits on underscores and
 * camel case, keeps all-caps runs together and title-cases the rest.
 */
export function humanizeAction(name: string): string {
  return name
    .replace(/_+/g, " ")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .trim()
    .split(/\s+/)
    .map((word) => (word === word.toUpperCase() ? word : word[0].toUpperCase() + word.slice(1)))
    .join(" ");
}
