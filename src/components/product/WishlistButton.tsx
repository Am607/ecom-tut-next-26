"use client";

import { Heart } from "lucide-react";

import { useStore } from "@/components/providers/StoreProvider";
import { cn } from "@/lib/utils";

export function WishlistButton({ productId, name, className, withLabel }: { productId: number; name: string; className?: string; withLabel?: boolean }) {
  const { wishlistIds, toggleWishlist } = useStore();
  const saved = wishlistIds.has(productId);
  return (
    <button
      type="button"
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleWishlist(productId, name); }}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
      className={cn("inline-flex items-center justify-center gap-2 transition", className)}
    >
      <Heart className={cn("size-[18px] transition", saved ? "fill-rose-500 text-rose-500 scale-110" : "text-zinc-700")} />
      {withLabel && <span>{saved ? "Saved" : "Save"}</span>}
    </button>
  );
}
