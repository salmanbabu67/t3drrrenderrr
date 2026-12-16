// Configurator ("Design your wall") settings and copy. All dimensions are in millimetres.

export const wallLimits = {
  minMm: 500,
  maxMm: 10000,
  defaultWidthMm: 3000,
  defaultHeightMm: 2700,
} as const;

/** What a visitor sees before choosing anything. */
export const configuratorDefaults = {
  product: "panels",
  format: "chic",
  model: 1,
  profile: "regular",
  finish: "tan",
  layout: "grid",
  orientation: "vertical",
  surface: "column",
} as const;

export const productOptions = [
  { id: "panels", name: "Wall panels" },
  { id: "flex", name: "Flex" },
] as const;

export const layoutOptions = [
  { id: "grid", name: "Straight grid" },
  { id: "offset", name: "Half-offset" },
] as const;

export const orientationOptions = [
  { id: "vertical", name: "Vertical" },
  { id: "horizontal", name: "Horizontal" },
] as const;

/** Flex is shown on these illustrative objects. Their sizes are for the drawing only. */
export const flexSurfaces = [
  { id: "column", name: "Round column" },
  { id: "tabletop", name: "Tabletop edge" },
  { id: "wardrobe", name: "Wardrobe front" },
] as const;

export const flexObjects = {
  /** Three sheet widths meet around a 485 mm column. */
  column: { diameterMm: 485, sheetsAround: 3, coreHeightMm: 2700 },
  /** The sheet covers the top and wraps over the rounded front edge. */
  tabletop: { lengthMm: 1600, depthMm: 440, thicknessMm: 40, heightMm: 750 },
  /** One sheet per door. */
  wardrobe: { doors: 4, depthMm: 600, plinthMm: 80 },
} as const;

/** Height of the figure shown for scale. */
export const scaleFigureHeightMm = 1700;

export const viewOptions = [
  { id: "front", name: "Front" },
  { id: "angle", name: "Angle" },
  { id: "close", name: "Close-up" },
] as const;

export const configuratorCopy = {
  eyebrow: "Configurator",
  title: "Design your wall.",
  intro: "Choose a format, profile and finish, set your wall size and see it to scale.",
  steps: {
    product: "Product",
    format: "Format",
    model: "Model",
    profile: "Profile",
    finish: "Finish",
    layout: "Layout",
    wall: "Wall size",
    accent: "Accent panels",
    surface: "Shown on",
  },
  modelUnavailable: "Drawing to follow",
  sampleComingSoon: "Sample coming soon",
  offsetRectanglesOnly: "Half-offset is available for rectangular formats.",
  wallHint: "Width and height in millimetres, from 500 to 10000.",
  widthLabel: "Width (mm)",
  heightLabel: "Height (mm)",
  accentIntro: "Pick a second finish, then click panels in the view to paint them. Click again to undo.",
  accentNone: "No accent",
  accentClear: "Clear painted panels",
  roomLabel: "Room context",
  viewLabel: "Visualisation",
  loading: "Preparing the view…",
  flatViewNotice: "The 3D view is not available on this device. Showing a front view instead.",
  flexSheetLabel: "Flex sheet",
  summaryTitle: "Summary",
  disclaimer:
    "Indicative only. GHISARA confirms quantities from your drawings. On-screen colours may differ from the leather.",
  actions: {
    quote: "Request quotation",
    whatsapp: "Share on WhatsApp",
    copy: "Copy link",
    copied: "Link copied",
    copyFailed: "The link could not be copied. Copy it from the address bar instead.",
    download: "Download image",
    downloadFailed: "The image could not be created. Please try again.",
  },
  shareText: "My GHISARA wall design:",
  imageFileName: "ghisara-wall-design.png",
  contactTitle: "Your wall design",
  contactEdit: "Edit design",
  contactRemove: "Remove from enquiry",
} as const;
