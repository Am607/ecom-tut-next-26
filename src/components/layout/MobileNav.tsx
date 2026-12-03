"use client";

import { ChevronRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import type { Category } from "@/lib/types";

export function MobileNav({ categories, siteName }: { categories: Category[]; siteName: string }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <button onClick={() => setOpen(true)} className="-ml-2 grid size-10 place-items-center rounded-full hover:bg-zinc-100 lg:hidden" aria-label="Open menu"><Menu className="size-5" /></button>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 animate-fade-in bg-zinc-900/40" onClick={close} />
          <nav className="absolute inset-y-0 left-0 flex w-[85%] max-w-sm animate-slide-up flex-col bg-white p-6 shadow-2xl" aria-label="Mobile">
            <div className="flex items-center justify-between">
              <span className="font-display text-xl font-semibold">{siteName}</span>
              <button onClick={close} className="grid size-9 place-items-center rounded-full hover:bg-zinc-100" aria-label="Close menu"><X className="size-5" /></button>
            </div>
            <ul className="mt-8 space-y-1">
              <li><Link onClick={close} href="/products" className="flex items-center justify-between rounded-xl px-3 py-3 text-lg font-medium hover:bg-zinc-50">Shop all <ChevronRight className="size-4 text-zinc-400" /></Link></li>
              {categories.map((c) => (
                <li key={c.id}><Link onClick={close} href={`/category/${c.slug}`} className="flex items-center justify-between rounded-xl px-3 py-3 text-lg font-medium hover:bg-zinc-50">{c.name}<ChevronRight className="size-4 text-zinc-400" /></Link></li>
              ))}
              <li><Link onClick={close} href="/blog" className="flex items-center justify-between rounded-xl px-3 py-3 text-lg font-medium hover:bg-zinc-50">Journal <ChevronRight className="size-4 text-zinc-400" /></Link></li>
            </ul>
            <div className="mt-auto grid grid-cols-2 gap-3 border-t border-zinc-100 pt-6 text-sm font-medium">
              <Link onClick={close} href="/account" className="rounded-xl bg-zinc-100 py-3 text-center">Account</Link>
              <Link onClick={close} href="/wishlist" className="rounded-xl bg-zinc-100 py-3 text-center">Wishlist</Link>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
