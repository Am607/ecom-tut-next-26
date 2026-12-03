import { ButtonLink } from "@/components/ui/Button";

export const metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <p className="font-display text-[8rem] font-medium leading-none tracking-tighter text-zinc-200">404</p>
      <h1 className="mt-2 font-display text-4xl font-medium tracking-tight">We couldn’t find that page</h1>
      <p className="mt-4 max-w-md text-zinc-600">It may have moved, or the link might be outdated. Try browsing our latest products instead.</p>
      <div className="mt-8 flex gap-3">
        <ButtonLink href="/products">Shop products</ButtonLink>
        <ButtonLink href="/" variant="secondary">Go home</ButtonLink>
      </div>
    </div>
  );
}
