import mysql from "mysql2/promise";
import { readdir, readFile } from "node:fs/promises";
import { createHash, randomUUID } from "node:crypto";
import { options, rows } from "../lib/server/db";
import { z } from "zod";

export async function migrate() {
  const scope = process.env.MIGRATION_SCOPE || "development";
  if (
    !["development", "preview", "production"].includes(scope) ||
    process.env.VERCEL
  )
    throw Error();
  const pool = mysql.createPool(
    options(process.env.MIGRATION_URL || "", scope, true),
  );
  try {
    await pool.query(
      "CREATE TABLE IF NOT EXISTS schema_migrations (filename VARCHAR(160) PRIMARY KEY, digest CHAR(64) NOT NULL, applied_at DATETIME NOT NULL) ENGINE=InnoDB",
    );
    for (const file of (await readdir("migrations"))
      .filter((n) => /^\d+_\w+\.sql$/.test(n))
      .sort()) {
      const sql = (await readFile("migrations/" + file, "utf8")).replaceAll(
        "\r\n",
        "\n",
      );
      const digest = createHash("sha256").update(sql).digest("hex");
      const [prior] = await rows<{ digest: string }>(
        pool,
        "SELECT digest FROM schema_migrations WHERE filename=?",
        [file],
      );
      if (prior) {
        if (prior.digest !== digest) throw Error("Migration changed");
        continue;
      }
      // These migrations use idempotent DDL, one statement at a time. TiDB DDL commits implicitly.
      for (const statement of sql.split(/;\s*(?:\n|$)/).filter((s) => s.trim()))
        await pool.query(statement);
      await pool.execute(
        "INSERT INTO schema_migrations VALUES(?,?,UTC_TIMESTAMP())",
        [file, digest],
      );
      console.log("Applied", file);
    }
    if (process.env.BOOTSTRAP_ADMIN) {
      const email = z
        .email()
        .parse(process.env.BOOTSTRAP_ADMIN.trim().toLowerCase());
      await pool.execute(
        "INSERT INTO admin_users(id,email,role_name,created_at) VALUES(?,?,'owner',UTC_TIMESTAMP(3)) ON DUPLICATE KEY UPDATE email=email",
        [randomUUID(), email],
      );
    }
    console.log("Schema ready", scope);
  } finally {
    await pool.end();
  }
}
