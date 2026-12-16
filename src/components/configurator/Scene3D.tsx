// The live 3D view. Loaded only in the browser, and only on the configurator page.
import { Environment, Lightformer, OrbitControls, RoundedBox } from "@react-three/drei";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

import { flexObjects, scaleFigureHeightMm } from "@/data/configurator";
import { findFinish, type Finish } from "@/data/finishes";
import { flex } from "@/data/flex";
import { panelProfiles } from "@/data/panels";
import type { WallConfig } from "@/lib/configurator/config";
import type { Quad, WallLayout } from "@/lib/configurator/layout";

import { loadLeather, type LeatherTextures } from "./leatherTextures";
import { buildColumnWrap, buildPanelGeometry, buildTabletopWrap, detailFor, type ProfileShape } from "./panelGeometry";

export type ViewPreset = "front" | "angle" | "close";

export interface Scene3DProps {
  config: WallConfig;
  layout: WallLayout;
  painted: ReadonlySet<number>;
  onPaint: (panelIndex: number) => void;
  view: { preset: ViewPreset; nonce: number };
  lowPower: boolean;
  registerCapture: (capture: (() => Promise<Blob | null>) | null) => void;
  onReady: () => void;
}

// Scene colours (outside the page's CSS, so set here).
const COLOURS = {
  background: "#ece6dc",
  floor: "#dfd7ca",
  plaster: "#e3dcd1",
  joinery: "#3d3029",
  sofa: "#b7ad9f",
  figure: "#9b9085",
  keyLight: "#ffe9d2",
  fillLight: "#f3f1ee",
} as const;

const MM = 0.001;
const FOV = 32;

interface Instance {
  x: number;
  y: number;
  z: number;
  rot: number;
  /** Panel index, used for painting and for the grain offset. */
  id: number;
}

/** Where a panel starts in the grain, and whether its grain is turned half a turn. */
function grainOffset(id: number): [number, number, number] {
  // Small repeatable hash, so a shared link shows the same wall.
  let t = (id + 1) * 0x6d2b79f5;
  const next = () => {
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return [next(), next(), next() < 0.5 ? -1 : 1];
}

function useLeather(finish: Finish | undefined, lowPower: boolean): LeatherTextures | null {
  const [textures, setTextures] = useState<LeatherTextures | null>(null);
  const invalidate = useThree((s) => s.invalidate);
  const url = finish?.swatch ?? null;
  const photoWidthMm = finish?.photoWidthMm ?? 300;
  useEffect(() => {
    if (!url) {
      setTextures(null);
      return;
    }
    let live = true;
    loadLeather(url, photoWidthMm, lowPower ? 512 : 720)
      .then((loaded) => {
        if (!live) return;
        setTextures(loaded);
        invalidate();
      })
      .catch((error: unknown) => console.error(error));
    return () => {
      live = false;
    };
  }, [url, photoWidthMm, lowPower, invalidate]);
  return textures;
}

function leatherMaterial(textures: LeatherTextures, options: { perPanelGrain: boolean; clip: THREE.Plane[] | null }) {
  const material = new THREE.MeshStandardMaterial({
    map: textures.map,
    normalMap: textures.normalMap,
    normalScale: new THREE.Vector2(0.9, 0.9),
    roughness: 0.6,
    metalness: 0,
    envMapIntensity: 0.55,
  });
  if (options.clip) {
    material.clippingPlanes = options.clip;
    material.side = THREE.DoubleSide; // cut edge pieces stay closed
  }
  if (options.perPanelGrain) {
    material.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nattribute vec3 aGrain;")
        .replace(
          "#include <uv_vertex>",
          "#include <uv_vertex>\n#ifdef USE_MAP\n\tvMapUv = vMapUv * aGrain.z + aGrain.xy;\n#endif\n#ifdef USE_NORMALMAP\n\tvNormalMapUv = vNormalMapUv * aGrain.z + aGrain.xy;\n#endif",
        );
    };
    material.customProgramCacheKey = () => "leather-grain-offset";
  }
  return material;
}

/** Many identical panels in one draw call, each starting at a different place in the grain. */
function LeatherInstances({
  geometry,
  instances,
  textures,
  clip,
  onPick,
}: {
  geometry: THREE.BufferGeometry;
  instances: readonly Instance[];
  textures: LeatherTextures;
  clip: THREE.Plane[] | null;
  onPick?: ((id: number) => void) | undefined;
}) {
  const mesh = useMemo(() => {
    const own = new THREE.BufferGeometry();
    for (const name of ["position", "normal", "uv"] as const) {
      const attribute = geometry.getAttribute(name);
      if (attribute) own.setAttribute(name, attribute);
    }
    own.setIndex(geometry.getIndex());
    const offsets = new Float32Array(instances.length * 3);
    const material = leatherMaterial(textures, { perPanelGrain: true, clip });
    const built = new THREE.InstancedMesh(own, material, Math.max(1, instances.length));
    built.count = instances.length;
    const matrix = new THREE.Matrix4();
    const rotation = new THREE.Quaternion();
    const axis = new THREE.Vector3(0, 0, 1);
    const scale = new THREE.Vector3(1, 1, 1);
    instances.forEach((instance, i) => {
      rotation.setFromAxisAngle(axis, instance.rot);
      matrix.compose(new THREE.Vector3(instance.x, instance.y, instance.z), rotation, scale);
      built.setMatrixAt(i, matrix);
      offsets.set(grainOffset(instance.id), i * 3);
    });
    own.setAttribute("aGrain", new THREE.InstancedBufferAttribute(offsets, 3));
    built.instanceMatrix.needsUpdate = true;
    built.computeBoundingSphere();
    built.frustumCulled = false;
    return built;
  }, [geometry, instances, textures, clip]);

  useEffect(
    () => () => {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
      mesh.dispose();
    },
    [mesh],
  );

  if (instances.length === 0) return null;
  if (!onPick) return <primitive object={mesh} />;
  return (
    <primitive
      object={mesh}
      onClick={(event: ThreeEvent<MouseEvent>) => {
        if (event.delta > 6 || event.instanceId === undefined) return; // a drag, not a click
        const picked = instances[event.instanceId];
        if (!picked) return;
        event.stopPropagation();
        onPick(picked.id);
      }}
    />
  );
}

function useDisposable<T extends { dispose: () => void }>(factory: () => T, deps: readonly unknown[]): T {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const value = useMemo(factory, deps);
  useEffect(() => () => value.dispose(), [value]);
  return value;
}

function Wall({
  config,
  layout,
  painted,
  onPaint,
  main,
  accent,
  lowPower,
}: {
  config: WallConfig;
  layout: WallLayout;
  painted: ReadonlySet<number>;
  onPaint: (id: number) => void;
  main: LeatherTextures | null;
  accent: LeatherTextures | null;
  lowPower: boolean;
}) {
  const W = layout.widthMm * MM;
  const H = layout.heightMm * MM;
  const profile = panelProfiles.find((p) => p.id === config.profile);
  const shape: ProfileShape = {
    depthMm: profile?.thicknessMm ?? 8,
    edgeRadiusMm: profile?.edgeRadiusMm ?? 1.5,
    domeMm: profile?.domeMm ?? 0,
  };
  const detail = detailFor(shape.domeMm > 0, layout.placements.length, lowPower);
  const geometry = useDisposable(
    () => buildPanelGeometry(layout.quad, shape, detail),
    [layout.quad, shape.depthMm, shape.edgeRadiusMm, shape.domeMm, detail.edge, detail.inner],
  );
  const clip = useMemo(
    () => [
      new THREE.Plane(new THREE.Vector3(1, 0, 0), W / 2),
      new THREE.Plane(new THREE.Vector3(-1, 0, 0), W / 2),
      new THREE.Plane(new THREE.Vector3(0, 1, 0), 0),
      new THREE.Plane(new THREE.Vector3(0, -1, 0), H),
    ],
    [W, H],
  );
  const { mainInstances, accentInstances } = useMemo(() => {
    const mainList: Instance[] = [];
    const accentList: Instance[] = [];
    layout.placements.forEach((p, id) => {
      const instance = { x: p.x * MM - W / 2, y: p.y * MM, z: 0, rot: p.rot, id };
      (accent && painted.has(id) ? accentList : mainList).push(instance);
    });
    return { mainInstances: mainList, accentInstances: accentList };
  }, [layout, painted, accent, W]);
  const pick = config.accent ? onPaint : undefined;

  return (
    <group>
      <mesh position={[0, H / 2, -0.05]}>
        <boxGeometry args={[W, H, 0.1]} />
        <meshStandardMaterial color={COLOURS.plaster} roughness={1} />
      </mesh>
      {main ? (
        <LeatherInstances geometry={geometry} instances={mainInstances} textures={main} clip={clip} onPick={pick} />
      ) : null}
      {accent ? (
        <LeatherInstances geometry={geometry} instances={accentInstances} textures={accent} clip={clip} onPick={pick} />
      ) : null}
    </group>
  );
}

function FlexSurface({ config, textures }: { config: WallConfig; textures: LeatherTextures }) {
  const material = useDisposable(() => leatherMaterial(textures, { perPanelGrain: false, clip: null }), [textures]);
  const { column, tabletop, wardrobe } = flexObjects;
  const columnWrap = useDisposable(
    () => buildColumnWrap(column.diameterMm / 2, flex.lengthMm, column.sheetsAround),
    [],
  );
  const tableWrap = useDisposable(
    () => buildTabletopWrap(tabletop.lengthMm, tabletop.depthMm, tabletop.thicknessMm),
    [],
  );
  const doorQuad = useMemo<Quad>(
    () => [[0, 0], [flex.widthMm, 0], [flex.widthMm, flex.lengthMm], [0, flex.lengthMm]],
    [],
  );
  const door = useDisposable(
    () => buildPanelGeometry(doorQuad, { depthMm: 20, edgeRadiusMm: 2, domeMm: 0 }, { edge: 3, inner: 1 }),
    [doorQuad],
  );
  const doors = useMemo<Instance[]>(() => {
    const total = wardrobe.doors * flex.widthMm * MM;
    return Array.from({ length: wardrobe.doors }, (_, id) => ({
      x: id * flex.widthMm * MM - total / 2,
      y: wardrobe.plinthMm * MM,
      z: 0,
      rot: 0,
      id,
    }));
  }, [wardrobe.doors, wardrobe.plinthMm]);

  if (config.surface === "column") {
    const r = (column.diameterMm / 2) * MM;
    const core = column.coreHeightMm * MM;
    return (
      <group>
        <mesh position={[0, core / 2, 0]}>
          <cylinderGeometry args={[r - 0.003, r - 0.003, core, 48]} />
          <meshStandardMaterial color={COLOURS.plaster} roughness={1} />
        </mesh>
        <mesh geometry={columnWrap} material={material} />
      </group>
    );
  }

  if (config.surface === "tabletop") {
    const L = tabletop.lengthMm * MM;
    const D = tabletop.depthMm * MM;
    const T = tabletop.thicknessMm * MM;
    const top = tabletop.heightMm * MM;
    return (
      <group position={[0, top, D / 2]}>
        <mesh geometry={tableWrap} material={material} />
        <mesh position={[0, -T / 2, -D / 2]}>
          <boxGeometry args={[L - 0.002, T - 0.004, D]} />
          <meshStandardMaterial color={COLOURS.joinery} roughness={0.8} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * (L / 2 - 0.12), -(top + T) / 2, -D / 2]}>
            <boxGeometry args={[0.04, top - T, D - 0.06]} />
            <meshStandardMaterial color={COLOURS.joinery} roughness={0.8} />
          </mesh>
        ))}
      </group>
    );
  }

  const width = wardrobe.doors * flex.widthMm * MM;
  const height = (wardrobe.plinthMm + flex.lengthMm) * MM + 0.03;
  const depth = wardrobe.depthMm * MM;
  return (
    <group>
      <mesh position={[0, height / 2, -depth / 2]}>
        <boxGeometry args={[width + 0.04, height, depth]} />
        <meshStandardMaterial color={COLOURS.joinery} roughness={0.8} />
      </mesh>
      <LeatherInstances geometry={door} instances={doors} textures={textures} clip={null} />
    </group>
  );
}

function ScaleFigure({ position }: { position: [number, number, number] }) {
  const k = scaleFigureHeightMm / 1700;
  return (
    <group position={position} scale={k}>
      {[-0.085, 0.085].map((x) => (
        <mesh key={x} position={[x, 0.43, 0]}>
          <capsuleGeometry args={[0.07, 0.72, 6, 14]} />
          <meshStandardMaterial color={COLOURS.figure} roughness={1} />
        </mesh>
      ))}
      <mesh position={[0, 1.14, 0]} scale={[1, 1, 0.62]}>
        <capsuleGeometry args={[0.15, 0.38, 6, 18]} />
        <meshStandardMaterial color={COLOURS.figure} roughness={1} />
      </mesh>
      {[-0.215, 0.215].map((x) => (
        <mesh key={x} position={[x, 1.09, 0]}>
          <capsuleGeometry args={[0.048, 0.56, 6, 12]} />
          <meshStandardMaterial color={COLOURS.figure} roughness={1} />
        </mesh>
      ))}
      <mesh position={[0, 1.595, 0]}>
        <sphereGeometry args={[0.105, 20, 16]} />
        <meshStandardMaterial color={COLOURS.figure} roughness={1} />
      </mesh>
    </group>
  );
}

function Sofa({ position }: { position: [number, number, number] }) {
  const fabric = <meshStandardMaterial color={COLOURS.sofa} roughness={1} />;
  return (
    <group position={position}>
      <RoundedBox args={[1.8, 0.2, 0.9]} radius={0.04} smoothness={3} position={[0, 0.22, 0]}>
        {fabric}
      </RoundedBox>
      {[-0.375, 0.375].map((x) => (
        <RoundedBox key={x} args={[0.74, 0.16, 0.66]} radius={0.06} smoothness={3} position={[x, 0.4, 0.1]}>
          {fabric}
        </RoundedBox>
      ))}
      <RoundedBox args={[1.5, 0.44, 0.2]} radius={0.08} smoothness={3} position={[0, 0.6, -0.33]}>
        {fabric}
      </RoundedBox>
      {[-0.825, 0.825].map((x) => (
        <RoundedBox key={x} args={[0.15, 0.42, 0.9]} radius={0.06} smoothness={3} position={[x, 0.43, 0]}>
          {fabric}
        </RoundedBox>
      ))}
      {[-0.8, 0.8].flatMap((x) =>
        [-0.36, 0.36].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0.06, z]}>
            <cylinderGeometry args={[0.018, 0.018, 0.12, 10]} />
            <meshStandardMaterial color={COLOURS.joinery} roughness={0.7} />
          </mesh>
        )),
      )}
    </group>
  );
}

function Floor({ radius }: { radius: number }) {
  // Fades out towards its rim so it has no hard edge.
  const fade = useDisposable(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const gradient = ctx.createRadialGradient(128, 128, 20, 128, 128, 128);
      gradient.addColorStop(0, "rgba(255,255,255,1)");
      gradient.addColorStop(0.55, "rgba(255,255,255,1)");
      gradient.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 256, 256);
    }
    return new THREE.CanvasTexture(canvas);
  }, []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, radius * 0.35]}>
      <circleGeometry args={[radius, 48]} />
      <meshBasicMaterial color={COLOURS.floor} alphaMap={fade} transparent depthWrite={false} />
    </mesh>
  );
}

interface Pose {
  az: number;
  el: number;
  /** Fixed distance in metres, or a multiple of the distance that fits the subject. */
  dist?: number;
  fit?: number;
  target?: [number, number, number];
}

interface Subject {
  target: [number, number, number];
  width: number;
  height: number;
  /** Half-range of sideways orbit in radians, or null for all the way round. */
  azLimit: number | null;
  elMin: number;
  elMax: number;
  presets: Record<ViewPreset, Pose>;
}

function subjectFor(config: WallConfig): Subject {
  if (config.product === "panels") {
    const W = config.widthMm * MM;
    const H = config.heightMm * MM;
    return {
      target: [0, H / 2, 0],
      width: W + (config.room ? 0.5 : 0.2),
      height: H + 0.3,
      azLimit: 1.25,
      elMin: -0.06,
      elMax: 0.7,
      presets: {
        front: { az: 0, el: 0, fit: 1 },
        angle: { az: 0.58, el: 0.1, fit: 1.3 },
        close: { az: 0.7, el: 0.1, dist: 1.25, target: [-Math.min(W * 0.15, 0.6), Math.min(1.35, H * 0.55), 0] },
      },
    };
  }
  if (config.surface === "column") {
    const core = flexObjects.column.coreHeightMm * MM;
    return {
      target: [config.room ? -0.3 : 0, core / 2, 0],
      width: config.room ? 1.9 : 1,
      height: core + 0.25,
      azLimit: null,
      elMin: -0.06,
      elMax: 0.7,
      presets: {
        front: { az: 0, el: 0.02, fit: 1 },
        angle: { az: 0.6, el: 0.14, fit: 1.05 },
        close: { az: 0.5, el: 0.1, dist: 1.3, target: [0, 1.35, 0] },
      },
    };
  }
  if (config.surface === "tabletop") {
    const { lengthMm, heightMm } = flexObjects.tabletop;
    const top = heightMm * MM;
    return {
      target: config.room ? [-0.3, 0.8, 0.1] : [0, top - 0.15, 0.1],
      width: lengthMm * MM + (config.room ? 1.3 : 0.5),
      height: config.room ? 1.9 : 1.3,
      azLimit: 1.4,
      elMin: 0.03,
      elMax: 1.1,
      presets: {
        front: { az: 0, el: 0.42, fit: 1 },
        angle: { az: 0.65, el: 0.45, fit: 1.15 },
        close: { az: 0.55, el: 0.3, dist: 0.95, target: [lengthMm * MM * 0.2, top - 0.02, 0.42] },
      },
    };
  }
  const width = flexObjects.wardrobe.doors * flex.widthMm * MM;
  const height = (flexObjects.wardrobe.plinthMm + flex.lengthMm) * MM;
  return {
    target: [config.room ? -0.3 : 0, height / 2, 0],
    width: width + (config.room ? 1.2 : 0.5),
    height: height + 0.3,
    azLimit: 1.25,
    elMin: -0.06,
    elMax: 0.7,
    presets: {
      front: { az: 0, el: 0, fit: 1 },
      angle: { az: 0.6, el: 0.1, fit: 1.2 },
      close: { az: 0.7, el: 0.08, dist: 1.3, target: [-0.25, 1.3, 0.02] },
    },
  };
}

function flexHalfWidth(config: WallConfig): number {
  if (config.surface === "column") return (flexObjects.column.diameterMm / 2) * MM;
  if (config.surface === "tabletop") return (flexObjects.tabletop.lengthMm / 2) * MM;
  return (flexObjects.wardrobe.doors * flex.widthMm * MM) / 2;
}

function fitDistance(subject: Subject, aspect: number): number {
  const half = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  return Math.max(subject.height / 2 / half, subject.width / 2 / (half * aspect)) * 1.06;
}

function CameraRig({ subject, view }: { subject: Subject; view: Scene3DProps["view"] }) {
  const controls = useRef<OrbitControlsImpl>(null);
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));
  const move = useRef<{ fromP: THREE.Vector3; fromT: THREE.Vector3; toP: THREE.Vector3; toT: THREE.Vector3; t: number } | null>(null);
  const placed = useRef(false);
  const fit = fitDistance(subject, aspect);

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const pose = subject.presets[view.preset];
    const target = new THREE.Vector3(...(pose.target ?? subject.target));
    const distance = pose.dist ?? fit * (pose.fit ?? 1);
    const position = new THREE.Vector3(
      target.x + distance * Math.cos(pose.el) * Math.sin(pose.az),
      target.y + distance * Math.sin(pose.el),
      target.z + distance * Math.cos(pose.el) * Math.cos(pose.az),
    );
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!placed.current || still) {
      placed.current = true;
      move.current = null;
      camera.position.copy(position);
      c.target.copy(target);
      c.update();
    } else {
      move.current = { fromP: camera.position.clone(), fromT: c.target.clone(), toP: position, toT: target, t: 0 };
    }
    invalidate();
  }, [subject, view.preset, view.nonce, fit, camera, invalidate]);

  useFrame((_, delta) => {
    const m = move.current;
    const c = controls.current;
    if (!m || !c) return;
    m.t = Math.min(1, m.t + delta / 0.7);
    const eased = 1 - (1 - m.t) ** 3;
    camera.position.lerpVectors(m.fromP, m.toP, eased);
    c.target.lerpVectors(m.fromT, m.toT, eased);
    c.update();
    if (m.t >= 1) move.current = null;
    else invalidate();
  });

  return (
    <OrbitControls
      ref={controls}
      enableDamping
      dampingFactor={0.12}
      minDistance={0.35}
      maxDistance={fit * 1.7}
      minPolarAngle={Math.PI / 2 - subject.elMax}
      maxPolarAngle={Math.PI / 2 - subject.elMin}
      minAzimuthAngle={subject.azLimit === null ? -Infinity : -subject.azLimit}
      maxAzimuthAngle={subject.azLimit === null ? Infinity : subject.azLimit}
      onStart={() => {
        move.current = null;
      }}
      onChange={() => {
        // Keep what is being looked at inside the subject.
        const c = controls.current;
        if (!c || move.current) return;
        const [tx, ty, tz] = subject.target;
        c.target.x = THREE.MathUtils.clamp(c.target.x, tx - subject.width / 2, tx + subject.width / 2);
        c.target.y = THREE.MathUtils.clamp(c.target.y, ty - subject.height / 2 + 0.1, ty + subject.height / 2);
        c.target.z = THREE.MathUtils.clamp(c.target.z, tz - 0.3, tz + 0.6);
      }}
    />
  );
}

function Contents({ config, layout, painted, onPaint, view, lowPower, registerCapture, onReady }: Scene3DProps) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  const main = useLeather(findFinish(config.finish), lowPower);
  const accent = useLeather(config.accent ? findFinish(config.accent) : undefined, lowPower);
  const subject = useMemo(
    () => subjectFor(config),
    // Only what changes the framing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [config.product, config.surface, config.widthMm, config.heightMm, config.room],
  );
  const announced = useRef(false);

  useEffect(() => {
    registerCapture(
      () =>
        new Promise((resolve) => {
          gl.render(scene, camera);
          gl.domElement.toBlob(resolve, "image/png");
        }),
    );
    return () => registerCapture(null);
  }, [gl, scene, camera, registerCapture]);

  useEffect(() => invalidate(), [config, layout, painted, invalidate]);

  useFrame(() => {
    if (main && !announced.current) {
      announced.current = true;
      onReady();
    }
  });

  const isWall = config.product === "panels";
  const W = config.widthMm * MM;
  const reach = Math.max(subject.width, subject.height);
  const side = subject.width / 2 + 1.6;
  const depth = (panelProfiles.find((p) => p.id === config.profile)?.thicknessMm ?? 8) * MM;
  const figureX = isWall ? -W / 2 + Math.min(0.5, W * 0.2) : -(flexHalfWidth(config) + 0.45);
  const showSofa = isWall && config.widthMm >= 2600;

  return (
    <>
      <color attach="background" args={[COLOURS.background]} />
      <hemisphereLight args={["#fffdf9", "#d6cec3", 2.1]} />
      {/* Soft warm light from the side, low across the surface, to show relief. */}
      <directionalLight color={COLOURS.keyLight} intensity={2.6} position={[-side, subject.target[1] + reach * 0.35, 1.3]} />
      <directionalLight color={COLOURS.fillLight} intensity={0.7} position={[side * 0.6, subject.target[1] + reach, reach * 1.5]} />
      <Environment resolution={64} frames={1}>
        <Lightformer intensity={1.4} color="#fff1df" position={[-6, 3, 4]} rotation-y={Math.PI / 3} scale={[6, 8, 1]} />
        <Lightformer intensity={0.7} color="#ffffff" position={[5, 4, 5]} rotation-y={-Math.PI / 4} scale={[8, 6, 1]} />
        <Lightformer intensity={0.5} color="#f4ece0" position={[0, 8, 0]} rotation-x={Math.PI / 2} scale={[12, 12, 1]} />
      </Environment>

      {isWall ? (
        <Wall config={config} layout={layout} painted={painted} onPaint={onPaint} main={main} accent={accent} lowPower={lowPower} />
      ) : main ? (
        <FlexSurface config={config} textures={main} />
      ) : null}

      {config.room ? (
        <>
          <Floor radius={reach * 1.6 + 3} />
          <ScaleFigure position={[figureX, 0, isWall ? depth + 0.45 : 0.15]} />
          {showSofa ? <Sofa position={[W / 2 - 1.2, 0, depth + 0.5]} /> : null}
        </>
      ) : null}

      <CameraRig subject={subject} view={view} />
    </>
  );
}

export default function Scene3D(props: Scene3DProps) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, props.lowPower ? 1.5 : 2]}
      camera={{ fov: FOV, near: 0.05, far: 300, position: [0, 1.35, 9] }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.localClippingEnabled = true;
        gl.toneMapping = THREE.NeutralToneMapping;
      }}
    >
      <Contents {...props} />
    </Canvas>
  );
}
