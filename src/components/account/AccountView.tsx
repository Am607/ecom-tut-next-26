"use client";

import { Heart, Loader2, LogOut, Package } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

import { useStore } from "@/components/providers/StoreProvider";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Input";
import { api, HttpError } from "@/lib/client";
import type { User } from "@/lib/types";
import { formatDate } from "@/lib/utils";

import { PageTitle, RequireAuth } from "./RequireAuth";

function Account() {
  const { user, refreshUser, logout } = useStore();
  const [saving, setSaving] = useState(false);
  const [pwErrors, setPwErrors] = useState<Record<string, string>>({});
  if (!user) return null;

  return (
    <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
      <aside className="space-y-2">
        <div className="mb-4 flex items-center gap-3 rounded-3xl bg-zinc-50 p-5">
          <span className="grid size-12 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-fuchsia-500 text-lg font-bold uppercase text-white">{(user.first_name || user.email)[0]}</span>
          <div className="min-w-0"><p className="truncate font-semibold">{user.first_name} {user.last_name}</p><p className="text-xs text-zinc-500">Member since {formatDate(user.date_joined, { month: "long", year: "numeric" })}</p></div>
        </div>
        <Link href="/orders" className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium hover:bg-zinc-50"><Package className="size-4 text-zinc-400" />Orders</Link>
        <Link href="/wishlist" className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium hover:bg-zinc-50"><Heart className="size-4 text-zinc-400" />Wishlist</Link>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-rose-600 hover:bg-rose-50"><LogOut className="size-4" />Sign out</button>
      </aside>
      <div className="space-y-8">
        <form className="rounded-[2rem] p-6 ring-1 ring-zinc-200 sm:p-8" onSubmit={async (e) => {
          e.preventDefault();
          setSaving(true);
          const body = Object.fromEntries(new FormData(e.currentTarget));
          try { await api<User>("proxy/auth/me", { method: "PATCH", body }); await refreshUser(); toast.success("Profile updated"); }
          catch (err) { toast.error(err instanceof HttpError ? err.message : "Could not save"); }
          finally { setSaving(false); }
        }}>
          <h2 className="text-lg font-semibold">Profile</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Field label="First name" name="first_name" defaultValue={user.first_name} />
            <Field label="Last name" name="last_name" defaultValue={user.last_name} />
            <Field label="Email" name="email_display" defaultValue={user.email} disabled hint="Contact support to change your email." />
            <Field label="Phone" name="phone" defaultValue={user.phone} type="tel" />
          </div>
          <Button className="mt-6" disabled={saving}>{saving && <Loader2 className="size-4 animate-spin" />}Save changes</Button>
        </form>
        <form className="rounded-[2rem] p-6 ring-1 ring-zinc-200 sm:p-8" onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const body = Object.fromEntries(new FormData(form));
          try {
            await api("proxy/auth/change-password", { method: "POST", body });
            setPwErrors({}); form.reset(); toast.success("Password changed");
          } catch (err) {
            if (err instanceof HttpError) {
              const errs: Record<string, string> = {};
              for (const [k, v] of Object.entries(err.data)) errs[k] = Array.isArray(v) ? String(v[0]) : String(v);
              setPwErrors(errs);
            }
          }
        }}>
          <h2 className="text-lg font-semibold">Change password</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Field label="Current password" name="current_password" type="password" autoComplete="current-password" error={pwErrors.current_password} />
            <Field label="New password" name="new_password" type="password" autoComplete="new-password" error={pwErrors.new_password} />
          </div>
          <Button variant="secondary" className="mt-6">Update password</Button>
        </form>
      </div>
    </div>
  );
}

export function AccountView() {
  return (
    <div className="container-page py-12">
      <PageTitle title="My account" />
      <RequireAuth><Account /></RequireAuth>
    </div>
  );
}
