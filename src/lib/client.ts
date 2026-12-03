"use client";

export class HttpError extends Error {
  constructor(public status: number, public data: Record<string, unknown>) {
    super(HttpError.message(data) || `Request failed (${status})`);
  }

  static message(data: Record<string, unknown>) {
    if (!data) return "";
    if (typeof data.detail === "string") return data.detail;
    const first = Object.entries(data)[0];
    if (!first) return "";
    const [field, v] = first;
    const msg = Array.isArray(v) ? String(v[0]) : String(v);
    return field === "non_field_errors" ? msg : `${field.replace(/_/g, " ")}: ${msg}`;
  }
}

/** Fetch JSON from this origin (BFF). Paths are relative to /api, e.g. "proxy/cart". */
export async function api<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(`/api/${path.replace(/^\//, "")}`, {
    method: init.method ?? "GET",
    headers: init.body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
    credentials: "same-origin",
  });
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new HttpError(res.status, data);
  return data as T;
}

export const fetcher = <T,>(path: string) => api<T>(path);
