import { useRef, useState, type CSSProperties, type PointerEvent } from "react";

import { SceneImage, VisualisationLabel } from "@/components/SceneImage";
import { home } from "@/data/home";
import type { Scene } from "@/data/scenes";

// Before/after slider. Both versions fill the same box with the same crop,
// so they stay pixel-aligned; the Regular version is clipped at the divider.
export function CompareSlider({ scene }: { scene: Scene }) {
  const [position, setPosition] = useState(50);
  const boxRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const moveTo = (clientX: number) => {
    const box = boxRef.current?.getBoundingClientRect();
    if (!box || box.width === 0) return;
    const next = ((clientX - box.left) / box.width) * 100;
    setPosition(Math.min(100, Math.max(0, next)));
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    moveTo(event.clientX);
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (dragging.current) moveTo(event.clientX);
  };
  const stop = () => {
    dragging.current = false;
  };

  const imageClass = "absolute inset-0 size-full object-cover select-none";

  return (
    <div
      ref={boxRef}
      data-testid="compare-slider"
      className="relative aspect-[4/3] w-full cursor-ew-resize touch-pan-y overflow-hidden bg-secondary select-none md:aspect-(--wide-ratio)"
      style={
        { "--wide-ratio": `${scene.wideSize.width} / ${scene.wideSize.height}` } as CSSProperties
      }
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={stop}
      onPointerCancel={stop}
    >
      <SceneImage image={scene.threeD} wideSize={scene.wideSize} className={imageClass} />
      <div
        data-testid="compare-regular"
        className="absolute inset-0"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <SceneImage image={scene.regular} wideSize={scene.wideSize} className={imageClass} />
      </div>

      <span className="pointer-events-none absolute top-4 left-4 bg-primary px-3 py-1 text-xs tracking-wide text-primary-foreground">
        {home.compare.regularLabel}
      </span>
      <span className="pointer-events-none absolute top-4 right-4 bg-primary px-3 py-1 text-xs tracking-wide text-primary-foreground">
        {home.compare.threeDLabel}
      </span>
      <VisualisationLabel className="absolute right-4 bottom-4" />

      <div
        className="pointer-events-none absolute inset-y-0 w-px bg-background"
        style={{ left: `${position}%` }}
      >
        <span className="absolute top-1/2 left-1/2 flex size-11 -translate-1/2 items-center justify-center rounded-full border border-background bg-primary text-primary-foreground">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" aria-hidden>
            <path d="M9 6l-5 6 5 6M15 6l5 6-5 6" strokeWidth="1.25" />
          </svg>
        </span>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={Math.round(position)}
        onChange={(event) => setPosition(Number(event.target.value))}
        aria-label={`Compare Regular and 3-D panels in the ${scene.label.toLowerCase()} scene`}
        className="peer sr-only"
      />
      <span className="pointer-events-none absolute inset-0 hidden ring-3 ring-ring ring-inset peer-focus-visible:block" />
    </div>
  );
}
