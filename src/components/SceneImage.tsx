import type { SceneImage as SceneImageData, Size } from "@/data/scenes";

// One scene picture: the wide image from tablets up, the tighter crop on phones.
export function SceneImage({
  image,
  wideSize,
  className,
  lazy = true,
}: {
  image: SceneImageData;
  wideSize: Size;
  className?: string;
  lazy?: boolean;
}) {
  return (
    <picture>
      <source media="(min-width: 768px)" srcSet={image.wide} />
      <img
        src={image.mobile}
        alt={image.alt}
        width={wideSize.width}
        height={wideSize.height}
        draggable={false}
        className={className}
        {...(lazy ? { loading: "lazy" as const } : {})}
      />
    </picture>
  );
}

export function VisualisationLabel({ className }: { className?: string }) {
  return (
    <span
      className={`accent-serif pointer-events-none bg-background/85 px-2 py-0.5 text-xs text-foreground ${className ?? ""}`}
    >
      Visualisation
    </span>
  );
}
