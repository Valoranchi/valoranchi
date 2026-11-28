import { describe, expect, it } from "vitest";

import {
  crosshairCodeToPrimary,
  crosshairProfileFromTemplate,
  crosshairShapes,
} from "../src/browser.js";

describe("crosshairCodeToPrimary", () => {
  it("decodes a cyan primary crosshair without outline and with custom inner lines", () => {
    const primary = crosshairCodeToPrimary("0;P;c;5;h;0;0l;4;0o;2;0a;1;0f;0;1b;0");

    expect(primary.color).toEqual({ r: 0, g: 255, b: 255, a: 255 });
    expect(primary.bUseCustomColor).toBe(false);
    expect(primary.bHasOutline).toBe(false);
    expect(primary.innerLines).toMatchObject({
      bShowLines: true,
      lineLength: 4,
      lineOffset: 2,
      opacity: 1,
      lineThickness: 2,
      bShowShootingError: false,
    });
    expect(primary.outerLines).toMatchObject({ bShowLines: false });
  });

  it("decodes custom hex colours with or without an explicit alpha byte", () => {
    const withAlpha = crosshairCodeToPrimary("0;P;c;8;b;1;u;FF99FFFF");
    expect(withAlpha.bUseCustomColor).toBe(true);
    expect(withAlpha.color).toEqual({ r: 255, g: 255, b: 255, a: 255 });
    expect(withAlpha.colorCustom).toEqual({ r: 255, g: 153, b: 255, a: 255 });

    const sixDigit = crosshairCodeToPrimary("0;P;c;8;u;00FFFF");
    expect(sixDigit.bUseCustomColor).toBe(true);
    expect(sixDigit.colorCustom).toEqual({ r: 0, g: 255, b: 255, a: 255 });
  });

  it("ignores missing values, non-finite numbers, header keys and non-primary sections", () => {
    const clean = crosshairCodeToPrimary("0;P;c;5;0l;4");
    const noisy = crosshairCodeToPrimary("0;s;1;P;c;5;0l;4;0t;NaN;0o;;S;c;7;s;0.7;A;c;2;d");
    expect(noisy).toEqual(clean);
  });
});

describe("crosshairProfileFromTemplate", () => {
  it("merges primary onto a template without inventing keys or touching aDS and sniper", () => {
    const primary = crosshairCodeToPrimary("0;P;c;5;h;0;0l;4;0o;2;0a;1;0f;0;1b;0");
    const template = {
      profileName: "Old Name",
      unknownTopKey: "keep-top",
      bUsePrimaryCrosshairForADS: false,
      aDS: { keepAds: true },
      sniper: { keepSniper: true },
      primary: {
        color: { r: 255, g: 255, b: 255, a: 255 },
        bHasOutline: true,
        unknownPrimaryKey: "keep-primary",
        innerLines: {
          lineLength: 6,
          lineOffset: 3,
          bShowMinError: false,
        },
      },
    };

    const built = crosshairProfileFromTemplate(primary, "TenZ", template);
    const builtPrimary = built.primary as Record<string, unknown>;

    expect(built.profileName).toBe("TenZ");
    expect(built.unknownTopKey).toBe("keep-top");
    expect(built.bUsePrimaryCrosshairForADS).toBe(true);
    expect(built.aDS).toEqual({ keepAds: true });
    expect(built.sniper).toEqual({ keepSniper: true });
    expect(builtPrimary.unknownPrimaryKey).toBe("keep-primary");
    expect(builtPrimary.color).toEqual({ r: 0, g: 255, b: 255, a: 255 });
    expect(builtPrimary.bHasOutline).toBe(false);
    expect("bHideCrosshair" in builtPrimary).toBe(false);
    expect("outerLines" in builtPrimary).toBe(false);
    expect(builtPrimary.innerLines).toEqual({
      lineLength: 4,
      lineOffset: 2,
      bShowMinError: false,
    });
  });
});

describe("crosshairShapes", () => {
  const white = { r: 255, g: 255, b: 255, a: 255 };

  it("draws a centre dot and the four inner lines around it", () => {
    const shapes = crosshairShapes({
      primary: {
        color: white,
        bDisplayCenterDot: true,
        centerDotSize: 2,
        centerDotOpacity: 1,
        innerLines: {
          bShowLines: true,
          lineThickness: 2,
          lineLength: 6,
          lineOffset: 3,
          opacity: 0.8,
        },
        outerLines: {
          bShowLines: false,
          lineThickness: 2,
          lineLength: 2,
          lineOffset: 10,
        },
      },
    });
    expect(shapes.color).toBe("rgb(255, 255, 255)");
    expect(shapes.rects).toHaveLength(5);
    expect(shapes.rects[0]).toEqual({
      x: -2,
      y: -2,
      width: 4,
      height: 4,
      opacity: 1,
    });
    expect(shapes.rects[1]).toEqual({
      x: 3,
      y: -1,
      width: 6,
      height: 2,
      opacity: 0.8,
    });
  });

  it("uses the custom colour only when the profile says so, and draws nothing when hidden", () => {
    const custom = { r: 10, g: 20, b: 30, a: 255 };
    expect(
      crosshairShapes({
        primary: { color: white, colorCustom: custom, bUseCustomColor: true },
      }).color,
    ).toBe("rgb(10, 20, 30)");
    expect(
      crosshairShapes({
        primary: { bHideCrosshair: true, bDisplayCenterDot: true },
      }).rects,
    ).toEqual([]);
  });

  it("skips lines with zero length and survives a profile without a primary block", () => {
    const shapes = crosshairShapes({
      primary: {
        outerLines: {
          bShowLines: true,
          lineThickness: 5,
          lineLength: 0,
          lineOffset: 9,
        },
      },
    });
    expect(shapes.rects).toEqual([]);
    expect(crosshairShapes({}).rects).toEqual([]);
  });
});
