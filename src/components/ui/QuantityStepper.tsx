"use client";

import { Minus, Plus } from "lucide-react";

import { cn } from "@/lib/utils";

export function QuantityStepper({
  value, onChange, min = 1, max = 99, size = "md", disabled,
}: { value: number; onChange: (v: number) => void; min?: number; max?: number; size?: "sm" | "md"; disabled?: boolean }) {
  const btn = cn("grid place-items-center text-zinc-600 transition hover:text-zinc-900 disabled:opacity-30", size === "sm" ? "size-8" : "size-11");
  return (
    <div className={cn("inline-flex items-center rounded-full ring-1 ring-zinc-200", disabled && "opacity-50")}>
      <button type="button" className={btn} onClick={() => onChange(Math.max(min, value - 1))} disabled={disabled || value <= min} aria-label="Decrease quantity">
        <Minus className="size-4" />
      </button>
      <span className={cn("min-w-8 text-center font-semibold tabular-nums", size === "sm" ? "text-sm" : "text-base")} aria-live="polite">{value}</span>
      <button type="button" className={btn} onClick={() => onChange(Math.min(max, value + 1))} disabled={disabled || value >= max} aria-label="Increase quantity">
        <Plus className="size-4" />
      </button>
    </div>
  );
}
