import { Link } from "@tanstack/react-router";

import { ContactList } from "@/components/ContactList";
import { Logo } from "@/components/Logo";
import { navigation, site } from "@/data/site";

export function SiteFooter() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container-page grid gap-12 py-16 md:grid-cols-[1.2fr_1fr_1.2fr] md:py-20">
        <div>
          <Logo className="h-7" />
          <p className="accent-serif mt-4 text-primary-foreground/80">{site.descriptor}</p>
          <p className="mt-6 max-w-xs text-sm leading-relaxed text-primary-foreground/70">
            {site.origin}
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm md:grid-cols-1">
            {navigation.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="text-primary-foreground/80 transition-colors hover:text-primary-foreground"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <ContactList tone="dark" />
      </div>
      <div className="border-t border-primary-foreground/15">
        <p className="container-page py-6 text-xs text-primary-foreground/60">
          © {site.name}. Room images are visualisations. Colours and finishes are subject to
          availability.
        </p>
      </div>
    </footer>
  );
}
