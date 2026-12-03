export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** Server-only Django API base URL. */
export function apiUrl(path: string) {
  const base = (process.env.DJANGO_API_URL ?? "http://localhost:8000/api/v1").replace(/\/$/, "");
  return `${base}/${path.replace(/^\//, "")}`;
}

export const absoluteUrl = (path = "/") => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
