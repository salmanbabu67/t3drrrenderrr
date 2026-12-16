import { createFileRoute, Link } from "@tanstack/react-router";

import { EnquiryBand } from "@/components/EnquiryBand";
import { PageIntro, SectionHeading } from "@/components/PageIntro";
import { PanelDiagram, ProfileDiagram } from "@/components/PanelDiagram";
import { SceneImage, VisualisationLabel } from "@/components/SceneImage";
import { Button } from "@/components/ui/button";
import { modelsLabel, panelFormats, panelProfiles, panelsCopy } from "@/data/panels";
import { getScene } from "@/data/scenes";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/panels")({
  head: () => ({
    meta: pageMeta(
      "Leather wall panels — Chic, Trapez, Grande, Palazzo | GHISARA",
      "Genuine leather wall panels in four formats and two profiles: Regular (8 mm, flat) and 3-D (21 mm, cushioned). Sizes for Chic, Trapez, Grande and Palazzo.",
    ),
  }),
  component: PanelsPage,
});

function PanelsPage() {
  const dining = getScene("dining");
  return (
    <>
      <PageIntro eyebrow={panelsCopy.eyebrow} title={panelsCopy.title}>
        <p>{panelsCopy.intro}</p>
      </PageIntro>

      <div className="relative">
        <SceneImage
          image={dining.threeD}
          wideSize={dining.wideSize}
          lazy={false}
          className="aspect-[4/3] w-full object-cover md:aspect-[2400/597]"
        />
        <VisualisationLabel className="absolute right-4 bottom-4" />
      </div>

      <section className="container-page py-20 md:py-28">
        <SectionHeading title={panelsCopy.formatsTitle} />
        <p className="accent-serif mt-4 text-muted-foreground">{panelsCopy.formatsNote}</p>
        <ul className="mt-12 grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4 lg:gap-x-10">
          {panelFormats.map((format) => (
            <li key={format.id} className="flex flex-col">
              <div className="bg-stone p-4 md:p-6">
                <PanelDiagram format={format} />
              </div>
              <div className="mt-5 border-t pt-4">
                <h3 className="text-xl font-light tracking-tight">{format.name}</h3>
                <p className="mt-1 text-sm">{format.dimensions}</p>
                {format.note ? (
                  <p className="mt-1 text-sm text-muted-foreground">{format.note}</p>
                ) : null}
                <p className="accent-serif mt-2 text-sm text-cognac">{modelsLabel(format.models)}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-stone py-20 md:py-28">
        <div className="container-page">
          <SectionHeading title={panelsCopy.profilesTitle} />
          <p className="accent-serif mt-4 text-muted-foreground">{panelsCopy.profilesNote}</p>
          <ul className="mt-12 grid gap-12 md:grid-cols-2 md:gap-16">
            {panelProfiles.map((profile) => (
              <li key={profile.id}>
                <ProfileDiagram thicknessMm={profile.thicknessMm} cushioned={profile.id === "3d"} />
                <div className="mt-6 flex items-baseline justify-between gap-4 border-t border-foreground/20 pt-4">
                  <h3 className="text-2xl font-light tracking-tight">{profile.name}</h3>
                  <p className="text-sm">{profile.thicknessMm} mm</p>
                </div>
                <p className="mt-2 text-muted-foreground">{profile.description}</p>
              </li>
            ))}
          </ul>
          <div className="mt-14 flex flex-wrap gap-3">
            <Button asChild size="lg" variant="outline">
              <Link to="/" hash="compare" search={{}}>
                Compare the profiles in a room
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/finishes">Browse finishes</Link>
            </Button>
          </div>
        </div>
      </section>

      <EnquiryBand />
    </>
  );
}
