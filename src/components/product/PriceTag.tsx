import { cn, formatPrice } from "@/lib/utils";

export function PriceTag({
  price, finalPrice, onSale, currency = "INR", size = "md", className,
}: { price: string; finalPrice: string; onSale: boolean; currency?: string; size?: "md" | "lg"; className?: string }) {
  return (
    <div className={cn("flex items-baseline gap-2", className)}>
      <span className={cn("font-semibold tracking-tight", size === "lg" ? "text-3xl" : "text-base", onSale ? "text-rose-600" : "text-zinc-900")}>
        {formatPrice(finalPrice, currency)}
      </span>
      {onSale && (
        <span className={cn("text-zinc-400 line-through", size === "lg" ? "text-lg" : "text-sm")}>
          <span className="sr-only">Was </span>{formatPrice(price, currency)}
        </span>
      )}
    </div>
  );
}
