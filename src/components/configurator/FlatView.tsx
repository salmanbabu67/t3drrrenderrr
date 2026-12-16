// A 2D front view, drawn to scale, for devices where the 3D view cannot run.
import { useCallback, useEffect, useRef, useState } from "react";

import { configuratorCopy as copy } from "@/data/configurator";
import { findFinish, type Finish } from "@/data/finishes";
import { flex } from "@/data/flex";
import type { WallConfig } from "@/lib/configurator/config";
import { panelAt, placementPolygon, type Pt, type WallLayout } from "@/lib/configurator/layout";

interface FlatViewProps {
  config: WallConfig;
  layout: WallLayout;
  painted: ReadonlySet<number>;
  onPaint: (panelIndex: number) => void;
  registerCapture: (capture: (() => Promise<Blob | null>) | null) => void;
  onReady: () => void;
}

function useSwatch(finish: Finish | undefined): HTMLImageElement | null {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const url = finish?.swatch ?? null;
  useEffect(() => {
    if (!url) {
      setImage(null);
      return;
    }
    const next = new Image();
    next.onload = () => setImage(next);
    next.src = url;
    return () => {
      next.onload = null;
    };
  }, [url]);
  return image;
}

export function FlatView({ config, layout, painted, onPaint, registerCapture, onReady }: FlatViewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frame = useRef({ scale: 1, left: 0, bottom: 0 });
  const [size, setSize] = useState({ width: 0, height: 0 });
  const mainFinish = findFinish(config.finish);
  const accentFinish = config.accent ? findFinish(config.accent) : undefined;
  const main = useSwatch(mainFinish);
  const accent = useSwatch(accentFinish);
  const isWall = config.product === "panels";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new ResizeObserver(() => setSize({ width: canvas.clientWidth, height: canvas.clientHeight }));
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    registerCapture(() => new Promise((resolve) => canvasRef.current?.toBlob(resolve, "image/png") ?? resolve(null)));
    return () => registerCapture(null);
  }, [registerCapture]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || size.width === 0 || !main) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(size.width * ratio);
    canvas.height = Math.round(size.height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.fillStyle = "#ece6dc";
    ctx.fillRect(0, 0, size.width, size.height);

    const W = isWall ? layout.widthMm : flex.widthMm;
    const H = isWall ? layout.heightMm : flex.lengthMm;
    const scale = Math.min((size.width * 0.9) / W, (size.height * 0.86) / H);
    const left = (size.width - W * scale) / 2;
    const bottom = (size.height + H * scale) / 2;
    frame.current = { scale, left, bottom };
    const toScreen = (p: Pt): [number, number] => [left + p[0] * scale, bottom - p[1] * scale];

    const fill = (image: HTMLImageElement, finish: Finish | undefined, index: number) => {
      const pattern = ctx.createPattern(image, "repeat");
      if (!pattern) return;
      const k = ((finish?.photoWidthMm ?? 300) * scale) / image.naturalWidth;
      // Start each panel elsewhere in the photo so repeats are not obvious.
      pattern.setTransform(new DOMMatrix().translate((index * 137) % 300, (index * 71) % 300).scale(k, k));
      ctx.fillStyle = pattern;
      ctx.fill();
    };

    ctx.save();
    ctx.beginPath();
    ctx.rect(left, bottom - H * scale, W * scale, H * scale);
    ctx.clip();
    const outlines: Pt[][] = isWall
      ? layout.placements.map((placement) => placementPolygon(layout.quad, placement))
      : [[[0, 0], [W, 0], [W, H], [0, H]]];
    outlines.forEach((outline, index) => {
      ctx.beginPath();
      outline.forEach((p, i) => {
        const [x, y] = toScreen(p);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      const useAccent = isWall && accent && painted.has(index);
      fill(useAccent ? accent : main, useAccent ? accentFinish : mainFinish, index);
      ctx.lineWidth = Math.max(1, (config.profile === "3d" ? 9 : 3) * scale);
      ctx.strokeStyle = "rgba(20, 12, 8, 0.38)";
      ctx.stroke();
    });
    ctx.restore();
    onReady();
  }, [config.profile, isWall, layout, painted, main, accent, mainFinish, accentFinish, size, onReady]);

  const onClick = useCallback(
    (event: React.MouseEvent<HTMLCanvasElement>) => {
      if (!isWall || !config.accent) return;
      const rect = event.currentTarget.getBoundingClientRect();
      const { scale, left, bottom } = frame.current;
      const index = panelAt(layout, (event.clientX - rect.left - left) / scale, (bottom - (event.clientY - rect.top)) / scale);
      if (index >= 0) onPaint(index);
    },
    [isWall, config.accent, layout, onPaint],
  );

  return (
    <canvas
      ref={canvasRef}
      onClick={onClick}
      role="img"
      aria-label={
        isWall
          ? `Front view of a ${layout.widthMm} by ${layout.heightMm} mm wall in ${mainFinish?.name ?? "leather"}`
          : `${copy.flexSheetLabel}, ${flex.widthMm} by ${flex.lengthMm} mm, in ${mainFinish?.name ?? "leather"}`
      }
      className="size-full"
    />
  );
}
