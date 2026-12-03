"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import useSWR, { SWRConfig } from "swr";

import { api, fetcher, HttpError } from "@/lib/client";
import type { Cart, User, WishlistItem } from "@/lib/types";

type StoreContext = {
  user: User | null | undefined; // undefined = loading
  cart: Cart | undefined;
  wishlist: WishlistItem[] | undefined;
  wishlistIds: Set<number>;
  login: (email: string, password: string) => Promise<User>;
  register: (data: { email: string; password: string; first_name?: string; last_name?: string }) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<unknown>;
  addToCart: (productId: number, quantity?: number) => Promise<boolean>;
  updateCartItem: (itemId: number, quantity: number) => Promise<void>;
  removeCartItem: (itemId: number) => Promise<void>;
  toggleWishlist: (productId: number, name?: string) => Promise<void>;
  reloadCart: () => Promise<unknown>;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
};

const Ctx = createContext<StoreContext | null>(null);

async function loadUser() {
  try {
    return await api<User>("proxy/auth/me");
  } catch (e) {
    if (e instanceof HttpError && e.status === 401) return null;
    throw e;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [cartOpen, setCartOpen] = useState(false);
  const { data: user, mutate: mutateUser } = useSWR("me", loadUser, { revalidateOnFocus: false });
  const authed = !!user;
  const { data: cart, mutate: mutateCart } = useSWR<Cart>(authed ? "proxy/cart" : null, fetcher);
  const { data: wishlist, mutate: mutateWishlist } = useSWR<WishlistItem[]>(authed ? "proxy/wishlist" : null, fetcher);

  const wishlistIds = useMemo(() => new Set((wishlist ?? []).map((w) => w.product.id)), [wishlist]);

  const requireAuth = useCallback(() => {
    if (user) return true;
    toast("Please sign in to continue", { description: "Create a free account in seconds." });
    router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`);
    return false;
  }, [user, router]);

  const login = useCallback(async (email: string, password: string) => {
    const { user } = await api<{ user: User }>("auth/login", { method: "POST", body: { email, password } });
    await mutateUser(user, { revalidate: false });
    return user;
  }, [mutateUser]);

  const register = useCallback(async (data: { email: string; password: string; first_name?: string; last_name?: string }) => {
    const { user } = await api<{ user: User }>("auth/register", { method: "POST", body: data });
    await mutateUser(user, { revalidate: false });
    return user;
  }, [mutateUser]);

  const logout = useCallback(async () => {
    await api("auth/logout", { method: "POST" });
    await mutateUser(null, { revalidate: false });
    await mutateCart(undefined, { revalidate: false });
    await mutateWishlist(undefined, { revalidate: false });
    router.push("/");
    router.refresh();
  }, [mutateUser, mutateCart, mutateWishlist, router]);

  const addToCart = useCallback(async (productId: number, quantity = 1) => {
    if (!requireAuth()) return false;
    try {
      const next = await api<Cart>("proxy/cart/items", { method: "POST", body: { product_id: productId, quantity } });
      await mutateCart(next, { revalidate: false });
      return true;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not add to cart");
      return false;
    }
  }, [requireAuth, mutateCart]);

  const updateCartItem = useCallback(async (itemId: number, quantity: number) => {
    try {
      const next = await api<Cart>(`proxy/cart/items/${itemId}`, { method: "PATCH", body: { quantity } });
      await mutateCart(next, { revalidate: false });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not update cart");
    }
  }, [mutateCart]);

  const removeCartItem = useCallback(async (itemId: number) => {
    const next = await api<Cart>(`proxy/cart/items/${itemId}`, { method: "DELETE" });
    await mutateCart(next, { revalidate: false });
  }, [mutateCart]);

  const toggleWishlist = useCallback(async (productId: number, name?: string) => {
    if (!requireAuth()) return;
    const saved = wishlistIds.has(productId);
    // optimistic update
    await mutateWishlist(async (current) => {
      if (saved) {
        await api(`proxy/wishlist/${productId}`, { method: "DELETE" });
        return (current ?? []).filter((w) => w.product.id !== productId);
      }
      const item = await api<WishlistItem>("proxy/wishlist", { method: "POST", body: { product_id: productId } });
      return [item, ...(current ?? []).filter((w) => w.product.id !== productId)];
    }, {
      optimisticData: (current) => saved ? (current ?? []).filter((w) => w.product.id !== productId) : current ?? [],
      rollbackOnError: true,
      revalidate: false,
    });
    toast.success(saved ? "Removed from wishlist" : "Saved to wishlist", { description: name });
  }, [requireAuth, wishlistIds, mutateWishlist]);

  const value = useMemo<StoreContext>(() => ({
    user, cart, wishlist, wishlistIds, login, register, logout,
    refreshUser: () => mutateUser(),
    addToCart, updateCartItem, removeCartItem, toggleWishlist,
    reloadCart: () => mutateCart(),
    cartOpen, setCartOpen,
  }), [user, cart, wishlist, wishlistIds, login, register, logout, mutateUser, addToCart, updateCartItem,
    removeCartItem, toggleWishlist, mutateCart, cartOpen]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <SWRConfig value={{ shouldRetryOnError: false }}>
      <StoreProvider>{children}</StoreProvider>
    </SWRConfig>
  );
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used inside <Providers>");
  return ctx;
}
