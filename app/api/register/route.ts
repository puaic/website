import { invalidatePublic } from "@/lib/server/public-cache";
import { configured, bodyOf, limit } from "@/lib/server/security";
import { fail } from "@/lib/server/db";
import { reserve } from "@/lib/server/store";
export async function POST(req: Request) {
  if (!configured()) return new Response(null, { status: 404 });
  try {
    const input = await bodyOf(req);
    await limit(req.headers, "registration", 30);
    const reference = await reserve(input);
    invalidatePublic("events");
    return Response.json(
      { reference },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    return fail(e);
  }
}
