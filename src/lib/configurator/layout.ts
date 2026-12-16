// Pure wall layout maths for the configurator. All values are millimetres, y points up,
// and the wall's origin is its bottom-left corner.
import type { PanelFormat } from "@/data/panels";

export type Pt = readonly [number, number];
/** Panel outline as bottom-left, bottom-right, top-right, top-left. */
export type Quad = readonly [Pt, Pt, Pt, Pt];

export interface Placement {
  /** Where the panel's own bottom-left origin sits on the wall. */
  x: number;
  y: number;
  /** Rotation about that origin, in radians. */
  rot: number;
  /** True when the wall edge cuts the panel. */
  cut: boolean;
}

export interface WallLayout {
  widthMm: number;
  heightMm: number;
  quad: Quad;
  placements: readonly Placement[];
}

export interface LayoutOptions {
  layout: "grid" | "offset";
  orientation: "vertical" | "horizontal";
  widthMm: number;
  heightMm: number;
}

const EPS = 0.01;

export function panelQuad(format: PanelFormat): Quad {
  const h = format.heightMm;
  const at = (i: number): Pt => {
    const p = format.outline[i] ?? [0, 0];
    return [p[0], h - p[1]];
  };
  // Outlines are stored top-left, top-right, bottom-right, bottom-left, measured from the top.
  return [at(3), at(2), at(1), at(0)];
}

export function isRectangle(format: PanelFormat): boolean {
  const [bl, br, tr, tl] = panelQuad(format);
  return bl[0] === tl[0] && br[0] === tr[0] && bl[1] === br[1] && tl[1] === tr[1];
}

export function isSquare(format: PanelFormat): boolean {
  return isRectangle(format) && format.widthMm === format.heightMm;
}

export function placementPolygon(quad: Quad, p: Placement): Pt[] {
  const c = Math.cos(p.rot);
  const s = Math.sin(p.rot);
  return quad.map(([px, py]) => [p.x + px * c - py * s, p.y + px * s + py * c] as const);
}

function polygonArea(poly: readonly Pt[]): number {
  let sum = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    if (a && b) sum += a[0] * b[1] - b[0] * a[1];
  }
  return Math.abs(sum) / 2;
}

/** Sutherland–Hodgman clip of a convex polygon to the wall rectangle. */
export function clipToWall(poly: readonly Pt[], width: number, height: number): Pt[] {
  const edges: { inside: (p: Pt) => boolean; cross: (a: Pt, b: Pt) => Pt }[] = [
    { inside: (p) => p[0] >= 0, cross: (a, b) => [0, a[1] + ((b[1] - a[1]) * (0 - a[0])) / (b[0] - a[0])] },
    { inside: (p) => p[0] <= width, cross: (a, b) => [width, a[1] + ((b[1] - a[1]) * (width - a[0])) / (b[0] - a[0])] },
    { inside: (p) => p[1] >= 0, cross: (a, b) => [a[0] + ((b[0] - a[0]) * (0 - a[1])) / (b[1] - a[1]), 0] },
    { inside: (p) => p[1] <= height, cross: (a, b) => [a[0] + ((b[0] - a[0]) * (height - a[1])) / (b[1] - a[1]), height] },
  ];
  let out: Pt[] = [...poly];
  for (const edge of edges) {
    const input = out;
    out = [];
    for (let i = 0; i < input.length; i++) {
      const cur = input[i];
      const prev = input[(i + input.length - 1) % input.length];
      if (!cur || !prev) continue;
      const curIn = edge.inside(cur);
      const prevIn = edge.inside(prev);
      if (curIn !== prevIn) out.push(edge.cross(prev, cur));
      if (curIn) out.push(cur);
    }
  }
  return out;
}

export function computeLayout(format: PanelFormat, options: LayoutOptions): WallLayout {
  const { widthMm: W, heightMm: H } = options;
  const quad = panelQuad(format);
  const candidates: { x: number; y: number; rot: number }[] = [];

  if (isRectangle(format)) {
    const horizontal = options.orientation === "horizontal";
    const cw = horizontal ? format.heightMm : format.widthMm;
    const ch = horizontal ? format.widthMm : format.heightMm;
    for (let row = 0; row * ch < H - EPS; row++) {
      const start = options.layout === "offset" && row % 2 === 1 ? -cw / 2 : 0;
      for (let x = start; x < W - EPS; x += cw) {
        candidates.push(
          horizontal ? { x: x + cw, y: row * ch, rot: Math.PI / 2 } : { x, y: row * ch, rot: 0 },
        );
      }
    }
  } else {
    // Trapez: tiled in pairs, the second panel turned 180°, so each pair fills a rectangle.
    const [bl, br, tr, tl] = quad;
    const bottom = br[0] - bl[0];
    const top = tr[0] - tl[0];
    const cw = bottom + top;
    const ch = format.heightMm;
    const horizontal = options.orientation === "horizontal";
    // Horizontal: lay the pattern out on a wall turned a quarter turn, then turn it back.
    const vw = horizontal ? H : W;
    const vh = horizontal ? W : H;
    const startY = horizontal ? vh - Math.ceil((vh - EPS) / ch) * ch : 0;
    for (let y = startY; y < vh - EPS; y += ch) {
      for (let x = 0; x < vw - EPS; x += cw) {
        for (const p of [
          { x: x + top, y, rot: 0 },
          { x: x + bottom, y: y + ch, rot: Math.PI },
        ]) {
          candidates.push(horizontal ? { x: W - p.y, y: p.x, rot: p.rot + Math.PI / 2 } : p);
        }
      }
    }
  }

  const full = polygonArea(quad);
  const placements: Placement[] = [];
  for (const candidate of candidates) {
    const visible = polygonArea(clipToWall(placementPolygon(quad, { ...candidate, cut: false }), W, H));
    if (visible < 1) continue; // slivers under 1 mm² are not panels
    placements.push({ ...candidate, cut: visible < full - 1 });
  }
  return { widthMm: W, heightMm: H, quad, placements };
}

export interface FinishCount {
  total: number;
  cut: number;
}

/** Panels needed per finish. A cut edge piece counts as one panel. */
export function countPanels(
  layout: WallLayout,
  painted: ReadonlySet<number>,
): { main: FinishCount; accent: FinishCount } {
  const main = { total: 0, cut: 0 };
  const accent = { total: 0, cut: 0 };
  layout.placements.forEach((placement, index) => {
    const bucket = painted.has(index) ? accent : main;
    bucket.total += 1;
    if (placement.cut) bucket.cut += 1;
  });
  return { main, accent };
}

/** Index of the panel under a wall point, or -1. */
export function panelAt(layout: WallLayout, x: number, y: number): number {
  for (let i = 0; i < layout.placements.length; i++) {
    const placement = layout.placements[i];
    if (!placement) continue;
    const poly = placementPolygon(layout.quad, placement);
    let inside = true;
    let sign = 0;
    for (let k = 0; k < poly.length; k++) {
      const a = poly[k];
      const b = poly[(k + 1) % poly.length];
      if (!a || !b) continue;
      const cross = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
      if (Math.abs(cross) < 1e-9) continue;
      const s = Math.sign(cross);
      if (sign === 0) sign = s;
      else if (s !== sign) {
        inside = false;
        break;
      }
    }
    if (inside) return i;
  }
  return -1;
}

// Painted panels travel in the link as a bit per panel, six bits per character.
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const PREFIX = "b";

export function encodePainted(painted: ReadonlySet<number>): string {
  let max = -1;
  for (const index of painted) if (index > max) max = index;
  if (max < 0) return "";
  const groups = new Array<number>(Math.floor(max / 6) + 1).fill(0);
  for (const index of painted) {
    const g = Math.floor(index / 6);
    groups[g] = (groups[g] ?? 0) | (1 << (index % 6));
  }
  return PREFIX + groups.map((g) => ALPHABET[g] ?? "A").join("");
}

export function decodePainted(text: string, panelCount: number): Set<number> {
  const painted = new Set<number>();
  if (!text.startsWith(PREFIX)) return painted;
  for (let g = 0; g < text.length - 1; g++) {
    const value = ALPHABET.indexOf(text[g + 1] ?? "");
    if (value < 0) continue;
    for (let bit = 0; bit < 6; bit++) {
      const index = g * 6 + bit;
      if (value & (1 << bit) && index < panelCount) painted.add(index);
    }
  }
  return painted;
}
