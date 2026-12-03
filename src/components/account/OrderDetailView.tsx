"use client";

import { Check, ChevronLeft, PartyPopper } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import useSWR from "swr";

import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { api, fetcher, HttpError } from "@/lib/client";
import type { OrderDetail } from "@/lib/types";
import { cn, formatDate, formatPrice } from "@/lib/utils";

import { OrderSummary } from "./CartView";
import { RequireAuth } from "./RequireAuth";
import { StatusBadge } from "./StatusBadge";

const STEPS = ["pending", "paid", "processing", "shipped", "delivered"] as const;

function Order() {
  const { id } = useParams<{ id: string }>();
  const placed = useSearchParams().get("placed");
  const { data: order, mutate, error } = useSWR<OrderDetail>(`proxy/orders/${id}`, fetcher);
  const [busy, setBusy] = useState(false);

  if (error) return <p className="rounded-3xl bg-zinc-50 p-12 text-center text-zinc-600">We couldn’t find that order.</p>;
  if (!order) return <Skeleton className="h-96" />;
  const step = STEPS.indexOf(order.status as (typeof STEPS)[number]);

  return (
    <>
      {placed && (
        <div className="mb-10 flex items-center gap-4 rounded-3xl bg-emerald-50 p-6 ring-1 ring-emerald-200">
          <span className="grid size-12 place-items-center rounded-full bg-emerald-600 text-white"><PartyPopper className="size-6" /></span>
          <div><p className="font-semibold text-emerald-900">Thank you! Your order has been placed.</p><p className="text-sm text-emerald-800">A confirmation for {order.order_number} has been recorded. We’ll get it ready right away.</p></div>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-medium tracking-tight">Order {order.order_number}</h1>
          <p className="mt-1 text-zinc-500">Placed {formatDate(order.created_at, { dateStyle: "long", timeStyle: "short" })}</p>
        </div>
        <StatusBadge status={order.status} label={order.status_display} />
      </div>

      {order.status !== "cancelled" && (
        <ol className="mt-10 grid grid-cols-5 gap-2">
          {STEPS.map((s, i) => (
            <li key={s} className="flex flex-col gap-2">
              <span className={cn("h-1.5 rounded-full", i <= step ? "bg-brand-600" : "bg-zinc-200")} />
              <span className={cn("flex items-center gap-1 text-xs font-medium capitalize", i <= step ? "text-zinc-900" : "text-zinc-400")}>{i <= step && <Check className="size-3" />}{s}</span>
            </li>
          ))}
        </ol>
      )}

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-8">
          <ul className="divide-y divide-zinc-100 rounded-3xl ring-1 ring-zinc-200">
            {order.items.map((it) => (
              <li key={it.id} className="flex items-center gap-4 p-5">
                <div className="relative size-16 shrink-0 overflow-hidden rounded-2xl bg-zinc-100">{it.image && <Image src={it.image.url} alt={it.image.alt} fill sizes="64px" className="object-cover" />}</div>
                <div className="flex-1">
                  {it.product_slug ? <Link href={`/products/${it.product_slug}`} className="font-medium hover:underline">{it.product_name}</Link> : <p className="font-medium">{it.product_name}</p>}
                  <p className="text-sm text-zinc-500">{formatPrice(it.unit_price)} × {it.quantity}</p>
                </div>
                <p className="font-semibold">{formatPrice(it.subtotal)}</p>
              </li>
            ))}
          </ul>
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="rounded-3xl p-6 ring-1 ring-zinc-200">
              <h2 className="text-sm font-semibold">Shipping to</h2>
              <address className="mt-3 text-sm not-italic leading-relaxed text-zinc-600">{order.full_name}<br />{order.address_line1}{order.address_line2 && <><br />{order.address_line2}</>}<br />{order.city}{order.state && `, ${order.state}`} {order.postal_code}<br />{order.country}</address>
            </div>
            <div className="rounded-3xl p-6 ring-1 ring-zinc-200">
              <h2 className="text-sm font-semibold">Payment</h2>
              <p className="mt-3 text-sm text-zinc-600">{order.payment_method_display}</p>
              <p className="mt-1 text-sm text-zinc-600">{order.email} · {order.phone}</p>
            </div>
          </div>
        </div>
        <div className="lg:sticky lg:top-24 lg:self-start">
          <OrderSummary subtotal={order.subtotal} shipping={order.shipping_fee} total={order.total}>
            {order.can_cancel && (
              <Button variant="secondary" className="mt-6 w-full text-rose-600" disabled={busy} onClick={async () => {
                if (!window.confirm("Cancel this order?")) return;
                setBusy(true);
                try { await mutate(await api<OrderDetail>(`proxy/orders/${order.id}/cancel`, { method: "POST" }), { revalidate: false }); toast.success("Order cancelled"); }
                catch (e) { toast.error(e instanceof HttpError ? e.message : "Could not cancel"); }
                finally { setBusy(false); }
              }}>Cancel order</Button>
            )}
          </OrderSummary>
        </div>
      </div>
    </>
  );
}

export function OrderDetailView() {
  return (
    <div className="container-page py-12">
      <Link href="/orders" className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-zinc-500 hover:text-zinc-900"><ChevronLeft className="size-4" />All orders</Link>
      <RequireAuth><Order /></RequireAuth>
    </div>
  );
}
