import type { Rgba } from "./CrosshairShapes.js";

const WHITE: Rgba = { r: 255, g: 255, b: 255, a: 255 };
const BLACK: Rgba = { r: 0, g: 0, b: 0, a: 255 };

const PRESET_COLORS: Record<number, Rgba> = {
  0: { r: 255, g: 255, b: 255, a: 255 },
  1: { r: 0, g: 255, b: 0, a: 255 },
  2: { r: 127, g: 255, b: 0, a: 255 },
  3: { r: 223, g: 255, b: 0, a: 255 },
  4: { r: 255, g: 255, b: 0, a: 255 },
  5: { r: 0, g: 255, b: 255, a: 255 },
  6: { r: 255, g: 0, b: 255, a: 255 },
  7: { r: 255, g: 0, b: 0, a: 255 },
};

type LineSettings = {
  bShowLines: boolean;
  lineThickness: number;
  lineLength: number;
  lineLengthVertical: number;
  bAllowVertScaling: boolean;
  lineOffset: number;
  opacity: number;
  bShowMovementError: boolean;
  bShowShootingError: boolean;
  movementErrorScale: number;
  firingErrorScale: number;
};

function parseHexColor(raw: string): Rgba | null {
  const trimmed = raw.trim();
  if (!/^[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(trimmed)) return null;
  const r = Number.parseInt(trimmed.slice(0, 2), 16);
  const g = Number.parseInt(trimmed.slice(2, 4), 16);
  const b = Number.parseInt(trimmed.slice(4, 6), 16);
  const a = trimmed.length === 8 ? Number.parseInt(trimmed.slice(6, 8), 16) : 255;
  return { r, g, b, a };
}

function applyLineKey(lines: LineSettings, suffix: string, value: number): void {
  switch (suffix) {
    case "b":
      lines.bShowLines = value !== 0;
      break;
    case "t":
      lines.lineThickness = value;
      break;
    case "l":
      lines.lineLength = value;
      break;
    case "v":
      lines.lineLengthVertical = value;
      break;
    case "g":
      lines.bAllowVertScaling = value === 1;
      break;
    case "o":
      lines.lineOffset = value;
      break;
    case "a":
      lines.opacity = value;
      break;
    case "m":
      lines.bShowMovementError = value === 1;
      break;
    case "f":
      lines.bShowShootingError = value !== 0;
      break;
    case "s":
      lines.movementErrorScale = value;
      break;
    case "e":
      lines.firingErrorScale = value;
      break;
  }
}

/** Decodes the primary section (`P`) of a crosshair share code into a profile's `primary` block. */
export function crosshairCodeToPrimary(code: string): Record<string, unknown> {
  let colorPreset = 0;
  let customColor: Rgba = { ...WHITE };
  let useCustom = 0;
  let bHasOutline = true;
  let outlineThickness = 1;
  let outlineOpacity = 0.5;
  let bDisplayCenterDot = false;
  let centerDotSize = 2;
  let centerDotOpacity = 1;

  const innerLines: LineSettings = {
    bShowLines: true,
    lineThickness: 2,
    lineLength: 6,
    lineLengthVertical: 6,
    bAllowVertScaling: false,
    lineOffset: 3,
    opacity: 0.8,
    bShowMovementError: false,
    bShowShootingError: true,
    movementErrorScale: 1,
    firingErrorScale: 1,
  };

  const outerLines: LineSettings = {
    bShowLines: true,
    lineThickness: 2,
    lineLength: 2,
    lineLengthVertical: 2,
    bAllowVertScaling: false,
    lineOffset: 10,
    opacity: 0.35,
    bShowMovementError: true,
    bShowShootingError: true,
    movementErrorScale: 1,
    firingErrorScale: 1,
  };

  const tokens = code.trim().split(";");
  let section = "";
  let i = 1;

  while (i < tokens.length) {
    const token = tokens[i];
    if (token === "P" || token === "A" || token === "S") {
      section = token;
      i += 1;
      continue;
    }

    const rawValue = tokens[i + 1];
    if (rawValue === "P" || rawValue === "A" || rawValue === "S") {
      i += 1;
      continue;
    }
    i += 2;

    if (section !== "P" || !token || rawValue === undefined) {
      continue;
    }

    if (token === "u") {
      const parsed = parseHexColor(rawValue);
      if (parsed) customColor = parsed;
      continue;
    }

    if (rawValue.trim() === "") continue;
    const num = Number(rawValue);
    if (!Number.isFinite(num)) continue;

    if (token.startsWith("0") && token.length === 2) {
      applyLineKey(innerLines, token[1], num);
      continue;
    }
    if (token.startsWith("1") && token.length === 2) {
      applyLineKey(outerLines, token[1], num);
      continue;
    }

    switch (token) {
      case "c":
        colorPreset = num;
        break;
      case "b":
        useCustom = num;
        break;
      case "h":
        bHasOutline = num !== 0;
        break;
      case "t":
        outlineThickness = num;
        break;
      case "o":
        outlineOpacity = num;
        break;
      case "d":
        bDisplayCenterDot = num !== 0;
        break;
      case "z":
        centerDotSize = num;
        break;
      case "a":
        centerDotOpacity = num;
        break;
    }
  }

  const bUseCustomColor = colorPreset === 8 || useCustom === 1;
  const color = bUseCustomColor ? { ...WHITE } : { ...(PRESET_COLORS[colorPreset] ?? WHITE) };

  return {
    color,
    colorCustom: customColor,
    bUseCustomColor,
    bHasOutline,
    outlineThickness,
    outlineColor: { ...BLACK },
    outlineOpacity,
    bDisplayCenterDot,
    centerDotSize,
    centerDotOpacity,
    bHideCrosshair: false,
    innerLines,
    outerLines,
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function mergeExistingKeys(
  target: Record<string, unknown>,
  source: Record<string, unknown>,
): Record<string, unknown> {
  const result: Record<string, unknown> = { ...target };
  for (const [key, value] of Object.entries(source)) {
    if (!(key in target)) continue;
    if (
      (key === "innerLines" || key === "outerLines") &&
      isPlainObject(target[key]) &&
      isPlainObject(value)
    ) {
      result[key] = mergeExistingKeys(target[key], value);
    } else if (isPlainObject(value)) {
      result[key] = { ...value };
    } else {
      result[key] = value;
    }
  }
  return result;
}

/**
 * Builds a full profile by merging `primary` into an account's existing `template`,
 * writing only the keys the template already carries.
 */
export function crosshairProfileFromTemplate(
  primary: Record<string, unknown>,
  name: string,
  template: Record<string, unknown>,
): Record<string, unknown> {
  const result: Record<string, unknown> = {
    ...template,
    profileName: name,
  };

  if ("bUsePrimaryCrosshairForADS" in template) {
    result.bUsePrimaryCrosshairForADS = true;
  }

  if ("primary" in template && isPlainObject(template.primary)) {
    result.primary = mergeExistingKeys(template.primary, primary);
  }

  return result;
}
