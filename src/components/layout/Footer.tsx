import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";

import { getCategories, getSite } from "@/lib/api";

import { Logo } from "./Logo";

export async function Footer() {
  const [site, categories] = await Promise.all([getSite(), getCategories()]);
  return (
    <footer className="mt-24 border-t border-zinc-200 bg-zinc-50">
      <div className="container-page grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="space-y-5">
          <Logo name={site.site_name} />
          <p className="max-w-xs text-sm leading-relaxed text-zinc-600">{site.tagline}. {site.default_meta_description}</p>
          <ul className="space-y-2 text-sm text-zinc-600">
            {site.contact_email && <li className="flex items-center gap-2"><Mail className="size-4 text-zinc-400" /><a href={`mailto:${site.contact_email}`} className="hover:text-zinc-900">{site.contact_email}</a></li>}
            {site.contact_phone && <li className="flex items-center gap-2"><Phone className="size-4 text-zinc-400" />{site.contact_phone}</li>}
            {site.address && <li className="flex items-center gap-2"><MapPin className="size-4 text-zinc-400" />{site.address}</li>}
          </ul>
        </div>
        <nav aria-label="Shop">
          <h2 className="text-sm font-semibold">Shop</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-zinc-600">
            <li><Link href="/products" className="hover:text-zinc-900">All products</Link></li>
            {categories.filter((c) => !c.parent).map((c) => <li key={c.id}><Link href={`/category/${c.slug}`} className="hover:text-zinc-900">{c.name}</Link></li>)}
          </ul>
        </nav>
        <nav aria-label="Company">
          <h2 className="text-sm font-semibold">Company</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-zinc-600">
            <li><Link href="/blog" className="hover:text-zinc-900">Journal</Link></li>
            {site.footer_pages.map((p) => <li key={p.slug}><Link href={`/${p.slug}`} className="hover:text-zinc-900">{p.title}</Link></li>)}
          </ul>
        </nav>
        <div>
          <h2 className="text-sm font-semibold">Join the club</h2>
          <p className="mt-4 text-sm text-zinc-600">Create a free account to save favourites, check out faster and track your orders.</p>
          <Link href="/register" className="mt-5 inline-flex h-11 items-center rounded-full bg-zinc-900 px-5 text-sm font-semibold text-white hover:bg-zinc-800">Create account</Link>
          {site.social_links.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2">
              {site.social_links.map((url) => (
                <li key={url}><a href={url} target="_blank" rel="noopener noreferrer" className="rounded-full bg-white px-3 py-1.5 text-xs font-medium capitalize text-zinc-600 ring-1 ring-zinc-200 hover:text-zinc-900">{new URL(url).hostname.replace("www.", "").split(".")[0]}</a></li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="border-t border-zinc-200">
        <div className="container-page flex flex-wrap items-center justify-between gap-4 py-6 text-xs text-zinc-500">
          <p>© {site.site_name}. All rights reserved.</p>
          <p>Prices in {site.currency}. Secure checkout · Cash on delivery available.</p>
        </div>
      </div>
    </footer>
  );
}
