import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useCallback, useMemo, useRef } from "react";
import { toast } from "sonner";

import { ConfiguratorOptions } from "@/components/configurator/ConfiguratorOptions";
import { ConfiguratorView, type Capture } from "@/components/configurator/ConfiguratorView";
import { Button } from "@/components/ui/button";
import { configuratorCopy as copy } from "@/data/configurator";
import {
  applyChange,
  configToSearch,
  normalizeConfig,
  parseConfigSearch,
  serializeDesign,
  type ConfigSearch,
  type WallConfig,
} from "@/lib/configurator/config";
import { decodePainted, encodePainted } from "@/lib/configurator/layout";
import { layoutFor, summaryLines, summaryText } from "@/lib/configurator/summary";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/configurator")({
  // Every choice lives in the link, so a design can be shared.
  validateSearch: (search: Record<string, unknown>): ConfigSearch => parseConfigSearch(search),
  head: () => ({
    meta: pageMeta(
      "Design your wall — Configurator | GHISARA",
      "Design a GHISARA leather wall in 3D: choose a panel format, profile and finish, set your wall size, then share the design or request a quotation.",
    ),
  }),
  component: ConfiguratorPage,
});

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

function ConfiguratorPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const router = useRouter();
  const config = useMemo(() => normalizeConfig(search), [search]);
  const layout = useMemo(
    () => layoutFor(config),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [config.format, config.layout, config.orientation, config.widthMm, config.heightMm],
  );
  const painted = useMemo(() => decodePainted(config.painted, layout.placements.length), [config.painted, layout]);
  const lines = useMemo(() => summaryLines(config, layout), [config, layout]);
  const capture = useRef<Capture | null>(null);

  const change = useCallback(
    (patch: Partial<WallConfig>) => {
      void navigate({ to: ".", search: configToSearch(applyChange(config, patch)), replace: true, resetScroll: false });
    },
    [config, navigate],
  );
  const paint = useCallback(
    (index: number) => {
      const next = new Set(painted);
      if (!next.delete(index)) next.add(index);
      change({ painted: encodePainted(next) });
    },
    [painted, change],
  );
  const registerCapture = useCallback((fn: Capture | null) => {
    capture.current = fn;
  }, []);

  const shareUrl = () =>
    window.location.origin + router.buildLocation({ to: "/configurator", search: configToSearch(config) }).href;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl());
      toast.success(copy.actions.copied);
    } catch {
      toast.error(copy.actions.copyFailed);
    }
  };
  const shareOnWhatsApp = () => {
    const text = `${copy.shareText}\n${summaryText(lines)}\n${shareUrl()}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };
  const downloadImage = async () => {
    const blob = await capture.current?.();
    if (blob) downloadBlob(blob, copy.imageFileName);
    else toast.error(copy.actions.downloadFailed);
  };

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,65fr)_minmax(0,35fr)]">
      <div className="sticky top-16 z-30 h-[44svh] border-b md:top-20 lg:h-[calc(100svh-5rem)] lg:border-r lg:border-b-0">
        <ConfiguratorView
          config={config}
          layout={layout}
          painted={painted}
          onPaint={paint}
          onRoomChange={(room) => change({ room })}
          registerCapture={registerCapture}
        />
      </div>

      <div className="px-6 pt-8 pb-16 md:px-10 lg:pt-12">
        <p className="accent-serif text-cognac">{copy.eyebrow}</p>
        <h1 className="mt-2 text-3xl leading-tight font-light tracking-tight md:text-4xl">{copy.title}</h1>
        <p className="mt-3 mb-8 text-muted-foreground">{copy.intro}</p>

        <ConfiguratorOptions config={config} paintedCount={painted.size} onChange={change} />

        <section aria-labelledby="summary-title" className="border-t pt-6">
          <h2 id="summary-title" className="text-lg font-light tracking-tight">
            {copy.summaryTitle}
          </h2>
          <dl className="mt-4 divide-y border-y text-sm">
            {lines.map((line) => (
              <div key={line.label} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 py-2.5">
                <dt className="text-muted-foreground">{line.label}</dt>
                <dd>{line.value}</dd>
              </div>
            ))}
          </dl>
          <p className="accent-serif mt-4 text-sm text-muted-foreground">{copy.disclaimer}</p>

          <div className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <Button asChild size="lg" className="sm:col-span-2 lg:col-span-1 xl:col-span-2">
              <Link to="/contact" search={{ design: serializeDesign(config) }}>
                {copy.actions.quote}
              </Link>
            </Button>
            <Button size="lg" variant="outline" onClick={shareOnWhatsApp}>
              {copy.actions.whatsapp}
            </Button>
            <Button size="lg" variant="outline" onClick={() => void copyLink()}>
              {copy.actions.copy}
            </Button>
            <Button size="lg" variant="outline" onClick={() => void downloadImage()} className="sm:col-span-2 lg:col-span-1 xl:col-span-2">
              {copy.actions.download}
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
