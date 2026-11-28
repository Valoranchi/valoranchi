import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import * as browser from "../src/browser.js";

const srcDir = fileURLToPath(new URL("../src", import.meta.url));
const browserDir = join(srcDir, "browser");

const sources = [
  readFileSync(join(srcDir, "browser.ts"), "utf-8"),
  ...readdirSync(browserDir, { recursive: true, encoding: "utf-8" })
    .filter((file) => file.endsWith(".ts"))
    .map((file) => readFileSync(join(browserDir, file), "utf-8")),
];

const FUNCTIONS = [
  "crosshairShapes",
  "crosshairCodeToPrimary",
  "crosshairProfileFromTemplate",
  "keybindCombo",
  "keybindSlot",
  "indexKeybindsBySlot",
  "keybindDiffers",
  "countDifferingKeybinds",
  "humanizeAction",
  "preferredPresence",
];

describe("browser entry", () => {
  it("has no Node builtins, Buffer, require or imports from outside its own files", () => {
    expect(sources.length).toBeGreaterThan(1);
    for (const source of sources) {
      expect(source).not.toContain('from "node:');
      expect(source).not.toContain("Buffer");
      expect(source).not.toContain("require(");
      expect(source).not.toMatch(/(from|import\()\s*["']\.\.\//);
    }
  });

  it("exports the public functions", () => {
    const exported: Record<string, unknown> = { ...browser };
    for (const name of FUNCTIONS) {
      expect(typeof exported[name], name).toBe("function");
    }
  });
});
