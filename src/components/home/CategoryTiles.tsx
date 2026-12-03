import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import type { Category } from "@/lib/types";
import { cn } from "@/lib/utils";

export function CategoryTiles({ categories }: { categories: Category[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
      {categories.map((c, i) => (
        <Link key={c.id} href={`/category/${c.slug}`} className={cn("group relative overflow-hidden rounded-3xl bg-zinc-100", i < 2 ? "aspect-[4/5] lg:col-span-2 lg:row-span-2 lg:aspect-auto" : "aspect-[4/5]")}>
          {c.image && <Image src={c.image} alt="" fill sizes="(min-width:1024px) 33vw, 50vw" className="object-cover transition duration-700 group-hover:scale-105" />}
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/70 via-zinc-950/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 text-white">
            <div>
              <h3 className="text-lg font-semibold">{c.name}</h3>
              <p className="text-sm text-white/70">{c.product_count} products</p>
            </div>
            <span className="grid size-9 place-items-center rounded-full bg-white/20 backdrop-blur transition group-hover:bg-white group-hover:text-zinc-900"><ArrowUpRight className="size-4" /></span>
          </div>
        </Link>
      ))}
    </div>
  );
}
