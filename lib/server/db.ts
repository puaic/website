import "server-only";
import mysql, {
  type Pool,
  type PoolConnection,
  type RowDataPacket,
} from "mysql2/promise";
import { readFileSync } from "node:fs";

// Starter includes its instance prefix in the 32-character username limit.
export function runtimeSuffix(schema: string) {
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
        ? "puaic_preview"
        : local
          ? "puaic_test"
          : "puaic_dev";
  const user = decodeURIComponent(u.username);
  if (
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
export type SQL = Pool | PoolConnection;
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
