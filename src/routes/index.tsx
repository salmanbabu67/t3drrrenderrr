import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";

import { CompareSlider } from "@/components/CompareSlider";
import { EnquiryBand } from "@/components/EnquiryBand";
import { SectionHeading } from "@/components/PageIntro";
import { FlexSheetDiagram } from "@/components/PanelDiagram";
import { SceneImage, VisualisationLabel } from "@/components/SceneImage";
import { Button } from "@/components/ui/button";
import { finishes } from "@/data/finishes";
import { flex } from "@/data/flex";
import { home } from "@/data/home";
import { getScene, heroImage, scenes } from "@/data/scenes";
import { pageMeta } from "@/lib/seo";
import { cn } from "@/lib/utils";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  validateSearch: z.object({ room: z.string().optional() }),
  head: () => ({
    meta: pageMeta(
      "GHISARA — Genuine leather wall panels and coverings",
      "GHISARA offers genuine leather wall panels and flexible coverings for interiors. Made to order and supplied in the UAE.",
    ),
  }),
  component: Index,
});

function Index() {
  const { room } = Route.useSearch();
  const navigate = Route.useNavigate();
  const scene = getScene(room);
  const lobby = getScene("lobby");
  const swatches = finishes.filter((finish) => finish.swatch !== null);

  return (
    <>
      {/* 1. Hero */}
      <section className="relative isolate flex flex-col md:block md:min-h-[clamp(28rem,60vh,38rem)]">
        <div className="container-page fade-in py-14 md:flex md:min-h-[inherit] md:flex-col md:justify-center md:py-24">
          <p className="accent-serif text-lg text-cognac">{home.hero.eyebrow}</p>
          <h1 className="mt-4 max-w-xl text-5xl leading-[1.04] font-light tracking-tight text-balance md:text-7xl">
            {home.hero.headline}
          </h1>
          <div className="mt-10 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/" hash="collections">
                {home.hero.primaryCta}
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/configurator">{home.hero.secondaryCta}</Link>
            </Button>
          </div>
        </div>
        <div className="relative md:static">
          <picture>
            <source media="(min-width: 768px)" srcSet={heroImage.wide} />
            <img
              src={heroImage.mobile}
              alt={heroImage.alt}
              width={heroImage.mobileSize.width}
              height={heroImage.mobileSize.height}
              fetchPriority="high"
              className="aspect-square w-full object-cover md:absolute md:inset-0 md:-z-20 md:aspect-auto md:size-full md:object-[60%_50%]"
            />
          </picture>
          <div
            aria-hidden
            className="absolute inset-0 -z-10 hidden bg-linear-to-r from-background from-25% via-background/85 via-45% to-transparent to-75% md:block"
          />
          <VisualisationLabel className="absolute right-4 bottom-4" />
        </div>
      </section>

      {/* 2. Intro */}
      <section className="container-page py-20 md:py-32">
        <p className="max-w-4xl text-2xl leading-snug font-light tracking-tight text-balance md:text-4xl">
          {home.intro}
        </p>
      </section>

      {/* 3. Regular / 3-D comparison */}
      <section id="compare" className="scroll-mt-20 bg-stone py-20 md:py-28">
        <div className="container-page grid gap-8 md:grid-cols-2 md:items-end">
          <SectionHeading eyebrow={home.compare.eyebrow} title={home.compare.title} />
          <div className="md:justify-self-end">
            <p className="max-w-sm text-muted-foreground">{home.compare.text}</p>
            <div role="tablist" aria-label="Room" className="mt-6 flex gap-6 border-b border-foreground/20">
              {scenes.map((item) => {
                const active = item.id === scene.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() =>
                      void navigate({
                        to: ".",
                        search: { room: item.id },
                        replace: true,
                        resetScroll: false,
                      })
                    }
                    className={cn(
                      "-mb-px cursor-pointer border-b py-3 text-sm tracking-wide transition-colors",
                      active
                        ? "border-foreground text-foreground"
                        : "border-transparent text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        <div className="mt-10 md:mt-14">
          <CompareSlider key={scene.id} scene={scene} />
        </div>
      </section>

      {/* 4. Panels */}
      <section id="collections" className="scroll-mt-20 py-20 md:py-28">
        <div className="relative">
          <SceneImage
            image={lobby.threeD}
            wideSize={lobby.wideSize}
            className="aspect-[4/3] w-full object-cover md:aspect-[2400/597]"
          />
          <VisualisationLabel className="absolute right-4 bottom-4" />
        </div>
        <div className="container-page mt-12 grid gap-8 md:mt-16 md:grid-cols-2">
          <SectionHeading eyebrow={home.panels.eyebrow} title={home.panels.title} />
          <div>
            <p className="max-w-md text-lg leading-relaxed text-muted-foreground">{home.panels.text}</p>
            <Button asChild size="lg" variant="outline" className="mt-8">
              <Link to="/panels">{home.panels.cta}</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* 5. Flex */}
      <section className="bg-stone py-20 md:py-28">
        <div className="container-page grid gap-12 md:grid-cols-2 md:items-center">
          <div>
            <SectionHeading eyebrow={home.flex.eyebrow} title={home.flex.title} />
            <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">{home.flex.text}</p>
            <Button asChild size="lg" variant="outline" className="mt-8">
              <Link to="/flex">{home.flex.cta}</Link>
            </Button>
          </div>
          <FlexSheetDiagram widthMm={flex.widthMm} lengthMm={flex.lengthMm} />
        </div>
      </section>

      {/* 6. Finishes */}
      <section className="py-20 md:py-28">
        <div className="container-page grid gap-8 md:grid-cols-2">
          <SectionHeading eyebrow={home.finishes.eyebrow} title={home.finishes.title} />
          <div>
            <p className="max-w-md text-lg leading-relaxed text-muted-foreground">{home.finishes.text}</p>
            <Button asChild size="lg" variant="outline" className="mt-8">
              <Link to="/finishes">{home.finishes.cta}</Link>
            </Button>
          </div>
        </div>
        <ul className="container-page mt-12 grid grid-cols-3 gap-px md:mt-16 md:grid-cols-9">
          {swatches.map((finish) => (
            <li key={finish.id}>
              <img
                src={finish.swatch ?? undefined}
                alt={`${finish.name} leather finish`}
                loading="lazy"
                width={360}
                height={450}
                className="aspect-[4/5] w-full object-cover md:aspect-[2/5]"
              />
              <p className="accent-serif mt-2 text-xs text-muted-foreground">{finish.name}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* 7. Enquiry */}
      <EnquiryBand />
    </>
  );
}
