import type { TocItem } from "@/lib/types";

export function Toc({ items }: { items: TocItem[] }) {
  if (!items.length) return null;
  return (
    <nav aria-label="Table of contents" className="rounded-3xl bg-zinc-50 p-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">On this page</p>
      <ol className="mt-4 space-y-2.5 text-sm">
        {items.map((t) => (
          <li key={t.id}>
            <a href={`#${t.id}`} className="text-zinc-700 hover:text-brand-600">{t.title}</a>
            {t.children.length > 0 && (
              <ol className="mt-2 space-y-2 border-l border-zinc-200 pl-4">
                {t.children.map((c) => <li key={c.id}><a href={`#${c.id}`} className="text-zinc-500 hover:text-brand-600">{c.title}</a></li>)}
              </ol>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
