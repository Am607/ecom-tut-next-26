import "server-only";

import { NextResponse, type NextRequest } from "next/server";

import { apiUrl } from "./config";

/**
 * Backend-for-frontend helpers. JWTs live in httpOnly cookies and never reach browser JavaScript;
 * the browser talks to /api/* on this origin and we attach the bearer token server-side.
 */

export const ACCESS_COOKIE = "lumen_access";
export const REFRESH_COOKIE = "lumen_refresh";
export const SESSION_HINT_COOKIE = "lumen_session"; // non-secret flag readable by proxy.ts

const secure = process.env.NODE_ENV === "production";
const ACCESS_MAX_AGE = 60 * 30; // matches SIMPLE_JWT ACCESS_TOKEN_LIFETIME
const REFRESH_MAX_AGE = 60 * 60 * 24 * 14;

type Tokens = { access: string; refresh?: string };

export function setAuthCookies(res: NextResponse, tokens: Tokens) {
  const base = { httpOnly: true, secure, sameSite: "lax" as const, path: "/" };
  res.cookies.set(ACCESS_COOKIE, tokens.access, { ...base, maxAge: ACCESS_MAX_AGE });
  if (tokens.refresh) {
    res.cookies.set(REFRESH_COOKIE, tokens.refresh, { ...base, maxAge: REFRESH_MAX_AGE });
    res.cookies.set(SESSION_HINT_COOKIE, "1", { ...base, maxAge: REFRESH_MAX_AGE });
  }
}

export function clearAuthCookies(res: NextResponse) {
  for (const name of [ACCESS_COOKIE, REFRESH_COOKIE, SESSION_HINT_COOKIE]) res.cookies.delete(name);
}

/** Reject cross-site state-changing requests (defence in depth on top of SameSite=Lax). */
export function isSameOrigin(req: NextRequest) {
  if (req.method === "GET" || req.method === "HEAD") return true;
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

export const forbidden = () => NextResponse.json({ detail: "Forbidden" }, { status: 403 });

async function refreshTokens(refresh: string): Promise<Tokens | null> {
  const res = await fetch(apiUrl("auth/refresh/"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
    cache: "no-store",
  });
  if (!res.ok) return null;
  return (await res.json()) as Tokens;
}

/** Forward a request to Django with the user's token, refreshing it once if it expired. */
export async function forwardAuthenticated(req: NextRequest, path: string) {
  const access = req.cookies.get(ACCESS_COOKIE)?.value;
  const refresh = req.cookies.get(REFRESH_COOKIE)?.value;
  const body = ["GET", "HEAD"].includes(req.method) ? undefined : await req.text();
  const target = apiUrl(path.endsWith("/") ? path : `${path}/`) + req.nextUrl.search;

  const call = (token: string) =>
    fetch(target, {
      method: req.method,
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body,
      cache: "no-store",
    });

  let upstream = access ? await call(access) : null;
  let rotated: Tokens | null = null;
  let refreshFailed = false;

  if ((!upstream || upstream.status === 401) && refresh) {
    rotated = await refreshTokens(refresh);
    if (rotated) upstream = await call(rotated.access);
    else refreshFailed = true;
  }

  const res = upstream
    ? new NextResponse(upstream.status === 204 ? null : await upstream.text(), {
        status: upstream.status,
        headers: { "Content-Type": upstream.headers.get("Content-Type") ?? "application/json" },
      })
    : NextResponse.json({ detail: "Authentication required." }, { status: 401 });

  if (rotated) setAuthCookies(res, rotated);
  if (refreshFailed || (!upstream && !refresh)) clearAuthCookies(res);
  res.headers.set("Cache-Control", "no-store");
  return res;
}

/** Call a public Django auth endpoint (login/register) and store returned tokens as cookies. */
export async function authenticate(req: NextRequest, path: "auth/login/" | "auth/register/") {
  if (!isSameOrigin(req)) return forbidden();
  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ detail: "Invalid request body." }, { status: 400 });
  }
  const upstream = await fetch(apiUrl(path), {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
    cache: "no-store",
  });
  const data = await upstream.json().catch(() => ({}));
  if (!upstream.ok) return NextResponse.json(data, { status: upstream.status });
  const res = NextResponse.json({ user: data.user }, { status: upstream.status });
  setAuthCookies(res, { access: data.access, refresh: data.refresh });
  return res;
}
