import { NextResponse, type NextRequest } from "next/server";

import { forbidden, forwardAuthenticated, isSameOrigin } from "@/lib/bff";

// Only user-scoped endpoints may be reached through the proxy.
const ALLOWED = /^(cart|wishlist|orders|auth\/me|auth\/change-password)(\/|$)/;

async function handle(req: NextRequest, ctx: RouteContext<"/api/proxy/[...path]">) {
  const { path } = await ctx.params;
  const joined = path.map(encodeURIComponent).join("/");
  if (!ALLOWED.test(joined)) return NextResponse.json({ detail: "Not found." }, { status: 404 });
  if (!isSameOrigin(req)) return forbidden();
  return forwardAuthenticated(req, joined);
}

export { handle as GET, handle as POST, handle as PATCH, handle as DELETE };
