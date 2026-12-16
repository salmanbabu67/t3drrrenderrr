import { describe, expect, it } from "vitest";

import { panelFormats } from "@/data/panels";
import { applyChange, normalizeConfig, parseDesign, serializeDesign } from "@/lib/configurator/config";
import { computeLayout, countPanels, decodePainted, encodePainted, placementPolygon } from "@/lib/configurator/layout";
import { summaryLines } from "@/lib/configurator/summary";

const format = (id: string) => {
  const found = panelFormats.find((f) => f.id === id);
  if (!found) throw new Error(id);
  return found;
};
const grid = { layout: "grid", orientation: "vertical" } as const;

describe("wall layout", () => {
  it("fills a wall that is an exact multiple of Palazzo with whole panels", () => {
    const layout = computeLayout(format("palazzo"), { ...grid, widthMm: 2880, heightMm: 2304 });
    expect(countPanels(layout, new Set()).main).toEqual({ total: 20, cut: 0 });
  });

  it("counts cut edge pieces as panels on the default 3000 x 2700 wall", () => {
    const layout = computeLayout(format("palazzo"), { ...grid, widthMm: 3000, heightMm: 2700 });
    expect(countPanels(layout, new Set()).main).toEqual({ total: 30, cut: 10 });
  });

  it("shifts every other row by half a panel in half-offset", () => {
    const layout = computeLayout(format("chic"), { layout: "offset", orientation: "vertical", widthMm: 370, heightMm: 766 });
    expect(countPanels(layout, new Set()).main).toEqual({ total: 5, cut: 2 });
  });

  it("turns rectangles on their side for horizontal orientation", () => {
    const layout = computeLayout(format("chic"), { layout: "grid", orientation: "horizontal", widthMm: 766, heightMm: 370 });
    expect(countPanels(layout, new Set()).main).toEqual({ total: 4, cut: 0 });
  });

  it("tiles Trapez in pairs that each fill 563 x 558", () => {
    const layout = computeLayout(format("trapez"), { ...grid, widthMm: 1126, heightMm: 1116 });
    expect(countPanels(layout, new Set()).main).toEqual({ total: 8, cut: 0 });
    const xs = layout.placements.slice(0, 2).flatMap((p) => placementPolygon(layout.quad, p).map((pt) => Math.round(pt[0]) + 0));
    expect([Math.min(...xs), Math.max(...xs)]).toEqual([0, 563]);
  });

  it("tiles Trapez pairs on their side for horizontal orientation", () => {
    const layout = computeLayout(format("trapez"), { layout: "grid", orientation: "horizontal", widthMm: 1116, heightMm: 1126 });
    expect(countPanels(layout, new Set()).main).toEqual({ total: 8, cut: 0 });
  });

  it("counts painted panels under the accent finish", () => {
    const layout = computeLayout(format("palazzo"), { ...grid, widthMm: 2880, heightMm: 2304 });
    const counts = countPanels(layout, new Set([0, 7]));
    expect([counts.main.total, counts.accent.total]).toEqual([18, 2]);
  });

  it("keeps painted panels through the link encoding", () => {
    const painted = new Set([0, 5, 6, 41, 300]);
    expect([...decodePainted(encodePainted(painted), 400)].sort((a, b) => a - b)).toEqual([0, 5, 6, 41, 300]);
    expect(decodePainted(encodePainted(painted), 100).has(300)).toBe(false);
  });
});

describe("configurator choices", () => {
  it("starts at 3000 x 2700 and keeps wall sizes between 500 and 10000", () => {
    const base = normalizeConfig({});
    expect([base.widthMm, base.heightMm]).toEqual([3000, 2700]);
    const clamped = normalizeConfig({ width: 120, height: 25000 });
    expect([clamped.widthMm, clamped.heightMm]).toEqual([500, 10000]);
  });

  it("refuses finishes that have no sample photo", () => {
    expect(normalizeConfig({ finish: "black" }).finish).not.toBe("black");
    expect(normalizeConfig({ finish: "tan", accent: "mahogany" }).accent).toBeNull();
    expect(normalizeConfig({ finish: "bark" }).finish).toBe("bark");
  });

  it("allows half-offset for rectangles only", () => {
    expect(normalizeConfig({ format: "grande", layout: "offset" }).layout).toBe("offset");
    expect(normalizeConfig({ format: "trapez", layout: "offset" }).layout).toBe("grid");
  });

  it("offers only Model 1 for Grande and Palazzo until drawings arrive", () => {
    expect(normalizeConfig({ format: "grande", model: 2 }).model).toBe(1);
    expect(format("palazzo").modelList.map((m) => m.available)).toEqual([true, false, false]);
  });

  it("clears painted panels when the layout changes, and keeps them otherwise", () => {
    const start = normalizeConfig({ accent: "nublue", painted: "bD" });
    expect(applyChange(start, { profile: "3d" }).painted).toBe("bD");
    expect(applyChange(start, { widthMm: 4000 }).painted).toBe("");
    expect(applyChange(start, { accent: null }).painted).toBe("");
  });

  it("carries a design to the contact form and back", () => {
    const config = normalizeConfig({ format: "grande", profile: "3d", finish: "bark", width: 4200, accent: "cream", painted: "bD" });
    expect(parseDesign(serializeDesign(config))).toEqual(config);
  });

  it("summarises format, profile, finish, wall size and panel counts per finish", () => {
    const config = normalizeConfig({ format: "palazzo", profile: "3d", finish: "bark", accent: "cream", painted: encodePainted(new Set([0, 1])) });
    const text = summaryLines(config).map((l) => `${l.label}: ${l.value}`);
    expect(text).toContain("Format: Palazzo, 576 × 576 mm, Model 1");
    expect(text).toContain("Profile: 3-D, 21 mm");
    expect(text).toContain("Finish: Bark (Solid)");
    expect(text).toContain("Wall size: 3000 × 2700 mm");
    expect(text).toContain("Panels in Bark: approx. 28 panels, including 10 cut at the wall edges");
    expect(text).toContain("Panels in Cream (accent): approx. 2 panels");
  });
});
