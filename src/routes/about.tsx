import { createFileRoute } from "@tanstack/react-router";

import { EnquiryBand } from "@/components/EnquiryBand";
import { PageIntro } from "@/components/PageIntro";
import { about } from "@/data/about";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: pageMeta(
      "About GHISARA — Architectural leather surfaces",
      "GHISARA works with architects and interior designers to bring genuine leather into the spaces they create. Made to order in India by VECHETTA, supplied in the UAE.",
    ),
  }),
  component: AboutPage,
});

function AboutPage() {
  const [lead, ...rest] = about.paragraphs;
  return (
    <>
      <PageIntro eyebrow={about.eyebrow} title={about.title} />

      <section className="container-page grid gap-10 pb-20 md:grid-cols-2 md:pb-28">
        <p className="text-2xl leading-snug font-light tracking-tight text-balance md:text-3xl">
          {lead}
        </p>
        <div className="space-y-6 text-lg leading-relaxed text-muted-foreground">
          {rest.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>

      <section className="bg-primary text-primary-foreground">
        <div className="container-page grid gap-10 py-20 md:grid-cols-2 md:items-center md:py-28">
          <div>
            <p className="accent-serif text-primary-foreground/70">{about.name.title}</p>
            <p lang="ar" dir="rtl" className="mt-6 text-left text-6xl leading-tight md:text-8xl">
              {about.name.arabic}
            </p>
            <p className="accent-serif mt-4 text-xl">{about.name.transliteration}</p>
          </div>
          <div>
            <p className="text-xl leading-relaxed font-light md:text-2xl">{about.name.text}</p>
            <p className="accent-serif mt-8 text-2xl">{about.name.tagline}</p>
          </div>
        </div>
      </section>

      <EnquiryBand />
    </>
  );
}
