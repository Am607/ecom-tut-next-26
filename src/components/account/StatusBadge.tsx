import type { OrderStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const tones: Record<OrderStatus, string> = {
  pending: "bg-amber-50 text-amber-700 ring-amber-600/20",
  paid: "bg-sky-50 text-sky-700 ring-sky-600/20",
  processing: "bg-violet-50 text-violet-700 ring-violet-600/20",
  shipped: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
  delivered: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  cancelled: "bg-rose-50 text-rose-700 ring-rose-600/20",
};

export function StatusBadge({ status, label }: { status: OrderStatus; label: string }) {
  return <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset", tones[status])}><span className="size-1.5 rounded-full bg-current" />{label}</span>;
}
