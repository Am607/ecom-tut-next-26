import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(value: string | number, currency = "INR") {
  const n = Number(value);
  // Whole-rupee prices read cleaner (₹1,999 rather than ₹1,999.00).
  return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n);
}

export function formatDate(value: string, opts: Intl.DateTimeFormatOptions = { dateStyle: "medium" }) {
  return new Intl.DateTimeFormat("en-IN", { ...opts, timeZone: "UTC" }).format(new Date(value));
}

/** Read a single string value from Next.js searchParams. */
export function param(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export function toPage(value: string | string[] | undefined) {
  const n = parseInt(param(value) ?? "1", 10);
  return Number.isFinite(n) && n > 0 ? n : 1;
}
