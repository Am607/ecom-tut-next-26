import { timingSafeEqual } from "node:crypto";

import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";

/** Webhook called by Django signals after catalogue/content changes. */
export async function POST(req: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET ?? "";
  const body = (await req.json().catch(() => null)) as { secret?: string; tags?: unknown } | null;
  const given = Buffer.from(String(body?.secret ?? ""));
  const expected = Buffer.from(secret);
  if (!secret || given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return NextResponse.json({ detail: "Invalid secret." }, { status: 401 });
  }
  const tags = Array.isArray(body?.tags) ? body.tags.filter((t): t is string => typeof t === "string").slice(0, 50) : [];
  for (const tag of tags) revalidateTag(tag, "max");
  return NextResponse.json({ revalidated: tags, now: Date.now() });
}
