import "server-only";
import { createHmac } from "node:crypto";
import { db, rows, Problem, transaction, verifiedTarget } from "./db";
import { allow } from "./policy";
import type { Role } from "../registration";
export type Actor = { id: string; role: Role; fresh?: boolean };
// Google supplies auth_time only when the app requests the session-age claim.
export const googleSessionAgeClaims = JSON.stringify({
  id_token: { auth_time: { essential: true } },
});
// The owner explicitly requested one hour of verified authentication.
// Bound freshness to the original provider timestamp, never a rolling session.
export const adminSessionWindowMs = 60 * 60 * 1000;
export function recentAuth(stamp: unknown, now = Date.now()): stamp is number {
  return (
    typeof stamp === "number" &&
    Number.isFinite(stamp) &&
    stamp > 0 &&
    stamp <= now &&
    now - stamp < adminSessionWindowMs
  );
}
// No request may revive an expired session. Only a still-valid, signed token
// can receive a new activity timestamp. Provider freshness remains separate.
export function nextAdminActivity(last: unknown, now = Date.now()) {
  return recentAuth(last, now) ? now : null;
}
export function googleAuthenticationStamp(value: unknown) {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0
    ? value * 1000
    : 0;
}
export function adminReturn(path: string) {
  return path &&
    path.length <= 160 &&
    /^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(path)
    ? "/admin/" + path
    : "/admin";
}
export function requireFresh(actor: Actor) {
  if (!actor.fresh)
    throw new Problem(
      "Google has not confirmed a sign-in within the past hour. Sign in to the club Google account again in a private browser window, then return to the portal there. No changes were saved.",
      403,
    );
}
export function siteOrigin() {
  try {
    const u = new URL(process.env.AUTH_URL || "");
    if (
      u.origin !== process.env.AUTH_URL ||
      (process.env.VERCEL &&
        (process.env.VERCEL_ENV === "production"
          ? u.hostname !== "puaic-website.vercel.app"
          : u.hostname !== process.env.VERCEL_BRANCH_URL ||
            u.hostname === "puaic-website.vercel.app")) ||
      (u.protocol !== "https:" &&
        (u.protocol !== "http:" ||
          process.env.VERCEL ||
          !["localhost", "127.0.0.1"].includes(u.hostname)))
    )
      return "";
    return u.origin;
  } catch {
    return "";
  }
}
export function configured() {
  return !!(
    siteOrigin() &&
    process.env.DATABASE_URL &&
    process.env.ADMIN_EMAILS &&
    process.env.AUTH_GOOGLE_ID &&
    process.env.AUTH_GOOGLE_SECRET &&
    (process.env.AUTH_SECRET?.length || 0) >= 32
  );
}
export async function lookup(email: unknown) {
  if (!allow(email) || typeof email !== "string") return null;
  if (process.env.CMS_ENABLED === "1") await verifiedTarget();
  const [actor] = await rows<Actor>(
    db(),
    "SELECT id,role_name AS role FROM admin_users WHERE enabled=1 AND email=?",
    [email.toLowerCase()],
  );
  return actor || null;
}
export function sameOrigin(h: Headers) {
  const origin = siteOrigin();
  if (
    !origin ||
    h.get("origin") !== origin ||
    h.get("host") !== new URL(origin).host
  )
    throw new Problem("Request refused.", 403);
}
export async function bodyOf(req: Request, maxBytes = 65536) {
  sameOrigin(req.headers);
  if (
    req.headers.get("content-type")?.split(";")[0] !== "application/json" ||
    !req.body
  )
    throw new Problem("Expected a form response.", 415);
  const reader = req.body.getReader(),
    parts: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > maxBytes) {
      await reader.cancel();
      throw new Problem("Response too large.", 413);
    }
    parts.push(value);
  }
  try {
    return JSON.parse(Buffer.concat(parts).toString("utf8")) as unknown;
  } catch {
    throw new Problem("Invalid request.");
  }
}
export async function limit(h: Headers, kind: string, max: number) {
  if (process.env.CMS_ENABLED === "1") await verifiedTarget();
  const ip = process.env.VERCEL
    ? h.get("x-vercel-forwarded-for")?.split(",")[0].trim() || "unknown"
    : "local";
  const bucket = createHmac("sha256", process.env.AUTH_SECRET!)
    .update(kind + ":" + ip + ":" + Math.floor(Date.now() / 600000))
    .digest("hex");
  const count = await transaction(async (c) => {
    await c.execute(
      "INSERT INTO rate_limits VALUES (?,1,DATE_ADD(UTC_TIMESTAMP(),INTERVAL 20 MINUTE)) ON DUPLICATE KEY UPDATE hits=hits+1",
      [bucket],
    );
    return (
      await rows<{ hits: number }>(
        c,
        "SELECT hits FROM rate_limits WHERE bucket=? FOR UPDATE",
        [bucket],
      )
    )[0].hits;
  });
  if (count > max)
    throw new Problem("Too many requests. Please try again later.", 429);
  if (count === 1)
    await db().query(
      "DELETE FROM rate_limits WHERE expires_at<UTC_TIMESTAMP() LIMIT 100",
    );
}
