"use client";

import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import type { Banner } from "@/lib/types";
import { cn } from "@/lib/utils";

export function HeroCarousel({ banners }: { banners: Banner[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = banners.length;
  const go = useCallback((d: number) => setI((x) => (x + d + n) % n), [n]);

  useEffect(() => {
    if (n < 2 || paused) return;
    const t = setInterval(() => go(1), 6000);
    return () => clearInterval(t);
  }, [n, paused, go]);

  if (!n) return null;
  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured collections"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative overflow-hidden rounded-[2rem] bg-zinc-900"
    >
      <div className="relative aspect-[4/5] sm:aspect-[16/9] lg:aspect-[21/9]">
        {banners.map((b, idx) => (
          <div key={b.id} aria-hidden={idx !== i} className={cn("absolute inset-0 transition-opacity duration-1000", idx === i ? "opacity-100" : "pointer-events-none opacity-0")}>
            <Image src={b.image} alt="" fill sizes="(min-width: 1280px) 1216px, 100vw" preload={idx === 0} className={cn("object-cover transition-transform duration-[7s] ease-out", idx === i ? "scale-105" : "scale-100")} />
            <div className="absolute inset-0 bg-gradient-to-r from-zinc-950/80 via-zinc-950/40 to-transparent" />
            <div className="absolute inset-0 flex items-end p-8 sm:items-center sm:p-14 lg:p-20">
              <div className={cn("max-w-xl text-white", idx === i && "animate-slide-up")}>
                <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-widest backdrop-blur">New season</p>
                {idx === 0 ? (
                  <h1 className="font-display text-4xl font-medium leading-[1.05] tracking-tight sm:text-6xl">{b.title}</h1>
                ) : (
                  <h2 className="font-display text-4xl font-medium leading-[1.05] tracking-tight sm:text-6xl">{b.title}</h2>
                )}
                <p className="mt-4 text-base text-white/80 sm:text-lg">{b.subtitle}</p>
                <Link href={b.link} tabIndex={idx === i ? 0 : -1} className="group mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-100">
                  {b.cta_label} <ArrowRight className="size-4 transition group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
      {n > 1 && (
        <div className="absolute bottom-6 right-6 flex items-center gap-3 sm:bottom-8 sm:right-8">
          <div className="flex gap-1.5">
            {banners.map((b, idx) => (
              <button key={b.id} onClick={() => setI(idx)} aria-label={`Show slide ${idx + 1}`} aria-current={idx === i} className={cn("h-1.5 rounded-full transition-all", idx === i ? "w-8 bg-white" : "w-1.5 bg-white/50 hover:bg-white/80")} />
            ))}
          </div>
          <button onClick={() => go(-1)} className="grid size-10 place-items-center rounded-full bg-white/15 text-white backdrop-blur hover:bg-white/25" aria-label="Previous slide"><ChevronLeft className="size-5" /></button>
          <button onClick={() => go(1)} className="grid size-10 place-items-center rounded-full bg-white/15 text-white backdrop-blur hover:bg-white/25" aria-label="Next slide"><ChevronRight className="size-5" /></button>
        </div>
      )}
    </section>
  );
}
