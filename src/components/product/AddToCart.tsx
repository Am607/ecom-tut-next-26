"use client";

import { Check, Loader2, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { useStore } from "@/components/providers/StoreProvider";
import { Button } from "@/components/ui/Button";
import { QuantityStepper } from "@/components/ui/QuantityStepper";

import { WishlistButton } from "./WishlistButton";

export function AddToCart({ productId, name, stock }: { productId: number; name: string; stock: number }) {
  const { addToCart, setCartOpen } = useStore();
  const [qty, setQty] = useState(1);
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const soldOut = stock <= 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        {!soldOut && <QuantityStepper value={qty} onChange={setQty} max={stock} />}
        <Button
          variant="primary"
          size="lg"
          className="flex-1"
          disabled={soldOut || state === "busy"}
          onClick={async () => {
            setState("busy");
            const ok = await addToCart(productId, qty);
            setState(ok ? "done" : "idle");
            if (ok) {
              toast.success(`${qty} × ${name} added to cart`, { action: { label: "View cart", onClick: () => setCartOpen(true) } });
              setTimeout(() => setState("idle"), 1800);
            }
          }}
        >
          {state === "busy" ? <Loader2 className="size-5 animate-spin" /> : state === "done" ? <Check className="size-5" /> : <ShoppingBag className="size-5" />}
          {soldOut ? "Sold out" : state === "done" ? "Added" : "Add to cart"}
        </Button>
        <WishlistButton productId={productId} name={name} className="size-13 rounded-full ring-1 ring-zinc-200 hover:ring-zinc-400" />
      </div>
      {!soldOut && stock <= 5 && <p className="text-sm font-medium text-amber-700">Only {stock} left — order soon.</p>}
    </div>
  );
}
