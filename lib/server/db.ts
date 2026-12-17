import "server-only";
import mysql, {
  type Pool,
  type PoolConnection,
  type RowDataPacket,
} from "mysql2/promise";
import { readFileSync } from "node:fs";
import { cache } from "react";

// Starter includes its instance prefix in the 32-character username limit.
export function runtimeSuffix(schema: string) {
  if (schema === "puaic_cms_preview") return ".cms_preview";
  return schema === "puaic_preview" ? ".puaic_prev_app" : "." + schema + "_app";
}

export function options(
  raw: string,
  scope = process.env.VERCEL_ENV || "development",
  migration = false,
) {
  const u = new URL(raw);
  const name = u.pathname.slice(1);
  const local =
    scope === "development" &&
    !process.env.VERCEL &&
    ["localhost", "127.0.0.1"].includes(u.hostname);
  const expected =
    scope === "production"
      ? "puaic"
      : scope === "preview"
        ? process.env.CMS_ENABLED === "1"
          ? "puaic_cms_preview"
          : "puaic_preview"
        : local
          ? "puaic_test"
          : "puaic_dev";
  const user = decodeURIComponent(u.username);
  if (
    !["development", "preview", "production"].includes(scope) ||
    (process.env.VERCEL &&
      (!process.env.VERCEL_ENV ||
        scope !== process.env.VERCEL_ENV ||
        scope === "development")) ||
    (process.env.VERCEL && migration) ||
    (process.env.CMS_ENABLED === "1" &&
      !migration &&
      !process.env.VERCEL &&
      !local &&
      process.env.CMS_BOOTSTRAP !== "preview") ||
    (process.env.CMS_ENABLED === "1" &&
      !migration &&
      local &&
      user !== "local_app") ||
    u.protocol !== "mysql:" ||
    u.search ||
    u.hash ||
    !user ||
    !u.password ||
    name !== expected ||
    (!local && !u.hostname.endsWith(".tidbcloud.com")) ||
    (!migration && !local && !user.endsWith(runtimeSuffix(expected)))
  )
    throw new Error("Check database scope and identity");
  return {
    host: u.hostname,
    port: Number(u.port || 4000),
    user,
    password: decodeURIComponent(u.password),
    database: name,
    ssl: {
      rejectUnauthorized: true,
      verifyIdentity: true,
      ...(local && process.env.DB_CA_FILE
        ? { ca: readFileSync(process.env.DB_CA_FILE) }
        : {}),
    },
    timezone: "Z",
    charset: "utf8mb4",
    connectionLimit: 5,
    queueLimit: 40,
    connectTimeout: 8000,
    enableKeepAlive: true,
    multipleStatements: false,
  };
}
let pool: Pool | undefined;
export function db() {
  return (pool ??= mysql.createPool(options(process.env.DATABASE_URL || "")));
}
export function environment() {
  if (!process.env.VERCEL) return "development";
  return process.env.VERCEL_ENV === "production"
    ? "production"
    : process.env.VERCEL_ENV === "preview"
      ? "preview"
      : "unknown";
}
export const verifiedTarget = cache(async () => {
  const scope = environment();
  if (process.env.CMS_ENABLED !== "1" || scope === "unknown")
    throw new Problem("Database isolation is not verified.", 503);
  const config = options(process.env.DATABASE_URL || "", scope);
  const [row] = await rows<{ schema_name: string; identity_ok: number }>(
    db(),
    "SELECT DATABASE() AS schema_name, (scope_name=? AND database_name=DATABASE() AND runtime_name=SUBSTRING_INDEX(CURRENT_USER(),'@',1) AND runtime_name=?) AS identity_ok FROM cms_environment WHERE singleton=1",
    [scope, config.user],
  );
  if (!row?.identity_ok || row.schema_name !== config.database)
    throw new Problem("Database isolation is not verified.", 503);
  return row.schema_name;
});
export type SQL = Pool | mysql.Connection;
export async function rows<T>(
  c: SQL,
  sql: string,
  args: (string | number | null | Date)[] = [],
): Promise<T[]> {
  const [r] = await c.execute<RowDataPacket[]>(sql, args);
  return r as T[];
}
export async function transaction<T>(work: (c: PoolConnection) => Promise<T>) {
  const c = await db().getConnection();
  try {
    await c.query("BEGIN /*T! PESSIMISTIC */");
    const result = await work(c);
    await c.commit();
    return result;
  } catch (error) {
    try {
      await c.rollback();
    } catch {
      c.destroy();
    }
    throw error;
  } finally {
    c.release();
  }
}
export class Problem extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}
export function fail(error: unknown) {
  const known = error instanceof Problem;
  return Response.json(
    {
      error: known
        ? error.message
        : "Service unavailable. Please try again later.",
    },
    {
      status: known ? error.status : 503,
      headers: { "Cache-Control": "private, no-store" },
    },
  );
}
