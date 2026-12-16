import type { ReactNode } from "react";

export function PageIntro({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <section className="container-page fade-in pt-16 pb-14 md:pt-28 md:pb-20">
      <p className="accent-serif text-cognac">{eyebrow}</p>
      <h1 className="mt-4 max-w-3xl text-4xl leading-[1.08] font-light tracking-tight text-balance md:text-6xl">
        {title}
      </h1>
      {children ? (
        <div className="mt-8 max-w-2xl text-lg leading-relaxed text-muted-foreground">{children}</div>
      ) : null}
    </section>
  );
}

export function SectionHeading({ eyebrow, title }: { eyebrow?: string; title: string }) {
  return (
    <div>
      {eyebrow ? <p className="accent-serif text-cognac">{eyebrow}</p> : null}
      <h2 className="mt-3 text-3xl leading-tight font-light tracking-tight text-balance md:text-5xl">
        {title}
      </h2>
    </div>
  );
}
