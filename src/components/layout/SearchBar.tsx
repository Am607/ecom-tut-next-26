"use client";

import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export function SearchBar() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) ref.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen(true); }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-full text-sm text-zinc-500 transition hover:text-zinc-900 sm:bg-zinc-100 sm:py-2 sm:pl-3 sm:pr-4 sm:hover:bg-zinc-200/70" aria-label="Search products">
        <Search className="size-5 sm:size-4" />
        <span className="hidden sm:inline">Search</span>
        <kbd className="ml-4 hidden rounded border border-zinc-300 px-1.5 text-[10px] font-medium text-zinc-400 xl:inline">⌘K</kbd>
      </button>
      {open && (
        <div className="fixed inset-0 z-50 animate-fade-in bg-zinc-900/30 backdrop-blur-sm" onClick={() => setOpen(false)}>
          <form
            role="search"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => { e.preventDefault(); setOpen(false); router.push(q.trim() ? `/products?q=${encodeURIComponent(q.trim())}` : "/products"); }}
            className="mx-auto mt-24 flex w-[min(42rem,calc(100%-2rem))] animate-slide-up items-center gap-3 rounded-2xl bg-white p-2 pl-5 shadow-2xl ring-1 ring-zinc-200"
          >
            <Search className="size-5 text-zinc-400" />
            <input ref={ref} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for phones, laptops, watches…" className="h-12 flex-1 bg-transparent text-base outline-none placeholder:text-zinc-400" aria-label="Search query" />
            <button type="button" onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-xl text-zinc-400 hover:bg-zinc-100" aria-label="Close search"><X className="size-5" /></button>
          </form>
        </div>
      )}
    </>
  );
}
