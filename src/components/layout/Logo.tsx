import Link from "next/link";

export function Logo({ name }: { name: string }) {
  return (
    <Link href="/" className="group flex items-center gap-2" aria-label={`${name} — home`}>
      <span className="relative grid size-8 place-items-center overflow-hidden rounded-xl bg-zinc-900 text-white">
        <span className="absolute inset-0 bg-gradient-to-br from-brand-500 to-fuchsia-500 opacity-0 transition group-hover:opacity-100" />
        <svg viewBox="0 0 24 24" className="relative size-4" fill="currentColor" aria-hidden><path d="M12 2l2.4 7.2H22l-6 4.6 2.3 7.2L12 16.6 5.7 21l2.3-7.2-6-4.6h7.6z" /></svg>
      </span>
      <span className="font-display text-xl font-semibold tracking-tight">{name}</span>
    </Link>
  );
}
