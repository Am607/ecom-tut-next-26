"use client";

import { ChevronRight, Package } from "lucide-react";
import Link from "next/link";
import useSWR from "swr";

import { ButtonLink } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { fetcher } from "@/lib/client";
import type { OrderSummary, Paginated } from "@/lib/types";
import { formatDate, formatPrice } from "@/lib/utils";

import { PageTitle, RequireAuth } from "./RequireAuth";
import { StatusBadge } from "./StatusBadge";

function Orders() {
  const { data } = useSWR<Paginated<OrderSummary>>("proxy/orders?page_size=48", fetcher);
  if (!data) return <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-24" />)}</div>;
  if (!data.results.length) {
    return (
      <div className="rounded-[2rem] bg-zinc-50 px-6 py-20 text-center">
        <Package className="mx-auto size-10 text-zinc-300" />
        <p className="mt-6 font-display text-3xl">No orders yet</p>
        <p className="mt-2 text-zinc-600">When you place an order, it will show up here.</p>
        <ButtonLink href="/products" className="mt-8">Start shopping</ButtonLink>
      </div>
    );
  }
  return (
    <ul className="space-y-3">
      {data.results.map((o) => (
        <li key={o.id}>
          <Link href={`/orders/${o.id}`} className="group flex flex-wrap items-center gap-4 rounded-3xl p-5 ring-1 ring-zinc-200 transition hover:bg-zinc-50 hover:ring-zinc-300 sm:p-6">
            <span className="grid size-12 place-items-center rounded-2xl bg-zinc-100"><Package className="size-5 text-zinc-500" /></span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{o.order_number}</p>
              <p className="text-sm text-zinc-500">{formatDate(o.created_at, { dateStyle: "long" })} · {o.item_count} item{o.item_count === 1 ? "" : "s"}</p>
            </div>
            <StatusBadge status={o.status} label={o.status_display} />
            <p className="w-24 text-right font-semibold">{formatPrice(o.total)}</p>
            <ChevronRight className="size-5 text-zinc-300 transition group-hover:translate-x-0.5 group-hover:text-zinc-500" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function OrdersView() {
  return (
    <div className="container-page max-w-4xl py-12">
      <PageTitle title="Your orders" subtitle="Track, review and manage your purchases." />
      <RequireAuth><Orders /></RequireAuth>
    </div>
  );
}
