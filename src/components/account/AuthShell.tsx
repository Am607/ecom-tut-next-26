import { Heart, Package, Truck } from "lucide-react";
import type { ReactNode } from "react";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="container-page grid gap-10 py-12 lg:grid-cols-2 lg:py-16">
      <div className="relative hidden overflow-hidden rounded-[2rem] bg-zinc-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-24 -top-24 size-96 rounded-full bg-brand-600/50 blur-3xl" />
        <div className="absolute -bottom-32 -left-10 size-96 rounded-full bg-fuchsia-600/30 blur-3xl" />
        <p className="relative text-xs font-semibold uppercase tracking-[0.2em] text-brand-300">Members get more</p>
        <div className="relative">
          <p className="font-display text-5xl font-medium leading-tight tracking-tight">Your favourites,<br />saved and ready.</p>
          <ul className="mt-10 space-y-4 text-zinc-300">
            <li className="flex items-center gap-3"><Heart className="size-5 text-brand-300" />Save products to your wishlist</li>
            <li className="flex items-center gap-3"><Truck className="size-5 text-brand-300" />Faster checkout with saved details</li>
            <li className="flex items-center gap-3"><Package className="size-5 text-brand-300" />Track every order in one place</li>
          </ul>
        </div>
      </div>
      <div className="flex items-center justify-center">
        <div className="w-full max-w-md">
          <h1 className="font-display text-4xl font-medium tracking-tight">{title}</h1>
          <p className="mb-8 mt-2 text-zinc-600">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
