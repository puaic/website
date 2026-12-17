import { liveFeed } from "@/lib/server/spotlight";
import { cmsEnabled } from "@/lib/server/cms";
export const dynamic = "force-dynamic";
export async function GET() {
  const headers = {
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  };
  if (!cmsEnabled()) return new Response(null, { status: 404, headers });
  try {
    return Response.json(await liveFeed(), { headers });
  } catch {
    return Response.json({ offline: true }, { status: 503, headers });
  }
}
