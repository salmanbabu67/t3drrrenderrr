// The visitor's choices: read from the link, checked against the product data, written back to the link.
import { configuratorDefaults as defaults, flexSurfaces, wallLimits } from "@/data/configurator";
import { findFinish, finishes, hasSample } from "@/data/finishes";
import { panelFormats, type PanelFormat } from "@/data/panels";

import { isRectangle, isSquare } from "./layout";

export type Product = "panels" | "flex";
export type ProfileId = "regular" | "3d";
export type LayoutId = "grid" | "offset";
export type Orientation = "vertical" | "horizontal";
export type SurfaceId = (typeof flexSurfaces)[number]["id"];

export interface WallConfig {
  product: Product;
  format: string;
  model: number;
  profile: ProfileId;
  finish: string;
  layout: LayoutId;
  orientation: Orientation;
  widthMm: number;
  heightMm: number;
  /** Second finish for painted panels, or null when accent mode is off. */
  accent: string | null;
  /** Painted panels, encoded (see layout.ts). */
  painted: string;
  room: boolean;
  surface: SurfaceId;
}

/** What the link carries. Every key is optional; defaults are left out. */
export interface ConfigSearch {
  product?: string;
  format?: string;
  model?: number;
  profile?: string;
  finish?: string;
  layout?: string;
  orientation?: string;
  width?: number;
  height?: number;
  accent?: string;
  painted?: string;
  room?: string;
  surface?: string;
}

const TEXT_KEYS = ["product", "format", "profile", "finish", "layout", "orientation", "accent", "painted", "room", "surface"] as const;
const NUMBER_KEYS = ["model", "width", "height"] as const;

/** Keeps only well-typed values from raw link parameters. */
export function parseConfigSearch(raw: Record<string, unknown>): ConfigSearch {
  const out: ConfigSearch = {};
  for (const key of TEXT_KEYS) {
    const value = raw[key];
    if (typeof value === "string" && value.length > 0 && value.length <= 400) out[key] = value;
    else if (typeof value === "number" && Number.isFinite(value)) out[key] = String(value);
  }
  for (const key of NUMBER_KEYS) {
    const value = typeof raw[key] === "string" ? Number(raw[key]) : raw[key];
    if (typeof value === "number" && Number.isFinite(value)) out[key] = value;
  }
  return out;
}

export function findFormat(id: string): PanelFormat {
  const format = panelFormats.find((f) => f.id === id) ?? panelFormats[0];
  if (!format) throw new Error("No panel formats are defined");
  return format;
}

function selectableFinish(id: string | undefined): string | null {
  const finish = findFinish(id ?? null);
  return finish && hasSample(finish) ? finish.id : null;
}

export function clampWallMm(value: number | undefined, fallback: number): number {
  if (value === undefined || !Number.isFinite(value)) return fallback;
  return Math.min(wallLimits.maxMm, Math.max(wallLimits.minMm, Math.round(value)));
}

export function normalizeConfig(search: ConfigSearch): WallConfig {
  const format = findFormat(search.format ?? defaults.format);
  const model = format.modelList.find((m) => m.id === search.model && m.available)?.id ?? defaults.model;
  const finish =
    selectableFinish(search.finish) ??
    selectableFinish(defaults.finish) ??
    finishes.find(hasSample)?.id ??
    defaults.finish;
  const accentId = selectableFinish(search.accent);
  const accent = accentId && accentId !== finish ? accentId : null;
  const surface = flexSurfaces.find((s) => s.id === search.surface)?.id ?? defaults.surface;
  return {
    product: search.product === "flex" ? "flex" : "panels",
    format: format.id,
    model,
    profile: search.profile === "3d" ? "3d" : "regular",
    finish,
    layout: search.layout === "offset" && isRectangle(format) ? "offset" : "grid",
    orientation: search.orientation === "horizontal" && !isSquare(format) ? "horizontal" : "vertical",
    widthMm: clampWallMm(search.width, wallLimits.defaultWidthMm),
    heightMm: clampWallMm(search.height, wallLimits.defaultHeightMm),
    accent,
    painted: accent ? (search.painted ?? "") : "",
    room: search.room !== "off",
    surface,
  };
}

export function configToSearch(config: WallConfig): ConfigSearch {
  const out: ConfigSearch = {};
  if (config.product !== defaults.product) out.product = config.product;
  if (config.format !== defaults.format) out.format = config.format;
  if (config.model !== defaults.model) out.model = config.model;
  if (config.profile !== defaults.profile) out.profile = config.profile;
  if (config.finish !== defaults.finish) out.finish = config.finish;
  if (config.layout !== defaults.layout) out.layout = config.layout;
  if (config.orientation !== defaults.orientation) out.orientation = config.orientation;
  if (config.widthMm !== wallLimits.defaultWidthMm) out.width = config.widthMm;
  if (config.heightMm !== wallLimits.defaultHeightMm) out.height = config.heightMm;
  if (config.accent) out.accent = config.accent;
  if (config.accent && config.painted) out.painted = config.painted;
  if (!config.room) out.room = "off";
  if (config.surface !== defaults.surface) out.surface = config.surface;
  return out;
}

/** Choices that move panels around; changing one clears the painted panels. */
const LAYOUT_KEYS = ["format", "layout", "orientation", "widthMm", "heightMm"] as const;

export function applyChange(config: WallConfig, patch: Partial<WallConfig>): WallConfig {
  const merged = { ...config, ...patch };
  const next = normalizeConfig({
    product: merged.product,
    format: merged.format,
    model: merged.model,
    profile: merged.profile,
    finish: merged.finish,
    layout: merged.layout,
    orientation: merged.orientation,
    width: merged.widthMm,
    height: merged.heightMm,
    room: merged.room ? "on" : "off",
    surface: merged.surface,
    ...(merged.accent ? { accent: merged.accent } : {}),
    ...(merged.painted ? { painted: merged.painted } : {}),
  });
  if (LAYOUT_KEYS.some((key) => next[key] !== config[key])) next.painted = "";
  return next;
}

/** One short string for carrying a design to the contact form. */
export function serializeDesign(config: WallConfig): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(configToSearch(config))) params.set(key, String(value));
  return params.toString() || "default";
}

export function parseDesign(design: string): WallConfig {
  return normalizeConfig(parseConfigSearch(Object.fromEntries(new URLSearchParams(design))));
}
