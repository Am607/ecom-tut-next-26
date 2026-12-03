"use client";

import { Heart, LogOut, Package, ShoppingBag, User } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { useStore } from "@/components/providers/StoreProvider";

import { CartDrawer } from "./CartDrawer";

export function HeaderActions() {
  const { user, cart, wishlist, logout, setCartOpen } = useStore();
  const [menu, setMenu] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setMenu(false); };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  const count = cart?.item_count ?? 0;
  const icon = "relative grid size-10 place-items-center rounded-full text-zinc-700 transition hover:bg-zinc-100 hover:text-zinc-900";

  return (
    <>
      <Link href="/wishlist" className={`${icon} max-sm:hidden`} aria-label="Wishlist">
        <Heart className="size-5" />
        {!!wishlist?.length && <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-rose-500 ring-2 ring-white" />}
      </Link>

      <div className="relative" ref={ref}>
        {user === undefined ? (
          <span className="block size-10 animate-pulse rounded-full bg-zinc-100" />
        ) : user ? (
          <button onClick={() => setMenu((m) => !m)} className={icon} aria-haspopup="menu" aria-expanded={menu} aria-label="Account menu">
            <span className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-fuchsia-500 text-xs font-bold uppercase text-white">
              {(user.first_name || user.email)[0]}
            </span>
          </button>
        ) : (
          <Link href="/login" className={icon} aria-label="Sign in"><User className="size-5" /></Link>
        )}
        {menu && user && (
          <div role="menu" className="absolute right-0 mt-2 w-60 animate-slide-up rounded-2xl bg-white p-2 shadow-xl ring-1 ring-zinc-200">
            <div className="px-3 py-2.5">
              <p className="text-sm font-semibold">{user.first_name ? `${user.first_name} ${user.last_name}` : "My account"}</p>
              <p className="truncate text-xs text-zinc-500">{user.email}</p>
            </div>
            <div className="my-1 h-px bg-zinc-100" />
            {[
              { href: "/account", label: "Profile", Icon: User },
              { href: "/orders", label: "Orders", Icon: Package },
              { href: "/wishlist", label: "Wishlist", Icon: Heart },
            ].map(({ href, label, Icon }) => (
              <Link key={href} href={href} role="menuitem" onClick={() => setMenu(false)} className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-50">
                <Icon className="size-4 text-zinc-400" />{label}
              </Link>
            ))}
            <button role="menuitem" onClick={() => { setMenu(false); logout(); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-rose-600 hover:bg-rose-50">
              <LogOut className="size-4" />Sign out
            </button>
          </div>
        )}
      </div>

      <button onClick={() => setCartOpen(true)} className={icon} aria-label={`Open cart, ${count} items`}>
        <ShoppingBag className="size-5" />
        {count > 0 && (
          <span className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white ring-2 ring-white">{count}</span>
        )}
      </button>
      <CartDrawer />
    </>
  );
}
