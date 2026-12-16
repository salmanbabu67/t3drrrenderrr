import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";

import { EnquiryBand } from "@/components/EnquiryBand";
import { PageIntro } from "@/components/PageIntro";
import { filterFinishes, finishGroups, finishesCopy, isFinishGroup } from "@/data/finishes";
import { pageMeta } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/finishes")({
  validateSearch: z.object({ group: z.string().optional() }),
  head: () => ({
    meta: pageMeta(
      "Leather finishes — Solid, Fusion and Exotic | GHISARA",
      "Browse the GHISARA palette of genuine leather finishes for Panels and Flex: Solid, Fusion and Exotic. Colours and finishes are subject to availability.",
    ),
  }),
  component: FinishesPage,
});

const filterClass = (active: boolean) =>
  cn(
    "-mb-px border-b py-3 text-sm tracking-wide transition-colors",
    active
      ? "border-foreground text-foreground"
      : "border-transparent text-muted-foreground hover:text-foreground",
  );

function FinishesPage() {
  const { group } = Route.useSearch();
  const active = isFinishGroup(group) ? group : null;
  const shown = filterFinishes(active);

  return (
    <>
      <PageIntro eyebrow={finishesCopy.eyebrow} title={finishesCopy.title}>
        <p>{finishesCopy.intro}</p>
      </PageIntro>

      <section className="container-page pb-20 md:pb-28">
        <nav aria-label="Filter finishes" className="flex gap-6 border-b">
          <Link to="/finishes" search={{}} resetScroll={false} className={filterClass(active === null)}>
            All
          </Link>
          {finishGroups.map((name) => (
            <Link
              key={name}
              to="/finishes"
              search={{ group: name }}
              resetScroll={false}
              className={filterClass(active === name)}
            >
              {name}
            </Link>
          ))}
        </nav>

        <ul
          data-testid="finish-grid"
          className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4"
        >
          {shown.map((finish) => (
            <li key={finish.id}>
              {finish.swatch ? (
                <img
                  src={finish.swatch}
                  alt={`${finish.name} leather finish swatch`}
                  loading="lazy"
                  width={720}
                  height={900}
                  className="aspect-[4/5] w-full bg-stone object-cover"
                />
              ) : (
                <div className="flex aspect-[4/5] w-full items-center justify-center border border-dashed border-foreground/40 bg-stone p-4 text-center">
                  <span className="accent-serif text-sm text-muted-foreground">
                    {finishesCopy.missingSwatch}
                  </span>
                </div>
              )}
              <div className="mt-3 flex items-baseline justify-between gap-3">
                <h2 className="text-base">{finish.name}</h2>
                <p className="accent-serif shrink-0 text-sm text-cognac">{finish.group}</p>
              </div>
            </li>
          ))}
        </ul>

        <p className="accent-serif mt-14 border-t pt-6 text-muted-foreground">
          {finishesCopy.availabilityNote}
        </p>
      </section>

      <EnquiryBand />
    </>
  );
}
