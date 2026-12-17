import { handlers } from "@/lib/server/auth";
import {
  configured,
  limit,
  siteOrigin,
  sameOrigin,
} from "@/lib/server/security";
import { fail } from "@/lib/server/db";
import type { NextRequest } from "next/server";
async function handle(req: NextRequest) {
  if (!configured() || req.headers.get("host") !== new URL(siteOrigin()).host)
    return new Response(null, { status: 404 });
  try {
    if (req.method === "POST") sameOrigin(req.headers);
    if (req.method === "POST" || req.nextUrl.pathname.includes("/callback/"))
      await limit(req.headers, "auth", 30);
    return await (req.method === "POST"
      ? handlers.POST(req)
      : handlers.GET(req));
  } catch (e) {
    return fail(e);
  }
}
export { handle as GET, handle as POST };
