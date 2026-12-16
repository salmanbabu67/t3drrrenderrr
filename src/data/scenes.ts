// Room visualisations. Each scene has a Regular (flush) and a 3-D (padded) version.
// The two versions of a scene share the same size and the same mobile crop box,
// so they stay pixel-aligned in the comparison slider.
import diningRegularMobile from "@/assets/scenes/dining-regular-mobile.webp.asset.json";
import diningRegularWide from "@/assets/scenes/dining-regular-wide.webp.asset.json";
import diningThreeDMobile from "@/assets/scenes/dining-3d-mobile.webp.asset.json";
import diningThreeDWide from "@/assets/scenes/dining-3d-wide.webp.asset.json";
import heroMobile from "@/assets/scenes/hero-mobile.webp.asset.json";
import livingRegularMobile from "@/assets/scenes/living-regular-mobile.webp.asset.json";
import livingRegularWide from "@/assets/scenes/living-regular-wide.webp.asset.json";
import livingThreeDMobile from "@/assets/scenes/living-3d-mobile.webp.asset.json";
import livingThreeDWide from "@/assets/scenes/living-3d-wide.webp.asset.json";
import lobbyRegularMobile from "@/assets/scenes/lobby-regular-mobile.webp.asset.json";
import lobbyRegularWide from "@/assets/scenes/lobby-regular-wide.webp.asset.json";
import lobbyThreeDMobile from "@/assets/scenes/lobby-3d-mobile.webp.asset.json";
import lobbyThreeDWide from "@/assets/scenes/lobby-3d-wide.webp.asset.json";

export type SceneId = "living" | "dining" | "lobby";

export interface Size {
  width: number;
  height: number;
}

export interface SceneImage {
  /** Wide image for tablets and desktops. */
  wide: string;
  /** Tighter crop for phones. */
  mobile: string;
  alt: string;
}

export interface Scene {
  id: SceneId;
  label: string;
  wideSize: Size;
  mobileSize: Size;
  regular: SceneImage;
  threeD: SceneImage;
}

export const scenes: readonly Scene[] = [
  {
    id: "living",
    label: "Living",
    wideSize: { width: 2400, height: 509 },
    mobileSize: { width: 679, height: 509 },
    regular: {
      wide: livingRegularWide.url,
      mobile: livingRegularMobile.url,
      alt: "Visualisation of a living room with a wall of Regular, flush leather panels in cream tones",
    },
    threeD: {
      wide: livingThreeDWide.url,
      mobile: livingThreeDMobile.url,
      alt: "Visualisation of the same living room with 3-D, cushioned leather panels",
    },
  },
  {
    id: "dining",
    label: "Dining",
    wideSize: { width: 2400, height: 597 },
    mobileSize: { width: 796, height: 597 },
    regular: {
      wide: diningRegularWide.url,
      mobile: diningRegularMobile.url,
      alt: "Visualisation of a dining room with a wall of Regular, flush leather panels behind the table",
    },
    threeD: {
      wide: diningThreeDWide.url,
      mobile: diningThreeDMobile.url,
      alt: "Visualisation of the same dining room with 3-D, cushioned leather panels",
    },
  },
  {
    id: "lobby",
    label: "Lobby",
    wideSize: { width: 2400, height: 597 },
    mobileSize: { width: 796, height: 597 },
    regular: {
      wide: lobbyRegularWide.url,
      mobile: lobbyRegularMobile.url,
      alt: "Visualisation of a lobby with walls of Regular, flush leather panels and a bench",
    },
    threeD: {
      wide: lobbyThreeDWide.url,
      mobile: lobbyThreeDMobile.url,
      alt: "Visualisation of the same lobby with 3-D, cushioned leather panels",
    },
  },
];

export const defaultSceneId: SceneId = "living";

export function getScene(id: string | undefined): Scene {
  const found = scenes.find((scene) => scene.id === id) ?? scenes[0];
  if (!found) throw new Error("No scenes defined");
  return found;
}

/** Home page hero: the living room scene, with its own square crop for phones. */
export const heroImage = {
  wide: livingThreeDWide.url,
  mobile: heroMobile.url,
  mobileSize: { width: 509, height: 509 },
  alt: "Visualisation of a double-height living room with a full wall of leather panels in cream tones",
} as const;
