"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { useStore } from "@/components/providers/StoreProvider";

export function RequireAuth({ children }: { children: ReactNode }) {
  const { user } = useStore();
  const router = useRouter();
  useEffect(() => {
    if (user === null) router.replace(`/login?next=${encodeURIComponent(window.location.pathname)}`);
  }, [user, router]);
  if (!user) return <div className="grid min-h-[50vh] place-items-center"><Loader2 className="size-6 animate-spin text-zinc-400" /></div>;
  return <>{children}</>;
}

export function PageTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="mb-10">
      <h1 className="font-display text-4xl font-medium tracking-tight sm:text-5xl">{title}</h1>
      {subtitle && <p className="mt-2 text-zinc-600">{subtitle}</p>}
    </header>
  );
}
