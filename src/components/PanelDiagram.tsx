import type { PanelFormat } from "@/data/panels";

// Every format is drawn in the same millimetre viewBox, so all drawings share one scale.
const FRAME_MM = 580;

export function PanelDiagram({ format }: { format: PanelFormat }) {
  const offsetX = (FRAME_MM - format.widthMm) / 2;
  const offsetY = FRAME_MM - format.heightMm;
  const points = format.outline.map(([x, y]) => `${x + offsetX},${y + offsetY}`).join(" ");

  return (
    <svg
      viewBox={`-4 -4 ${FRAME_MM + 8} ${FRAME_MM + 8}`}
      role="img"
      aria-label={`${format.name} panel outline, ${format.dimensions}`}
      className="w-full"
    >
      <polygon
        points={points}
        className="fill-background stroke-foreground"
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

// Side view of a profile. Both profiles use the same millimetre viewBox.
export function ProfileDiagram({ thicknessMm, cushioned }: { thicknessMm: number; cushioned: boolean }) {
  const length = 160;
  const frame = 24;
  const base = frame - 1;
  const top = base - thicknessMm;
  const d = cushioned
    ? `M0 ${base} L0 ${base - 6} C4 ${top}, 18 ${top}, 40 ${top} L${length - 40} ${top} C${length - 18} ${top}, ${length - 4} ${top}, ${length} ${base - 6} L${length} ${base} Z`
    : `M0 ${base} L0 ${top} L${length} ${top} L${length} ${base} Z`;
  return (
    <svg
      viewBox={`-2 0 ${length + 4} ${frame}`}
      role="img"
      aria-label={`Side view, ${thicknessMm} mm thick`}
      className="w-full"
    >
      <path d={d} className="fill-cognac/25 stroke-foreground" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      <line x1={-2} x2={length + 2} y1={base} y2={base} className="stroke-foreground" strokeWidth={1} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

// Flex sheet, drawn lying flat to scale.
export function FlexSheetDiagram({ widthMm, lengthMm }: { widthMm: number; lengthMm: number }) {
  return (
    <figure>
      <svg
        viewBox={`-4 -4 ${lengthMm + 8} ${widthMm + 8}`}
        role="img"
        aria-label={`Flex sheet outline, ${widthMm} × ${lengthMm} mm`}
        className="w-full"
      >
        <rect
          width={lengthMm}
          height={widthMm}
          className="fill-background stroke-foreground"
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <figcaption className="mt-3 flex justify-between text-xs text-muted-foreground">
        <span>{lengthMm} mm</span>
        <span className="accent-serif">Drawn to scale</span>
        <span>{widthMm} mm wide</span>
      </figcaption>
    </figure>
  );
}
