"use client";

import { ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { useStore } from "@/components/providers/StoreProvider";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Input";
import { HttpError } from "@/lib/client";

const loginSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});
const registerSchema = z.object({
  first_name: z.string().min(1, "Enter your first name").max(150),
  last_name: z.string().max(150).optional(),
  email: z.email("Enter a valid email address"),
  password: z.string().min(8, "Use at least 8 characters"),
});

type Errors = Record<string, string>;

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const { login, register } = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const next = params.get("next");
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const parsed = (mode === "login" ? loginSchema : registerSchema).safeParse(values);
    if (!parsed.success) {
      const errs: Errors = {};
      for (const issue of parsed.error.issues) errs[String(issue.path[0])] ??= issue.message;
      setErrors(errs);
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      const user = mode === "login"
        ? await login(values.email, values.password)
        : await register(parsed.data as z.infer<typeof registerSchema>);
      toast.success(mode === "login" ? `Welcome back${user.first_name ? `, ${user.first_name}` : ""}!` : "Your account is ready 🎉");
      router.replace(safeNext);
      router.refresh();
    } catch (err) {
      if (err instanceof HttpError && err.data && typeof err.data === "object") {
        const errs: Errors = {};
        for (const [k, v] of Object.entries(err.data)) errs[k] = Array.isArray(v) ? String(v[0]) : String(v);
        setErrors(errs.detail ? { form: mode === "login" ? "Incorrect email or password." : errs.detail } : errs);
      } else setErrors({ form: "Something went wrong. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {errors.form && <p role="alert" className="rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 ring-1 ring-rose-200">{errors.form}</p>}
      {mode === "register" && (
        <div className="grid grid-cols-2 gap-4">
          <Field label="First name" name="first_name" autoComplete="given-name" error={errors.first_name} />
          <Field label="Last name" name="last_name" autoComplete="family-name" error={errors.last_name} />
        </div>
      )}
      <Field label="Email" name="email" type="email" autoComplete="email" placeholder="you@example.com" error={errors.email} />
      <div className="relative">
        <Field
          label="Password" name="password" type={show ? "text" : "password"}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          placeholder={mode === "register" ? "At least 8 characters" : "••••••••"} error={errors.password}
        />
        <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-[34px] grid size-8 place-items-center rounded-lg text-zinc-400 hover:text-zinc-700" aria-label={show ? "Hide password" : "Show password"}>
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      <Button type="submit" variant="primary" size="lg" className="w-full" disabled={busy}>
        {busy ? <Loader2 className="size-5 animate-spin" /> : <>{mode === "login" ? "Sign in" : "Create account"} <ArrowRight className="size-4" /></>}
      </Button>
      <p className="text-center text-sm text-zinc-600">
        {mode === "login" ? "New here? " : "Already have an account? "}
        <Link href={`/${mode === "login" ? "register" : "login"}${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-brand-600 hover:text-brand-700">
          {mode === "login" ? "Create an account" : "Sign in"}
        </Link>
      </p>
    </form>
  );
}
