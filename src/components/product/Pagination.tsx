import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/utils";

/** Crawlable pagination: plain <a href> links, page 1 has no ?page param. */
export function Pagination({ page, totalPages, basePath, params = {} }: {
  page: number; totalPages: number; basePath: string; params?: Record<string, string | undefined>;
}) {
  if (totalPages <= 1) return null;
  const href = (p: number) => {
    const s = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) s.set(k, v);
    if (p > 1) s.set("page", String(p));
    const q = s.toString();
    return q ? `${basePath}?${q}` : basePath;
  };
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
  );
  const item = "grid size-10 place-items-center rounded-full text-sm font-medium transition";
  return (
    <nav aria-label="Pagination" className="mt-14 flex items-center justify-center gap-1.5">
      {page > 1 ? (
        <Link href={href(page - 1)} rel="prev" className={cn(item, "hover:bg-zinc-100")} aria-label="Previous page"><ChevronLeft className="size-4" /></Link>
      ) : <span className={cn(item, "text-zinc-300")}><ChevronLeft className="size-4" /></span>}
      {pages.map((p, i) => (
        <span key={p} className="flex items-center gap-1.5">
          {i > 0 && p - pages[i - 1] > 1 && <span className="px-1 text-zinc-400">…</span>}
          {p === page ? (
            <span aria-current="page" className={cn(item, "bg-zinc-900 text-white")}>{p}</span>
          ) : (
            <Link href={href(p)} className={cn(item, "text-zinc-600 hover:bg-zinc-100")}>{p}</Link>
          )}
        </span>
      ))}
      {page < totalPages ? (
        <Link href={href(page + 1)} rel="next" className={cn(item, "hover:bg-zinc-100")} aria-label="Next page"><ChevronRight className="size-4" /></Link>
      ) : <span className={cn(item, "text-zinc-300")}><ChevronRight className="size-4" /></span>}
    </nav>
  );
}
