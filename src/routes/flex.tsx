import { createFileRoute, Link } from "@tanstack/react-router";

import { EnquiryBand } from "@/components/EnquiryBand";
import { PageIntro, SectionHeading } from "@/components/PageIntro";
import { FlexSheetDiagram } from "@/components/PanelDiagram";
import { Button } from "@/components/ui/button";
import { flex } from "@/data/flex";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/flex")({
  head: () => ({
    meta: pageMeta(
      "Flex — flexible genuine leather covering | GHISARA",
      "Flex is a foam-backed genuine leather sheet, 508 × 2348 mm and 2.5 mm thick, for columns, edges, wardrobe fronts, tabletops, beds and furniture.",
    ),
  }),
  component: FlexPage,
});

function FlexPage() {
  return (
    <>
      <PageIntro eyebrow={flex.eyebrow} title={flex.title}>
        <p>{flex.intro}</p>
      </PageIntro>

      <section className="bg-stone py-16 md:py-24">
        <div className="container-page">
          <FlexSheetDiagram widthMm={flex.widthMm} lengthMm={flex.lengthMm} />
        </div>
      </section>

      <section className="container-page grid gap-16 py-20 md:grid-cols-2 md:py-28">
        <div>
          <SectionHeading title="Specification" />
          <dl className="mt-8 border-t">
            {flex.specs.map((spec) => (
              <div key={spec.label} className="grid grid-cols-[8rem_minmax(0,1fr)] gap-4 border-b py-4">
                <dt className="accent-serif text-cognac">{spec.label}</dt>
                <dd>{spec.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <SectionHeading title={flex.usesTitle} />
          <ul className="mt-8 border-t">
            {flex.uses.map((use) => (
              <li key={use} className="border-b py-4">
                {use}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t">
        <div className="container-page grid gap-8 py-20 md:grid-cols-2 md:py-24">
          <SectionHeading title={flex.installationTitle} />
          <div>
            <p className="text-lg leading-relaxed text-muted-foreground">{flex.installationNote}</p>
            <Button asChild size="lg" variant="outline" className="mt-8">
              <Link to="/finishes">Browse finishes</Link>
            </Button>
          </div>
        </div>
      </section>

      <EnquiryBand />
    </>
  );
}
