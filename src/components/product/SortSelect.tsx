"use client";

import { ArrowUpDown } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export const SORT_OPTIONS = [
  { value: "", label: "Newest" },
  { value: "featured", label: "Featured" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "name", label: "Name: A–Z" },
];

export function SortSelect() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  return (
    <label className="relative inline-flex items-center gap-2 rounded-full bg-white py-2 pl-4 pr-3 text-sm ring-1 ring-zinc-200 hover:ring-zinc-300">
      <ArrowUpDown className="size-4 text-zinc-400" />
      <span className="sr-only">Sort by</span>
      <select
        className="appearance-none bg-transparent pr-2 font-medium text-zinc-800 outline-none"
        value={params.get("sort") ?? ""}
        onChange={(e) => {
          const next = new URLSearchParams(params.toString());
          if (e.target.value) next.set("sort", e.target.value); else next.delete("sort");
          next.delete("page");
          const q = next.toString();
          router.push(q ? `${pathname}?${q}` : pathname, { scroll: false });
        }}
      >
        {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}
