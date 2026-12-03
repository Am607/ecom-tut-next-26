"use client";

import { ArrowRight, ShoppingBag, Trash2, Truck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { useStore } from "@/components/providers/StoreProvider";
import { ButtonLink } from "@/components/ui/Button";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatPrice } from "@/lib/utils";

import { PageTitle, RequireAuth } from "./RequireAuth";

export function OrderSummary({ subtotal, shipping, total, threshold, children }: { subtotal: string; shipping: string; total: string; threshold?: string; children?: React.ReactNode }) {
  const remaining = threshold ? Number(threshold) - Number(subtotal) : 0;
  return (
    <div className="rounded-[2rem] bg-zinc-50 p-6 sm:p-8">
      <h2 className="text-lg font-semibold">Order summary</h2>
      <dl className="mt-6 space-y-3 text-sm">
        <div className="flex justify-between"><dt className="text-zinc-600">Subtotal</dt><dd className="font-medium">{formatPrice(subtotal)}</dd></div>
        <div className="flex justify-between"><dt className="text-zinc-600">Shipping</dt><dd className="font-medium">{Number(shipping) ? formatPrice(shipping) : <span className="text-emerald-700">Free</span>}</dd></div>
        {remaining > 0 && <p className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs text-zinc-600 ring-1 ring-zinc-200"><Truck className="size-4 text-brand-600" />Add {formatPrice(remaining)} more for free shipping</p>}
        <div className="flex justify-between border-t border-zinc-200 pt-4 text-base"><dt className="font-semibold">Total</dt><dd className="font-semibold">{formatPrice(total)}</dd></div>
      </dl>
      {children}
    </div>
  );
}

function Cart() {
  const { cart, updateCartItem, removeCartItem } = useStore();
  if (!cart) return <div className="grid gap-10 lg:grid-cols-[1fr_380px]"><Skeleton className="h-80" /><Skeleton className="h-64" /></div>;
  if (!cart.items.length) {
    return (
      <div className="rounded-[2rem] bg-zinc-50 px-6 py-24 text-center">
        <ShoppingBag className="mx-auto size-10 text-zinc-300" />
        <p className="mt-6 font-display text-3xl">Your cart is empty</p>
        <p className="mt-2 text-zinc-600">Looks like you haven’t added anything yet.</p>
        <ButtonLink href="/products" className="mt-8">Continue shopping</ButtonLink>
      </div>
    );
  }
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
      <ul className="divide-y divide-zinc-100 border-y border-zinc-100">
        {cart.items.map((item) => (
          <li key={item.id} className="flex gap-5 py-6">
            <Link href={`/products/${item.product.slug}`} className="relative size-28 shrink-0 overflow-hidden rounded-3xl bg-zinc-100 sm:size-32">
              {item.product.image && <Image src={item.product.image.url} alt={item.product.image.alt} fill sizes="128px" className="object-cover" />}
            </Link>
            <div className="flex flex-1 flex-col">
              <div className="flex justify-between gap-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">{item.product.brand?.name}</p>
                  <Link href={`/products/${item.product.slug}`} className="font-medium hover:underline">{item.product.name}</Link>
                  <p className="mt-1 text-sm text-zinc-500">{formatPrice(item.product.final_price)} each</p>
                </div>
                <p className="font-semibold">{formatPrice(item.subtotal)}</p>
              </div>
              <div className="mt-auto flex items-center justify-between pt-4">
                <QuantityStepper size="sm" value={item.quantity} max={item.product.stock} onChange={(q) => updateCartItem(item.id, q)} />
                <button onClick={() => removeCartItem(item.id)} className="flex items-center gap-1.5 text-sm text-zinc-500 hover:text-rose-600"><Trash2 className="size-4" />Remove</button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div className="lg:sticky lg:top-24 lg:self-start">
        <OrderSummary subtotal={cart.subtotal} shipping={cart.shipping_fee} total={cart.total} threshold={cart.free_shipping_threshold}>
          <ButtonLink href="/checkout" variant="brand" size="lg" className="mt-6 w-full">Checkout <ArrowRight className="size-4" /></ButtonLink>
          <Link href="/products" className="mt-4 block text-center text-sm font-medium text-zinc-600 hover:text-zinc-900">Continue shopping</Link>
        </OrderSummary>
      </div>
    </div>
  );
}

export function CartView() {
  return (
    <div className="container-page py-12">
      <PageTitle title="Shopping cart" />
      <RequireAuth><Cart /></RequireAuth>
    </div>
  );
}
