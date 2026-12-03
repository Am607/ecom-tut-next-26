import { ChevronRight, Home } from "lucide-react";
import Link from "next/link";

import type { Crumb } from "@/lib/types";

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-zinc-500">
      <ol className="flex flex-wrap items-center gap-1.5">
        <li>
          <Link href="/" className="flex items-center hover:text-zinc-900" aria-label="Home">
            <Home className="size-4" />
          </Link>
        </li>
        {items.map((c, i) => (
          <li key={c.path} className="flex items-center gap-1.5">
            <ChevronRight className="size-3.5 text-zinc-300" aria-hidden />
            {i === items.length - 1 ? (
              <span aria-current="page" className="line-clamp-1 font-medium text-zinc-900">{c.name}</span>
            ) : (
              <Link href={c.path} className="hover:text-zinc-900">{c.name}</Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
