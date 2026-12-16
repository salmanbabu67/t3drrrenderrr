import { Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { home } from "@/data/home";

export function EnquiryBand() {
  return (
    <section className="border-t">
      <div className="container-page flex flex-col items-start gap-8 py-20 md:flex-row md:items-center md:justify-between md:py-28">
        <h2 className="text-3xl font-light tracking-tight md:text-5xl">{home.enquiry.title}</h2>
        <Button asChild size="lg">
          <Link to="/contact">{home.enquiry.cta}</Link>
        </Button>
      </div>
    </section>
  );
}
