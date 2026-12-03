import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export const inputClass =
  "block w-full rounded-xl border-0 bg-white px-4 py-3 text-sm text-zinc-900 shadow-sm ring-1 ring-inset ring-zinc-200 placeholder:text-zinc-400 focus:ring-2 focus:ring-inset focus:ring-brand-500 transition";

export function Field({
  label, error, className, id, hint, ...props
}: ComponentProps<"input"> & { label: string; error?: string; hint?: string }) {
  const inputId = id ?? props.name;
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={inputId} className="block text-sm font-medium text-zinc-800">{label}</label>
      <input id={inputId} className={cn(inputClass, error && "ring-rose-300 focus:ring-rose-500")} aria-invalid={!!error} {...props} />
      {error ? <p className="text-xs font-medium text-rose-600">{error}</p> : hint ? <p className="text-xs text-zinc-500">{hint}</p> : null}
    </div>
  );
}
