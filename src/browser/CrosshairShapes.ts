/**
 * The rectangles of a VALORANT crosshair from a profile's `primary` block, in game pixels around the centre.
 * A still approximation: the game also scales with resolution and widens lines with movement and firing error.
 */

export type Rgba = { r: number; g: number; b: number; a: number };

export type CrosshairRect = {
  x: number;
  y: number;
  width: number;
  height: number;
  opacity: number;
};

export type CrosshairShapes = {
  color: string;
  outline: { color: string; thickness: number; opacity: number } | null;
  rects: CrosshairRect[];
};

type Lines = {
  bShowLines?: boolean;
  lineThickness?: number;
  lineLength?: number;
  lineLengthVertical?: number;
  bAllowVertScaling?: boolean;
  lineOffset?: number;
  opacity?: number;
};

type Primary = {
  color?: Rgba;
  colorCustom?: Rgba;
  bUseCustomColor?: boolean;
  bHasOutline?: boolean;
  outlineThickness?: number;
  outlineColor?: Rgba;
  outlineOpacity?: number;
  bDisplayCenterDot?: boolean;
  centerDotSize?: number;
  centerDotOpacity?: number;
  bHideCrosshair?: boolean;
  innerLines?: Lines;
  outerLines?: Lines;
};

const num = (value: unknown, fallback: number): number =>
  typeof value === "number" && Number.isFinite(value) ? value : fallback;

const css = (c: Rgba | undefined, fallback: string): string =>
  c ? `rgb(${num(c.r, 255)}, ${num(c.g, 255)}, ${num(c.b, 255)})` : fallback;

function lineRects(lines: Lines | undefined): CrosshairRect[] {
  if (!lines?.bShowLines) return [];
  const thickness = Math.max(0, num(lines.lineThickness, 0));
  const length = Math.max(0, num(lines.lineLength, 0));
  const vertical = lines.bAllowVertScaling
    ? Math.max(0, num(lines.lineLengthVertical, length))
    : length;
  const offset = Math.max(0, num(lines.lineOffset, 0));
  const opacity = num(lines.opacity, 1);
  if (thickness === 0) return [];
  const half = thickness / 2;
  return [
    length > 0 && { x: offset, y: -half, width: length, height: thickness },
    length > 0 && {
      x: -offset - length,
      y: -half,
      width: length,
      height: thickness,
    },
    vertical > 0 && { x: -half, y: offset, width: thickness, height: vertical },
    vertical > 0 && {
      x: -half,
      y: -offset - vertical,
      width: thickness,
      height: vertical,
    },
  ]
    .filter((rect): rect is Omit<CrosshairRect, "opacity"> => Boolean(rect))
    .map((rect) => ({ ...rect, opacity }));
}

export function crosshairShapes(profile: Record<string, unknown>): CrosshairShapes {
  const primary = (profile.primary ?? {}) as Primary;
  const color = css(
    primary.bUseCustomColor ? primary.colorCustom : primary.color,
    "rgb(255, 255, 255)",
  );
  if (primary.bHideCrosshair) return { color, outline: null, rects: [] };

  const rects: CrosshairRect[] = [];
  if (primary.bDisplayCenterDot) {
    const size = Math.max(1, num(primary.centerDotSize, 1)) * 2;
    rects.push({
      x: -size / 2,
      y: -size / 2,
      width: size,
      height: size,
      opacity: num(primary.centerDotOpacity, 1),
    });
  }
  rects.push(...lineRects(primary.innerLines), ...lineRects(primary.outerLines));

  const outline = primary.bHasOutline
    ? {
        color: css(primary.outlineColor, "rgb(0, 0, 0)"),
        thickness: Math.max(0, num(primary.outlineThickness, 1)),
        opacity: num(primary.outlineOpacity, 0.5),
      }
    : null;

  return { color, outline, rects };
}
