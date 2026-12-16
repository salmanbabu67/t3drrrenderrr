import { describe, expect, it } from "vitest";

import { filterFinishes } from "@/data/finishes";
import { flex } from "@/data/flex";
import { panelFormats, panelProfiles } from "@/data/panels";

describe("finish filters", () => {
  it("returns the seven Solid finishes", () => {
    expect(filterFinishes("Solid").map((f) => f.name)).toEqual([
      "Nublue",
      "Cream",
      "Chestnut",
      "Tan",
      "Bark",
      "Black",
      "Bordeaux",
    ]);
  });

  it("returns the three Fusion finishes", () => {
    expect(filterFinishes("Fusion").map((f) => f.name)).toEqual([
      "Mahogany",
      "Blueberry",
      "Matte Caramel Latte",
    ]);
  });

  it("returns the three Exotic finishes", () => {
    expect(filterFinishes("Exotic").map((f) => f.name)).toEqual([
      "Croco Fawn",
      "Croco Black",
      "Metallic Carbide",
    ]);
  });

  it("returns all thirteen finishes with no filter", () => {
    expect(filterFinishes(null)).toHaveLength(13);
  });
});

describe("product formats", () => {
  it("lists the four panel formats with their sizes and model counts", () => {
    expect(panelFormats.map((f) => [f.name, f.widthMm, f.heightMm, f.models])).toEqual([
      ["Chic", 185, 383, 1],
      ["Trapez", 375, 558, 1],
      ["Grande", 461, 577, 3],
      ["Palazzo", 576, 576, 3],
    ]);
  });

  it("draws Trapez with a 188 mm top edge and a vertical right side", () => {
    const trapez = panelFormats.find((f) => f.id === "trapez");
    const [topLeft, topRight, bottomRight] = trapez?.outline ?? [];
    expect((topRight?.[0] ?? 0) - (topLeft?.[0] ?? 0)).toBe(188);
    expect(topRight?.[0]).toBe(bottomRight?.[0]);
  });

  it("has Regular at 8 mm and 3-D at 21 mm", () => {
    expect(panelProfiles.map((p) => [p.name, p.thicknessMm])).toEqual([
      ["Regular", 8],
      ["3-D", 21],
    ]);
  });

  it("has Flex at 508 x 2348 mm, 2.5 mm thick, in 3 models", () => {
    expect([flex.widthMm, flex.lengthMm, flex.thicknessMm, flex.models]).toEqual([508, 2348, 2.5, 3]);
  });
});
