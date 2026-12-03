"use client";

import { Heart } from "lucide-react";

import { ProductCard } from "@/components/product/ProductCard";
import { useStore } from "@/components/providers/StoreProvider";
import { ButtonLink } from "@/components/ui/Button";
import { ProductGridSkeleton } from "@/components/ui/Skeleton";

import { PageTitle, RequireAuth } from "./RequireAuth";

function Wishlist() {
  const { wishlist } = useStore();
  if (!wishlist) return <ProductGridSkeleton count={4} />;
  if (!wishlist.length) {
    return (
      <div className="rounded-[2rem] bg-zinc-50 px-6 py-20 text-center">
        <Heart className="mx-auto size-10 text-zinc-300" />
        <p className="mt-6 font-display text-3xl">No favourites yet</p>
        <p className="mt-2 text-zinc-600">Tap the heart on any product to save it here.</p>
        <ButtonLink href="/products" className="mt-8">Discover products</ButtonLink>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
      {wishlist.map((w) => <ProductCard key={w.id} product={w.product} />)}
    </div>
  );
}

export function WishlistView() {
  return (
    <div className="container-page py-12">
      <PageTitle title="Wishlist" subtitle="Everything you’ve saved for later." />
      <RequireAuth><Wishlist /></RequireAuth>
    </div>
  );
}
