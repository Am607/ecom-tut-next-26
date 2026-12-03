import { NextResponse, type NextRequest } from "next/server";

/** Optimistic auth gate: bounce visitors without a session to /login. Real checks happen in Django. */
export function proxy(req: NextRequest) {
  if (!req.cookies.has("lumen_session")) {
    const url = new URL("/login", req.url);
    url.searchParams.set("next", req.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/account/:path*", "/orders/:path*", "/checkout/:path*", "/wishlist/:path*"],
};
