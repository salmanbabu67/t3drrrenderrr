// Turns a swatch photo into a colour texture and a normal map, so the grain catches light.
// The photo's edges are blended into each other so it repeats without seams.
import * as THREE from "three";

export interface LeatherTextures {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
}

const cache = new Map<string, Promise<LeatherTextures>>();
const MAX_CACHED = 4;

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not load ${url}`));
    image.src = url;
  });
}

async function build(url: string, photoWidthMm: number, baseWidth: number): Promise<LeatherTextures> {
  const image = await loadImage(url);
  const W = baseWidth;
  const H = Math.round((baseWidth * image.naturalHeight) / image.naturalWidth);
  const tile = document.createElement("canvas");
  tile.width = W;
  tile.height = H;
  const ctx = tile.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("2D canvas is unavailable");
  ctx.drawImage(image, 0, 0, W, H);

  const photo = ctx.getImageData(0, 0, W, H);
  const pixels = photo.data;

  // Even out the photo's own lighting (a brighter corner would repeat as a visible patch),
  // keeping the average colour and the grain.
  const gx = 6;
  const gy = Math.max(2, Math.round((gx * H) / W));
  const sums = new Float64Array(gx * gy * 4);
  for (let y = 0; y < H; y++) {
    const cy = Math.min(gy - 1, Math.floor((y * gy) / H));
    for (let x = 0; x < W; x++) {
      const cell = (cy * gx + Math.min(gx - 1, Math.floor((x * gx) / W))) * 4;
      const o = (y * W + x) * 4;
      for (let c = 0; c < 3; c++) sums[cell + c] = (sums[cell + c] ?? 0) + (pixels[o + c] ?? 0);
      sums[cell + 3] = (sums[cell + 3] ?? 0) + 1;
    }
  }
  const mean = [0, 0, 0];
  for (let cell = 0; cell < gx * gy; cell++) {
    for (let c = 0; c < 3; c++) {
      sums[cell * 4 + c] = (sums[cell * 4 + c] ?? 0) / Math.max(1, sums[cell * 4 + 3] ?? 1);
      mean[c] = (mean[c] ?? 0) + (sums[cell * 4 + c] ?? 0) / (gx * gy);
    }
  }
  const local = (fx: number, fy: number, c: number) => {
    // Bilinear between cell centres, clamped at the photo's edges.
    const u = Math.min(gx - 1, Math.max(0, fx * gx - 0.5));
    const v = Math.min(gy - 1, Math.max(0, fy * gy - 0.5));
    const x0 = Math.floor(u);
    const y0 = Math.floor(v);
    const x1 = Math.min(gx - 1, x0 + 1);
    const y1 = Math.min(gy - 1, y0 + 1);
    const get = (x: number, y: number) => sums[(y * gx + x) * 4 + c] ?? 0;
    const top = get(x0, y0) * (1 - (u - x0)) + get(x1, y0) * (u - x0);
    const bottom = get(x0, y1) * (1 - (u - x0)) + get(x1, y1) * (u - x0);
    return top * (1 - (v - y0)) + bottom * (v - y0);
  };
  const evenness = 0.85;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const o = (y * W + x) * 4;
      for (let c = 0; c < 3; c++) {
        const m = mean[c] ?? 0;
        const around = m + (local((x + 0.5) / W, (y + 0.5) / H, c) - m) * evenness;
        pixels[o + c] = ((pixels[o + c] ?? 0) * m) / Math.max(1, around);
      }
    }
  }

  // Blend each edge into the opposite side of the photo, first across, then down.
  const band = 0.2;
  const weight = (i: number, n: number) => {
    const t = Math.max(0, 1 - Math.min(i, n - 1 - i) / (n * band));
    return t * t * (3 - 2 * t);
  };
  const across = new Uint8ClampedArray(pixels);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const m = weight(x, W);
      if (m === 0) continue;
      const o = (y * W + x) * 4;
      const s = (y * W + ((x + (W >> 1)) % W)) * 4;
      for (let c = 0; c < 3; c++) across[o + c] = (pixels[o + c] ?? 0) * (1 - m) + (pixels[s + c] ?? 0) * m;
    }
  }
  for (let y = 0; y < H; y++) {
    const m = weight(y, H);
    for (let x = 0; x < W; x++) {
      const o = (y * W + x) * 4;
      const s = (((y + (H >> 1)) % H) * W + x) * 4;
      for (let c = 0; c < 3; c++) pixels[o + c] = (across[o + c] ?? 0) * (1 - m) + (across[s + c] ?? 0) * m;
    }
  }
  ctx.putImageData(photo, 0, 0);

  const height = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    height[i] = ((pixels[i * 4] ?? 0) * 0.299 + (pixels[i * 4 + 1] ?? 0) * 0.587 + (pixels[i * 4 + 2] ?? 0) * 0.114) / 255;
  }
  const normalCanvas = document.createElement("canvas");
  normalCanvas.width = W;
  normalCanvas.height = H;
  const nctx = normalCanvas.getContext("2d");
  if (!nctx) throw new Error("2D canvas is unavailable");
  const out = nctx.createImageData(W, H);
  const strength = 5;
  const at = (x: number, y: number) => height[((y + H) % H) * W + ((x + W) % W)] ?? 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      // Canvas rows run downwards, texture v runs upwards.
      const len = Math.hypot(dx, dy, 1);
      const o = (y * W + x) * 4;
      out.data[o] = (-dx / len) * 127.5 + 127.5;
      out.data[o + 1] = (dy / len) * 127.5 + 127.5;
      out.data[o + 2] = (1 / len) * 127.5 + 127.5;
      out.data[o + 3] = 255;
    }
  }
  nctx.putImageData(out, 0, 0);

  const tileWidthM = photoWidthMm / 1000;
  const tileHeightM = (tileWidthM * H) / W;
  const finish = (canvas: HTMLCanvasElement, colour: boolean) => {
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(1 / tileWidthM, 1 / tileHeightM); // geometry UVs are in metres
    texture.anisotropy = 8;
    if (colour) texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  };
  return { map: finish(tile, true), normalMap: finish(normalCanvas, false) };
}

export function loadLeather(url: string, photoWidthMm: number, baseWidth: number): Promise<LeatherTextures> {
  const key = `${url}|${photoWidthMm}|${baseWidth}`;
  let entry = cache.get(key);
  if (!entry) {
    entry = build(url, photoWidthMm, baseWidth);
    cache.set(key, entry);
    entry.catch(() => cache.delete(key));
    // Keep memory in check on phones: free the textures used longest ago.
    while (cache.size > MAX_CACHED) {
      const oldest = cache.keys().next().value;
      if (oldest === undefined || oldest === key) break;
      void cache.get(oldest)?.then((t) => {
        t.map.dispose();
        t.normalMap.dispose();
      });
      cache.delete(oldest);
    }
  } else {
    cache.delete(key);
    cache.set(key, entry); // most recently used last
  }
  return entry;
}
