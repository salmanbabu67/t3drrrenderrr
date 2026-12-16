import { createFileRoute, Link } from "@tanstack/react-router";

import { PageIntro } from "@/components/PageIntro";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/configurator")({
  head: () => ({
    meta: pageMeta(
      "Design your wall — Configurator | GHISARA",
      "The GHISARA wall configurator is in development. Meanwhile, compare panel formats, browse finishes or send us your drawings for a quotation.",
    ),
  }),
  component: ConfiguratorPage,
});

function ConfiguratorPage() {
  return (
    <>
      <PageIntro eyebrow="Configurator" title="Design your wall.">
        <p>
          The configurator is in development. Until it is ready, share your wall dimensions and
          preferred finishes with us and we will help you plan the layout.
        </p>
      </PageIntro>
      <section className="container-page pb-24 md:pb-32">
        <div className="flex aspect-[4/3] items-center justify-center border border-dashed border-foreground/40 bg-stone md:aspect-[3/1]">
          <p className="accent-serif text-muted-foreground">Configurator — coming soon</p>
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link to="/contact">Request a quotation</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/panels">Compare panel formats</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/finishes">Browse finishes</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
