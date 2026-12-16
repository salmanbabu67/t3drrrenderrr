import { createFileRoute, Link } from "@tanstack/react-router";

import { PageIntro, SectionHeading } from "@/components/PageIntro";
import { Button } from "@/components/ui/button";
import { professionals } from "@/data/professionals";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/for-professionals")({
  head: () => ({
    meta: pageMeta(
      "For architects, designers and contractors | GHISARA",
      "How to specify GHISARA leather panels and Flex: quotations, scope of supply, panel installation and care.",
    ),
  }),
  component: ProfessionalsPage,
});

function ProfessionalsPage() {
  const { quotation, scope, installation, care } = professionals;
  return (
    <>
      <PageIntro eyebrow={professionals.eyebrow} title={professionals.title}>
        <p>{professionals.lead}</p>
      </PageIntro>

      <section className="bg-stone">
        <div className="container-page grid gap-8 py-20 md:grid-cols-2 md:py-24">
          <SectionHeading title={quotation.title} />
          <div>
            <p className="text-lg leading-relaxed">{quotation.text}</p>
            <Button asChild size="lg" className="mt-8">
              <Link to="/contact">{quotation.cta}</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="container-page grid gap-8 border-b py-20 md:grid-cols-2 md:py-24">
        <SectionHeading title={scope.title} />
        <ul className="border-t">
          {scope.items.map((item) => (
            <li key={item} className="border-b py-5 text-lg leading-relaxed">
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="container-page grid gap-8 border-b py-20 md:grid-cols-2 md:py-24">
        <SectionHeading title={installation.title} />
        <div>
          <p className="text-lg leading-relaxed">{installation.substrate}</p>
          <ol className="mt-8 border-t">
            {installation.steps.map((step, index) => (
              <li key={step} className="grid grid-cols-[2.5rem_minmax(0,1fr)] border-b py-4">
                <span className="accent-serif text-cognac">{index + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <p className="accent-serif mt-6 text-muted-foreground">{installation.flexNote}</p>
        </div>
      </section>

      <section className="container-page grid gap-8 py-20 md:grid-cols-2 md:py-24">
        <SectionHeading title={care.title} />
        <p className="text-lg leading-relaxed">{care.text}</p>
      </section>
    </>
  );
}
