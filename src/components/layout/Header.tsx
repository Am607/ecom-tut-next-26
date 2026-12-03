import Link from "next/link";

import { getCategories, getSite } from "@/lib/api";
import { formatPrice } from "@/lib/utils";

import { HeaderActions } from "./HeaderActions";
import { Logo } from "./Logo";
import { MobileNav } from "./MobileNav";
import { SearchBar } from "./SearchBar";

export async function Header() {
  const [site, categories] = await Promise.all([getSite(), getCategories()]);
  const top = categories.filter((c) => !c.parent).slice(0, 6);
  return (
    <>
      <div className="bg-zinc-900 text-center text-xs font-medium text-zinc-100">
        <p className="container-page py-2">
          Free shipping on orders over {formatPrice(site.free_shipping_threshold, site.currency)} · 30-day returns
        </p>
      </div>
      <header className="sticky top-0 z-40 border-b border-zinc-200/70 bg-white/80 backdrop-blur-xl supports-[backdrop-filter]:bg-white/70">
        <div className="container-page flex h-16 items-center gap-4 lg:gap-8">
          <MobileNav categories={top} siteName={site.site_name} />
          <Logo name={site.site_name} />
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1 text-sm font-medium text-zinc-600">
              <li><Link href="/products" className="rounded-full px-3 py-2 transition hover:bg-zinc-100 hover:text-zinc-900">Shop all</Link></li>
              {top.slice(0, 4).map((c) => (
                <li key={c.id}><Link href={`/category/${c.slug}`} className="rounded-full px-3 py-2 transition hover:bg-zinc-100 hover:text-zinc-900">{c.name}</Link></li>
              ))}
              <li><Link href="/blog" className="rounded-full px-3 py-2 transition hover:bg-zinc-100 hover:text-zinc-900">Journal</Link></li>
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <SearchBar />
            <HeaderActions />
          </div>
        </div>
      </header>
    </>
  );
}
