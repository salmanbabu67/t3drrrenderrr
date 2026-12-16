// The design summary shown beside the view, shared on WhatsApp and sent with an enquiry.
import { flexSurfaces, layoutOptions, orientationOptions, productOptions } from "@/data/configurator";
import { findFinish } from "@/data/finishes";
import { flex } from "@/data/flex";
import { panelProfiles } from "@/data/panels";

import { findFormat, type WallConfig } from "./config";
import { computeLayout, countPanels, decodePainted, isSquare, type FinishCount, type WallLayout } from "./layout";

export interface SummaryLine {
  label: string;
  value: string;
}

export function layoutFor(config: WallConfig): WallLayout {
  return computeLayout(findFormat(config.format), {
    layout: config.layout,
    orientation: config.orientation,
    widthMm: config.widthMm,
    heightMm: config.heightMm,
  });
}

function countText(count: FinishCount): string {
  const panels = `approx. ${count.total} ${count.total === 1 ? "panel" : "panels"}`;
  return count.cut > 0 ? `${panels}, including ${count.cut} cut at the wall edges` : panels;
}

const nameOf = (options: readonly { id: string; name: string }[], id: string) =>
  options.find((o) => o.id === id)?.name ?? id;

export function summaryLines(config: WallConfig, layout: WallLayout = layoutFor(config)): SummaryLine[] {
  const finish = findFinish(config.finish);
  const finishText = finish ? `${finish.name} (${finish.group})` : config.finish;
  const lines: SummaryLine[] = [{ label: "Product", value: nameOf(productOptions, config.product) }];

  if (config.product === "flex") {
    lines.push(
      { label: "Sheet", value: `${flex.widthMm} × ${flex.lengthMm} × ${flex.thicknessMm} mm` },
      { label: "Shown on", value: nameOf(flexSurfaces, config.surface) },
      { label: "Finish", value: finishText },
    );
    return lines;
  }

  const format = findFormat(config.format);
  const profile = panelProfiles.find((p) => p.id === config.profile);
  const model = format.modelList.length > 1 ? `, Model ${config.model}` : "";
  const layoutName = nameOf(layoutOptions, config.layout);
  const orientation = isSquare(format) ? "" : `, ${nameOf(orientationOptions, config.orientation).toLowerCase()}`;
  const counts = countPanels(layout, decodePainted(config.painted, layout.placements.length));
  const accent = config.accent ? findFinish(config.accent) : undefined;

  lines.push(
    { label: "Format", value: `${format.name}, ${format.dimensions}${model}` },
    { label: "Profile", value: profile ? `${profile.name}, ${profile.thicknessMm} mm` : config.profile },
    { label: "Finish", value: finishText },
    { label: "Layout", value: `${layoutName}${orientation}` },
    { label: "Wall size", value: `${config.widthMm} × ${config.heightMm} mm` },
    { label: `Panels in ${finish?.name ?? "main finish"}`, value: countText(counts.main) },
  );
  if (accent && counts.accent.total > 0) {
    lines.push({ label: `Panels in ${accent.name} (accent)`, value: countText(counts.accent) });
  }
  return lines;
}

export function summaryText(lines: readonly SummaryLine[]): string {
  return lines.map((line) => `${line.label}: ${line.value}`).join("\n");
}
