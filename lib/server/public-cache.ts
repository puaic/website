import "server-only";
import { createHash } from "node:crypto";
import { revalidateTag, unstable_cache } from "next/cache";
import { environment, options } from "./db";

type Group = "content" | "events";

// Vercel's data cache can survive deployments. Separate schemas, accounts,
// branches and environments without putting credentials in cache keys.
function scope(group: Group) {
  const env = environment();
  if (env === "unknown") throw Error("Unknown environment");
  const { host, port, database, user } = options(
    process.env.DATABASE_URL || "",
    env,
  );
  const id = createHash("sha256")
    .update(
      JSON.stringify([
        env,
        host,
        port,
        database,
        user,
        process.env.VERCEL_GIT_COMMIT_REF,
      ]),
    )
    .digest("hex");
  return "puaic-v1-" + group + "-" + id;
}

export function cachedPublic<T>(group: Group, read: () => Promise<T>) {
  const tag = scope(group);
  return unstable_cache(read, [tag], {
    tags: [tag],
    revalidate: group === "events" ? 30 : 300,
  })();
}

// Called only after commit. A cache service failure must not make a successful
// registration appear to have failed.
export function invalidatePublic(group: Group) {
  if (process.env.CMS_ENABLED !== "1") return;
  try {
    revalidateTag(scope(group), { expire: 0 });
  } catch {
    console.error("Public cache invalidation failed", group);
  }
}
