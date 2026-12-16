// Panel formats and profiles. All dimensions are in millimetres.

export interface PanelModel {
  id: number;
  name: string;
  /** False until its drawing is supplied; unavailable models cannot be chosen in the configurator. */
  available: boolean;
}

const drawn = (id: number): PanelModel => ({ id, name: `Model ${id}`, available: true });
const awaitingDrawing = (id: number): PanelModel => ({ id, name: `Model ${id}`, available: false });

export interface PanelFormat {
  id: string;
  name: string;
  widthMm: number;
  heightMm: number;
  models: number;
  /** One entry per model. Only models with a drawing are available. */
  modelList: readonly PanelModel[];
  /** Outline as [x, y] points in mm, measured from the top-left corner. */
  outline: readonly (readonly [number, number])[];
  /** Short dimension line shown under the drawing. */
  dimensions: string;
  note?: string;
}

export const panelFormats: readonly PanelFormat[] = [
  {
    id: "chic",
    name: "Chic",
    widthMm: 185,
    heightMm: 383,
    models: 1,
    modelList: [drawn(1)],
    outline: [
      [0, 0],
      [185, 0],
      [185, 383],
      [0, 383],
    ],
    dimensions: "185 × 383 mm",
  },
  {
    id: "trapez",
    name: "Trapez",
    widthMm: 375,
    heightMm: 558,
    models: 1,
    modelList: [drawn(1)],
    outline: [
      [187, 0],
      [375, 0],
      [375, 558],
      [0, 558],
    ],
    dimensions: "375 × 558 mm",
    note: "188 mm top edge, vertical right side",
  },
  {
    id: "grande",
    name: "Grande",
    widthMm: 461,
    heightMm: 577,
    models: 3,
    modelList: [drawn(1), awaitingDrawing(2), awaitingDrawing(3)],
    outline: [
      [0, 0],
      [461, 0],
      [461, 577],
      [0, 577],
    ],
    dimensions: "461 × 577 mm",
  },
  {
    id: "palazzo",
    name: "Palazzo",
    widthMm: 576,
    heightMm: 576,
    models: 3,
    modelList: [drawn(1), awaitingDrawing(2), awaitingDrawing(3)],
    outline: [
      [0, 0],
      [576, 0],
      [576, 576],
      [0, 576],
    ],
    dimensions: "576 × 576 mm",
  },
];

export interface PanelProfile {
  id: "regular" | "3d";
  name: string;
  thicknessMm: number;
  description: string;
  /** Drawing assumptions for the 3D view: rounding of the edge, and how far the face domes above it. */
  edgeRadiusMm: number;
  domeMm: number;
}

export const panelProfiles: readonly PanelProfile[] = [
  {
    id: "regular",
    name: "Regular",
    thicknessMm: 8,
    description: "Flat. Shows the natural grain of the leather.",
    edgeRadiusMm: 1.5,
    domeMm: 0,
  },
  {
    id: "3d",
    name: "3-D",
    thicknessMm: 21,
    description: "Cushioned relief.",
    edgeRadiusMm: 10,
    domeMm: 6,
  },
];

export function modelsLabel(count: number): string {
  return count === 1 ? "1 model" : `${count} models`;
}

export const panelsCopy = {
  eyebrow: "Leather panels",
  title: "Give a wall its rhythm.",
  intro:
    "Genuine leather wall panels in four formats and two profiles. Set the rhythm of a wall with the size and arrangement of its panels.",
  formatsTitle: "Four formats",
  formatsNote: "Drawn to a common scale. Width × height, in millimetres.",
  profilesTitle: "Two profiles",
  profilesNote: "Thickness drawn to a common scale.",
} as const;
