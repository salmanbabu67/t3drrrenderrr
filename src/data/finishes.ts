// Finishes shared by Panels and Flex.
// To add a swatch image: upload it, then point `swatch` at its URL. `null` shows an "image to follow" tile
// and keeps the finish unselectable in the configurator.
import bark from "@/assets/swatches/bark.webp.asset.json";
import bordeaux from "@/assets/swatches/bordeaux.webp.asset.json";
import chestnut from "@/assets/swatches/chestnut.webp.asset.json";
import cream from "@/assets/swatches/cream.webp.asset.json";
import crocoBlack from "@/assets/swatches/croco-black.webp.asset.json";
import crocoFawn from "@/assets/swatches/croco-fawn.webp.asset.json";
import matteCaramelLatte from "@/assets/swatches/matte-caramel-latte.webp.asset.json";
import nublue from "@/assets/swatches/nublue.webp.asset.json";
import tan from "@/assets/swatches/tan.webp.asset.json";

export const finishGroups = ["Solid", "Fusion", "Exotic"] as const;
export type FinishGroup = (typeof finishGroups)[number];

export interface Finish {
  id: string;
  name: string;
  group: FinishGroup;
  swatch: string | null;
  /** Real width, in mm, that the swatch photo covers. Sets the grain size in the configurator. */
  photoWidthMm: number;
}

export const finishes: readonly Finish[] = [
  { id: "nublue", name: "Nublue", group: "Solid", swatch: nublue.url, photoWidthMm: 300 },
  { id: "cream", name: "Cream", group: "Solid", swatch: cream.url, photoWidthMm: 300 },
  { id: "chestnut", name: "Chestnut", group: "Solid", swatch: chestnut.url, photoWidthMm: 300 },
  { id: "tan", name: "Tan", group: "Solid", swatch: tan.url, photoWidthMm: 300 },
  { id: "bark", name: "Bark", group: "Solid", swatch: bark.url, photoWidthMm: 300 },
  { id: "black", name: "Black", group: "Solid", swatch: null, photoWidthMm: 300 },
  { id: "bordeaux", name: "Bordeaux", group: "Solid", swatch: bordeaux.url, photoWidthMm: 300 },
  { id: "mahogany", name: "Mahogany", group: "Fusion", swatch: null, photoWidthMm: 300 },
  { id: "blueberry", name: "Blueberry", group: "Fusion", swatch: null, photoWidthMm: 300 },
  { id: "matte-caramel-latte", name: "Matte Caramel Latte", group: "Fusion", swatch: matteCaramelLatte.url, photoWidthMm: 300 },
  { id: "croco-fawn", name: "Croco Fawn", group: "Exotic", swatch: crocoFawn.url, photoWidthMm: 300 },
  { id: "croco-black", name: "Croco Black", group: "Exotic", swatch: crocoBlack.url, photoWidthMm: 300 },
  { id: "metallic-carbide", name: "Metallic Carbide", group: "Exotic", swatch: null, photoWidthMm: 300 },
];

export function findFinish(id: string | null): Finish | undefined {
  return finishes.find((finish) => finish.id === id);
}

/** A finish can be shown in the configurator once it has a swatch photo. */
export function hasSample(finish: Finish): finish is Finish & { swatch: string } {
  return finish.swatch !== null;
}

export function isFinishGroup(value: unknown): value is FinishGroup {
  return typeof value === "string" && (finishGroups as readonly string[]).includes(value);
}

/** All finishes, or only those in one group. */
export function filterFinishes(group: FinishGroup | null): readonly Finish[] {
  return group ? finishes.filter((finish) => finish.group === group) : finishes;
}

export const finishesCopy = {
  eyebrow: "Colours and finishes",
  title: "One palette, from walls to joinery.",
  intro:
    "Panels and Flex share a palette of colours and finishes, making it easier to specify leather across a project.",
  availabilityNote: "Colours and finishes are subject to availability.",
  missingSwatch: "Swatch image to follow",
} as const;
