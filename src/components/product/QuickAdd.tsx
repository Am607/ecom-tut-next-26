"use client";

import { Loader2, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { useStore } from "@/components/providers/StoreProvider";

export function QuickAdd({ productId, name, disabled }: { productId: number; name: string; disabled?: boolean }) {
  const { addToCart, setCartOpen } = useStore();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={disabled || busy}
      onClick={async (e) => {
        e.preventDefault();
        setBusy(true);
        const ok = await addToCart(productId, 1);
        setBusy(false);
        if (ok) {
          toast.success("Added to cart", { description: name, action: { label: "View cart", onClick: () => setCartOpen(true) } });
        }
      }}
      className="flex w-full items-center justify-center gap-2 rounded-full bg-white/95 py-2.5 text-sm font-semibold text-zinc-900 shadow-lg backdrop-blur transition hover:bg-zinc-900 hover:text-white disabled:opacity-60"
    >
      {busy ? <Loader2 className="size-4 animate-spin" /> : <ShoppingBag className="size-4" />}
      {disabled ? "Sold out" : "Quick add"}
    </button>
  );
}
