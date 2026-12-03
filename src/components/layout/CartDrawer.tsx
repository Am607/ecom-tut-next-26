"use client";

import { ShoppingBag, Trash2, Truck, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";

import { useStore } from "@/components/providers/StoreProvider";
import { buttonClass } from "@/components/ui/Button";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { formatPrice } from "@/lib/utils";

export function CartDrawer() {
  const { cart, user, cartOpen, setCartOpen, updateCartItem, removeCartItem } = useStore();

  useEffect(() => {
    document.body.style.overflow = cartOpen ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setCartOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cartOpen, setCartOpen]);

  if (!cartOpen) return null;
  const subtotal = Number(cart?.subtotal ?? 0);
  const threshold = Number(cart?.free_shipping_threshold ?? 50);
  const progress = Math.min(100, (subtotal / threshold) * 100);

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div className="absolute inset-0 animate-fade-in bg-zinc-900/40 backdrop-blur-sm" onClick={() => setCartOpen(false)} />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-md animate-[slide-in_0.35s_cubic-bezier(0.16,1,0.3,1)] flex-col bg-white shadow-2xl">
        <style>{`@keyframes slide-in{from{transform:translateX(100%)}to{transform:none}}`}</style>
        <div className="flex items-center justify-between border-b border-zinc-100 px-6 py-5">
          <h2 className="text-lg font-semibold">Your cart {cart?.item_count ? <span className="text-zinc-400">({cart.item_count})</span> : null}</h2>
          <button onClick={() => setCartOpen(false)} className="grid size-9 place-items-center rounded-full hover:bg-zinc-100" aria-label="Close cart"><X className="size-5" /></button>
        </div>

        {!user || !cart?.items.length ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <span className="grid size-16 place-items-center rounded-full bg-zinc-100"><ShoppingBag className="size-7 text-zinc-400" /></span>
            <p className="mt-5 font-display text-2xl">Your cart is empty</p>
            <p className="mt-2 text-sm text-zinc-500">{user ? "Find something you love — it's waiting for you." : "Sign in to start adding items to your cart."}</p>
            <Link href={user ? "/products" : "/login"} onClick={() => setCartOpen(false)} className={buttonClass({ className: "mt-6" })}>{user ? "Start shopping" : "Sign in"}</Link>
          </div>
        ) : (
          <>
            <div className="border-b border-zinc-100 px-6 py-4">
              <p className="flex items-center gap-2 text-sm text-zinc-600">
                <Truck className="size-4 text-brand-600" />
                {progress >= 100 ? <span className="font-medium text-emerald-700">You’ve unlocked free shipping!</span> : <>Add <b className="text-zinc-900">{formatPrice(threshold - subtotal)}</b> for free shipping</>}
              </p>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-zinc-100"><div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-fuchsia-500 transition-all duration-500" style={{ width: `${progress}%` }} /></div>
            </div>
            <ul className="flex-1 divide-y divide-zinc-100 overflow-y-auto px-6">
              {cart.items.map((item) => (
                <li key={item.id} className="flex gap-4 py-5">
                  <Link href={`/products/${item.product.slug}`} onClick={() => setCartOpen(false)} className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-zinc-100">
                    {item.product.image && <Image src={item.product.image.url} alt={item.product.image.alt} fill sizes="80px" className="object-cover" />}
                  </Link>
                  <div className="flex flex-1 flex-col">
                    <div className="flex justify-between gap-2">
                      <Link href={`/products/${item.product.slug}`} onClick={() => setCartOpen(false)} className="line-clamp-2 text-sm font-medium hover:underline">{item.product.name}</Link>
                      <p className="text-sm font-semibold">{formatPrice(item.subtotal)}</p>
                    </div>
                    <p className="text-xs text-zinc-500">{formatPrice(item.product.final_price)} each</p>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <QuantityStepper size="sm" value={item.quantity} max={item.product.stock} onChange={(q) => updateCartItem(item.id, q)} />
                      <button onClick={() => removeCartItem(item.id)} className="text-zinc-400 hover:text-rose-600" aria-label={`Remove ${item.product.name}`}><Trash2 className="size-4" /></button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="space-y-4 border-t border-zinc-100 bg-zinc-50/60 px-6 py-5">
              <div className="flex justify-between text-sm"><span className="text-zinc-600">Subtotal</span><span className="font-semibold">{formatPrice(cart.subtotal)}</span></div>
              <div className="flex justify-between text-sm"><span className="text-zinc-600">Shipping</span><span>{Number(cart.shipping_fee) ? formatPrice(cart.shipping_fee) : "Free"}</span></div>
              <div className="grid grid-cols-2 gap-3">
                <Link href="/cart" onClick={() => setCartOpen(false)} className={buttonClass({ variant: "secondary" })}>View cart</Link>
                <Link href="/checkout" onClick={() => setCartOpen(false)} className={buttonClass({ variant: "brand" })}>Checkout</Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
