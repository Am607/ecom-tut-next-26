import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

export function Section({ eyebrow, title, href, linkLabel = "View all", children }: {
  eyebrow?: string; title: string; href?: string; linkLabel?: string; children: ReactNode;
}) {
  return (
    <section className="container-page mt-24">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          {eyebrow && <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">{eyebrow}</p>}
          <h2 className="font-display text-3xl font-medium tracking-tight sm:text-4xl">{title}</h2>
        </div>
        {href && (
          <Link href={href} className="group hidden items-center gap-1.5 text-sm font-semibold text-zinc-700 hover:text-zinc-900 sm:flex">
            {linkLabel} <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
