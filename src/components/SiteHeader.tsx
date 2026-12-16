import { Link } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { useState } from "react";

import { Logo } from "@/components/Logo";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { navigation, site } from "@/data/site";

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur-sm">
      <div className="container-page flex h-16 items-center justify-between gap-6 md:h-20">
        <Link to="/" aria-label={`${site.name} home`} className="shrink-0">
          <Logo className="h-6 md:h-7" />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-7 text-sm">
            {navigation.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="border-b border-transparent py-1 text-foreground/80 transition-colors hover:text-foreground"
                  activeProps={{ className: "border-cognac text-foreground" }}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            className="-mr-2 inline-flex size-11 items-center justify-center lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="size-6" strokeWidth={1.25} />
          </SheetTrigger>
          <SheetContent side="right" className="w-full max-w-sm bg-background p-8">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <Logo className="h-6" />
            <nav aria-label="Mobile" className="mt-10">
              <ul className="divide-y border-y">
                {navigation.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onClick={() => setOpen(false)}
                      className="block py-4 text-lg font-light"
                      activeProps={{ className: "text-cognac" }}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <p className="accent-serif mt-8 text-sm text-muted-foreground">{site.descriptor}</p>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
