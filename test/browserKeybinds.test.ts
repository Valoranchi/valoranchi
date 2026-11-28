import { describe, expect, it } from "vitest";

import {
  countDifferingKeybinds,
  humanizeAction,
  indexKeybindsBySlot,
  keybindCombo,
  keybindDiffers,
  keybindSlot,
  type Keybind,
} from "../src/browser.js";

const bind = (over: Partial<Keybind> = {}): Keybind => ({
  name: "Ping",
  key: "MiddleMouseButton",
  characterName: "None",
  alt: false,
  ctrl: false,
  shift: false,
  cmd: false,
  bindIndex: 0,
  tapHoldType: "None",
  ...over,
});

describe("keybindSlot", () => {
  it("separates a primary from a secondary bind of the same action", () => {
    expect(keybindSlot(bind({ bindIndex: 0 }))).not.toBe(keybindSlot(bind({ bindIndex: 1 })));
  });

  it("separates a general bind from a per-agent one for the same action", () => {
    expect(keybindSlot(bind())).not.toBe(keybindSlot(bind({ characterName: "Jett" })));
  });

  it("ignores the key itself: a rebound slot is the same slot", () => {
    expect(keybindSlot(bind({ key: "B" }))).toBe(keybindSlot(bind({ key: "Z" })));
  });
});

describe("keybindDiffers", () => {
  it("is false when the same slot has the same key", () => {
    expect(keybindDiffers(bind(), indexKeybindsBySlot([bind()]))).toBe(false);
  });

  it("is true when the same slot has another key", () => {
    expect(keybindDiffers(bind({ key: "B" }), indexKeybindsBySlot([bind({ key: "Z" })]))).toBe(
      true,
    );
  });

  it("is true when the slot is not bound at all on the other side", () => {
    expect(keybindDiffers(bind(), indexKeybindsBySlot([]))).toBe(true);
  });

  it("counts a modifier change as a change", () => {
    expect(keybindDiffers(bind({ ctrl: true }), indexKeybindsBySlot([bind()]))).toBe(true);
  });

  it("counts a tap/hold change as a change", () => {
    expect(keybindDiffers(bind({ tapHoldType: "Hold" }), indexKeybindsBySlot([bind()]))).toBe(true);
  });

  it("does not call a secondary bind a change to the primary", () => {
    const live = indexKeybindsBySlot([bind({ bindIndex: 0, key: "MiddleMouseButton" })]);
    // The incoming setup only sets the secondary slot. The primary is untouched,
    // so the only thing that differs is the secondary, which live lacks.
    expect(keybindDiffers(bind({ bindIndex: 1, key: "Z" }), live)).toBe(true);
    expect(keybindDiffers(bind({ bindIndex: 0 }), live)).toBe(false);
  });
});

describe("countDifferingKeybinds", () => {
  it("is zero for an identical setup", () => {
    const setup = [bind(), bind({ name: "Jump", key: "SpaceBar" })];
    expect(countDifferingKeybinds(setup, setup)).toBe(0);
  });

  it("counts only the rows that would actually change", () => {
    const live = [bind(), bind({ name: "Jump", key: "SpaceBar" })];
    const incoming = [
      bind(), // same
      bind({ name: "Jump", key: "V" }), // rebound
      bind({ name: "Crouch", key: "LeftControl" }), // new slot
    ];
    expect(countDifferingKeybinds(incoming, live)).toBe(2);
  });

  it("is the whole list against an empty live setup", () => {
    const incoming = [bind(), bind({ name: "Jump", key: "SpaceBar" })];
    expect(countDifferingKeybinds(incoming, [])).toBe(2);
  });
});

describe("keybindCombo", () => {
  it("prints the key alone when there are no modifiers", () => {
    expect(keybindCombo(bind())).toBe("MiddleMouseButton");
  });

  it("prints modifiers in a fixed order regardless of which are set", () => {
    expect(keybindCombo(bind({ shift: true, ctrl: true, key: "C" }))).toBe("Ctrl + Shift + C");
    expect(keybindCombo(bind({ cmd: true, alt: true, key: "C" }))).toBe("Alt + Cmd + C");
  });
});

describe("humanizeAction", () => {
  it("splits underscores and camel case into words", () => {
    expect(humanizeAction("Activate_Ability1")).toBe("Activate Ability1");
    expect(humanizeAction("CommWheelIndex")).toBe("Comm Wheel Index");
    expect(humanizeAction("ToggleMouseCursor")).toBe("Toggle Mouse Cursor");
  });

  it("keeps an all-caps run together rather than spacing every letter", () => {
    expect(humanizeAction("VOICE_TeamPTTAction")).toBe("VOICE Team PTT Action");
    expect(humanizeAction("PrevWeapon")).toBe("Prev Weapon");
  });

  it("leaves a plain word alone", () => {
    expect(humanizeAction("Ping")).toBe("Ping");
    expect(humanizeAction("Jump")).toBe("Jump");
  });
});
