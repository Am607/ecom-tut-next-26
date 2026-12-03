import { NextResponse, type NextRequest } from "next/server";

import { clearAuthCookies, forbidden, isSameOrigin } from "@/lib/bff";

export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return forbidden();
  const res = NextResponse.json({ ok: true });
  clearAuthCookies(res);
  return res;
}
