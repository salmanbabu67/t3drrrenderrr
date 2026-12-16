import { contactDetails } from "@/data/site";
import { cn } from "@/lib/utils";

// Phone, email, WhatsApp and address from src/data/site.ts.
// Placeholder values are clearly marked and never linked.
export function ContactList({ tone = "light" }: { tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  return (
    <dl className="space-y-4 text-sm">
      {contactDetails.map((detail) => (
        <div key={detail.label} className="grid grid-cols-[6rem_minmax(0,1fr)] gap-3">
          <dt className={cn("accent-serif", dark ? "text-primary-foreground/60" : "text-cognac")}>
            {detail.label}
          </dt>
          <dd className="min-w-0">
            {detail.isPlaceholder ? (
              <span
                className={cn(
                  "inline-flex flex-wrap items-center gap-2 border border-dashed px-2 py-1",
                  dark ? "border-primary-foreground/40" : "border-foreground/40",
                )}
              >
                <span className="text-[0.65rem] font-medium tracking-[0.14em] uppercase">
                  Placeholder
                </span>
                <span className={dark ? "text-primary-foreground/70" : "text-muted-foreground"}>
                  {detail.value}
                </span>
              </span>
            ) : detail.href ? (
              <a href={detail.href} className="underline-offset-4 hover:underline">
                {detail.value}
              </a>
            ) : (
              <span className="whitespace-pre-line">{detail.value}</span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
