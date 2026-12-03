"use client";

import { Button } from "@/components/ui/Button";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container-page flex min-h-[50vh] flex-col items-center justify-center py-24 text-center">
      <h1 className="font-display text-4xl font-medium tracking-tight">Something went wrong</h1>
      <p className="mt-3 text-zinc-600">We couldn’t load this page. Please try again.</p>
      <Button className="mt-8" onClick={reset}>Try again</Button>
    </div>
  );
}
