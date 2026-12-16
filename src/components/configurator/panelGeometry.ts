// Panel and Flex geometry, generated in code to true scale. Inputs are millimetres;
// the geometry is in metres, with texture coordinates in metres so leather grain keeps its real size.
import * as THREE from "three";

import type { Quad } from "@/lib/configurator/layout";

export interface ProfileShape {
  depthMm: number;
  edgeRadiusMm: number;
  domeMm: number;
}

/** Segments across the rounded edge and across the face. */
export interface Detail {
  edge: number;
  inner: number;
}

const MM = 0.001;

function axisSamples(edgeShare: number, detail: Detail): number[] {
  const round = (k: number) => edgeShare * (1 - Math.cos(((k / detail.edge) * Math.PI) / 2));
  const out: number[] = [];
  for (let k = 0; k <= detail.edge; k++) out.push(round(k));
  for (let k = 1; k <= detail.inner; k++) out.push(edgeShare + (1 - 2 * edgeShare) * (k / detail.inner));
  for (let k = detail.edge - 1; k >= 0; k--) out.push(1 - round(k));
  return out;
}

/** A panel as a raised face over its outline: straight sides, rounded edge, optional dome. */
export function buildPanelGeometry(quad: Quad, shape: ProfileShape, detail: Detail): THREE.BufferGeometry {
  const [bl, br, tr, tl] = quad;
  const r = Math.max(shape.edgeRadiusMm, 0.01);
  const shoulder = shape.depthMm - shape.domeMm; // height where the rounded edge ends
  const shortU = Math.min(br[0] - bl[0], tr[0] - tl[0]);
  const shortV = Math.min(tl[1] - bl[1], tr[1] - br[1]);
  const us = axisSamples(Math.min(0.25, r / shortU), detail);
  const vs = axisSamples(Math.min(0.25, r / shortV), detail);
  const nu = us.length;
  const nv = vs.length;
  const corners = [bl, br, tr, tl] as const;

  const edgeDistance = (x: number, y: number) => {
    let min = Infinity;
    for (let i = 0; i < 4; i++) {
      const a = corners[i] ?? bl;
      const b = corners[(i + 1) % 4] ?? bl;
      const ex = b[0] - a[0];
      const ey = b[1] - a[1];
      min = Math.min(min, (ex * (y - a[1]) - ey * (x - a[0])) / Math.hypot(ex, ey));
    }
    return Math.max(0, min);
  };
  const bulge = (t: number) => 1 - Math.abs(2 * t - 1) ** 2.5;

  const positions: number[] = [];
  const uvs: number[] = [];
  for (const v of vs) {
    for (const u of us) {
      const x = (1 - u) * (1 - v) * bl[0] + u * (1 - v) * br[0] + u * v * tr[0] + (1 - u) * v * tl[0];
      const y = (1 - u) * (1 - v) * bl[1] + u * (1 - v) * br[1] + u * v * tr[1] + (1 - u) * v * tl[1];
      const d = edgeDistance(x, y);
      const edge = d >= r ? shoulder : shoulder - r + Math.sqrt(Math.max(0, r * r - (r - d) * (r - d)));
      const z = edge + shape.domeMm * bulge(u) * bulge(v);
      positions.push(x * MM, y * MM, z * MM);
      uvs.push(x * MM, y * MM);
    }
  }

  const indices: number[] = [];
  const at = (i: number, j: number) => j * nu + i;
  for (let j = 0; j < nv - 1; j++) {
    for (let i = 0; i < nu - 1; i++) {
      indices.push(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j), at(i + 1, j + 1), at(i, j + 1));
    }
  }

  // Straight sides down to the wall.
  const loop: number[] = [];
  for (let i = 0; i < nu; i++) loop.push(at(i, 0));
  for (let j = 1; j < nv; j++) loop.push(at(nu - 1, j));
  for (let i = nu - 2; i >= 0; i--) loop.push(at(i, nv - 1));
  for (let j = nv - 2; j >= 1; j--) loop.push(at(0, j));
  const baseStart = positions.length / 3;
  for (const index of loop) {
    positions.push(positions[index * 3] ?? 0, positions[index * 3 + 1] ?? 0, 0);
    uvs.push(uvs[index * 2] ?? 0, uvs[index * 2 + 1] ?? 0);
  }
  for (let k = 0; k < loop.length; k++) {
    const next = (k + 1) % loop.length;
    const a = loop[k] ?? 0;
    const b = loop[next] ?? 0;
    indices.push(baseStart + k, baseStart + next, b, baseStart + k, b, a);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/** Detail level that keeps the whole wall light enough for phones. */
export function detailFor(domed: boolean, panelCount: number, lowPower: boolean): Detail {
  const budget = lowPower ? 110_000 : 260_000;
  const levels: Detail[] = domed
    ? [{ edge: 5, inner: 8 }, { edge: 4, inner: 5 }, { edge: 3, inner: 3 }, { edge: 2, inner: 2 }]
    : [{ edge: 3, inner: 1 }, { edge: 2, inner: 1 }];
  for (const level of levels) {
    const segments = 2 * level.edge + level.inner;
    if ((2 * segments * segments + 8 * segments) * panelCount <= budget) return level;
  }
  return levels[levels.length - 1] ?? { edge: 2, inner: 1 };
}

/** Flex sheets wrapped side by side around a round column. */
export function buildColumnWrap(radiusMm: number, heightMm: number, sheets: number): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const R = radiusMm * MM;
  const H = heightMm * MM;
  const segments = 20;
  const span = (Math.PI * 2) / sheets;
  for (let s = 0; s < sheets; s++) {
    const base = positions.length / 3;
    for (let k = 0; k <= segments; k++) {
      const local = (k / segments) * span;
      const theta = s * span + local;
      for (const y of [0, H]) {
        positions.push(R * Math.sin(theta), y, R * Math.cos(theta));
        uvs.push(R * local + s * 0.37, y + s * 0.53); // each sheet starts elsewhere in the grain
      }
    }
    for (let k = 0; k < segments; k++) {
      const a = base + k * 2;
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/** A Flex sheet covering a tabletop and wrapping over its rounded front edge. Top surface at y = 0, front edge at z = 0. */
export function buildTabletopWrap(lengthMm: number, depthMm: number, thicknessMm: number): THREE.BufferGeometry {
  const L = lengthMm * MM;
  const R = (thicknessMm * MM) / 2;
  const profile: { y: number; z: number; s: number }[] = [
    { y: 0, z: -depthMm * MM, s: 0 },
    { y: 0, z: 0, s: depthMm * MM },
  ];
  const arc = 14;
  for (let k = 1; k <= arc; k++) {
    const theta = (k / arc) * Math.PI;
    profile.push({ y: -R + R * Math.cos(theta), z: R * Math.sin(theta), s: depthMm * MM + R * theta });
  }
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (const p of profile) {
    positions.push(-L / 2, p.y, p.z, L / 2, p.y, p.z);
    uvs.push(0, p.s, L, p.s);
  }
  for (let k = 0; k < profile.length - 1; k++) {
    const a = k * 2;
    indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
