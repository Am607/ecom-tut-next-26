import type { NextRequest } from "next/server";

import { authenticate } from "@/lib/bff";

export async function POST(req: NextRequest) {
  return authenticate(req, "auth/register/");
}
