import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

// Private, user-specific pages: never index.
export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Signals these routes render per request (content is client-side and user-specific). */
async function RequestTimeMarker() {
  await connection();
  return null;
}

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense><RequestTimeMarker /></Suspense>
      {children}
    </>
  );
}
