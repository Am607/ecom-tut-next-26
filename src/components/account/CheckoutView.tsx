"use client";

import { Banknote, Loader2, Lock } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { useStore } from "@/components/providers/StoreProvider";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Field, inputClass } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { api, HttpError } from "@/lib/client";
import type { OrderDetail } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

import { OrderSummary } from "./CartView";
import { PageTitle, RequireAuth } from "./RequireAuth";

const schema = z.object({
  full_name: z.string().min(2, "Enter your full name"),
  email: z.email("Enter a valid email"),
  phone: z.string().min(6, "Enter a phone number"),
  address_line1: z.string().min(3, "Enter your street address"),
  address_line2: z.string().optional(),
  city: z.string().min(2, "Enter your city"),
  state: z.string().optional(),
  postal_code: z.string().min(3, "Enter a postal code"),
  country: z.string().min(2, "Enter your country"),
  notes: z.string().max(500).optional(),
});

function Checkout() {
  const { cart, user, reloadCart } = useStore();
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  if (!cart) return <Skeleton className="h-96" />;
  if (!cart.items.length) {
    return (
      <div className="rounded-[2rem] bg-zinc-50 px-6 py-20 text-center">
        <p className="font-display text-3xl">Nothing to check out</p>
        <ButtonLink href="/products" className="mt-6">Browse products</ButtonLink>
      </div>
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const i of parsed.error.issues) errs[String(i.path[0])] ??= i.message;
      setErrors(errs);
      toast.error("Please check the highlighted fields");
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      const order = await api<OrderDetail>("proxy/orders", { method: "POST", body: { ...parsed.data, payment_method: "cod" } });
      await reloadCart();
      router.push(`/orders/${order.id}?placed=1`);
    } catch (err) {
      toast.error(err instanceof HttpError ? err.message : "Could not place your order");
      await reloadCart();
    } finally {
      setBusy(false);
    }
  }

  const name = user ? `${user.first_name} ${user.last_name}`.trim() : "";
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-10 lg:grid-cols-[1fr_400px]">
      <div className="space-y-10">
        <section>
          <h2 className="mb-5 text-lg font-semibold">Contact</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Email" name="email" type="email" defaultValue={user?.email} autoComplete="email" error={errors.email} />
            <Field label="Phone" name="phone" type="tel" defaultValue={user?.phone} autoComplete="tel" error={errors.phone} />
          </div>
        </section>
        <section>
          <h2 className="mb-5 text-lg font-semibold">Shipping address</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field className="sm:col-span-2" label="Full name" name="full_name" defaultValue={name} autoComplete="name" error={errors.full_name} />
            <Field className="sm:col-span-2" label="Address" name="address_line1" autoComplete="address-line1" error={errors.address_line1} />
            <Field className="sm:col-span-2" label="Apartment, suite, etc. (optional)" name="address_line2" autoComplete="address-line2" />
            <Field label="City" name="city" autoComplete="address-level2" error={errors.city} />
            <Field label="State / region" name="state" autoComplete="address-level1" />
            <Field label="Postal code" name="postal_code" autoComplete="postal-code" error={errors.postal_code} />
            <Field label="Country" name="country" defaultValue="United States" autoComplete="country-name" error={errors.country} />
            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="notes" className="block text-sm font-medium text-zinc-800">Order notes (optional)</label>
              <textarea id="notes" name="notes" rows={3} className={inputClass} placeholder="Delivery instructions, gift message…" />
            </div>
          </div>
        </section>
        <section>
          <h2 className="mb-5 text-lg font-semibold">Payment</h2>
          <label className="flex items-center gap-4 rounded-2xl p-4 ring-2 ring-zinc-900">
            <input type="radio" checked readOnly className="size-4 accent-zinc-900" />
            <Banknote className="size-5 text-zinc-600" />
            <div><p className="text-sm font-semibold">Cash on delivery</p><p className="text-xs text-zinc-500">Pay when your order arrives.</p></div>
          </label>
        </section>
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <ul className="mb-6 space-y-4">
          {cart.items.map((i) => (
            <li key={i.id} className="flex items-center gap-4">
              <div className="relative size-16 shrink-0 overflow-hidden rounded-2xl bg-zinc-100">
                {i.product.image && <Image src={i.product.image.url} alt={i.product.image.alt} fill sizes="64px" className="object-cover" />}
                <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-zinc-900 text-[10px] font-bold text-white">{i.quantity}</span>
              </div>
              <p className="flex-1 text-sm font-medium">{i.product.name}</p>
              <p className="text-sm font-semibold">{formatPrice(i.subtotal)}</p>
            </li>
          ))}
        </ul>
        <OrderSummary subtotal={cart.subtotal} shipping={cart.shipping_fee} total={cart.total} threshold={cart.free_shipping_threshold}>
          <Button type="submit" variant="brand" size="lg" className="mt-6 w-full" disabled={busy}>
            {busy ? <Loader2 className="size-5 animate-spin" /> : <><Lock className="size-4" /> Place order</>}
          </Button>
          <p className="mt-3 text-center text-xs text-zinc-500">By placing your order you agree to our terms.</p>
        </OrderSummary>
      </div>
    </form>
  );
}

export function CheckoutView() {
  return (
    <div className="container-page py-12">
      <PageTitle title="Checkout" subtitle="Almost there — just a few details." />
      <RequireAuth><Checkout /></RequireAuth>
    </div>
  );
}
