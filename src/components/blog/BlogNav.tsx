import Link from "next/link";

import { getBlogCategories } from "@/lib/api";
import { cn } from "@/lib/utils";

export async function BlogNav({ active }: { active?: string }) {
  const cats = await getBlogCategories();
  const pill = "rounded-full px-4 py-2 text-sm font-medium transition";
  return (
    <nav aria-label="Blog categories" className="no-scrollbar -mx-4 mb-12 flex gap-2 overflow-x-auto px-4">
      <Link href="/blog" className={cn(pill, !active ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200")}>All</Link>
      {cats.map((c) => (
        <Link key={c.id} href={`/blog/category/${c.slug}`} className={cn(pill, "whitespace-nowrap", active === c.slug ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200")}>
          {c.name}
        </Link>
      ))}
    </nav>
  );
}
