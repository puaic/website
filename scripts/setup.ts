import { randomBytes } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { parseEnv } from "node:util";
import mysql from "mysql2/promise";
import { options, runtimeSuffix } from "../lib/server/db";
import { migrate } from "./migrate";

const scope = process.env.MIGRATION_SCOPE;
const name = scope === "production" ? "puaic" : "puaic_preview";
const file = ".env.puaic-" + name + ".local";
const branch = "feature/tidb-event-admin";
function requireScope() {
  if (process.env.VERCEL || !(scope === "production" || scope === "preview"))
    throw Error("Select a scope");
}
async function setup() {
  requireScope();
  if (scope === "production" || process.env.CMS_ENABLED === "1")
    throw Error("Use the isolated CMS bootstrap");
  const url = new URL(process.env.MIGRATION_URL!);
  const config = options(url.href, scope, true);
  const prefix = config.user.split(".")[0];
  if (!/^[a-zA-Z0-9_]+$/.test(prefix) || !config.user.includes("."))
    throw Error("Check TiDB prefix");
  const user = prefix + runtimeSuffix(name);
  if (user.length > 32) throw Error("TiDB username exceeds 32 characters");
  const pool = mysql.createPool({ ...config, database: "test" });
  try {
    await pool.query(
      "CREATE DATABASE IF NOT EXISTS " +
        name +
        " CHARACTER SET utf8mb4 COLLATE utf8mb4_bin",
    );
    await migrate();
    // Persist a new application identity locally before creating it. Never replace a password.
    let env: Record<string, string | undefined>;
    try {
      env = parseEnv(await readFile(file, "utf8"));
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
      url.username = user;
      url.password = randomBytes(32).toString("hex") + "Aa9";
      env = {
        DATABASE_URL: url.href,
        AUTH_SECRET: randomBytes(48).toString("hex"),
      };
      await writeFile(
        file,
        Object.entries(env)
          .map(([k, v]) => k + "=" + v)
          .join("\n") + "\n",
        { mode: 0o600, flag: "wx" },
      );
    }
    const app = options(env.DATABASE_URL!, scope);
    if (
      app.host !== config.host ||
      app.user !== user ||
      app.port !== config.port ||
      !/^[a-zA-Z0-9]{60,}$/.test(app.password)
    )
      throw Error("Unexpected local identity");
    const account = mysql.escape(user) + "@'%'";
    // Both the account and generated password contain only restricted characters.
    await pool.query(
      "CREATE USER IF NOT EXISTS " +
        account +
        " IDENTIFIED BY " +
        mysql.escape(app.password),
    );
    // Never grant privileges to an existing account we cannot authenticate.
    const identity = await mysql.createConnection({
      ...app,
      database: undefined,
    });
    await identity.end();
    const rights = {
      admin_users: "SELECT",
      events: "SELECT, INSERT, UPDATE",
      registration_forms: "SELECT, INSERT",
      form_fields: "SELECT, INSERT",
      registrations: "SELECT, INSERT, UPDATE (status)",
      registration_answers: "SELECT, INSERT",
      registration_history: "INSERT",
      admin_audit: "INSERT",
      rate_limits: "SELECT, INSERT, UPDATE, DELETE",
    };
    for (const [table, grant] of Object.entries(rights)) {
      await pool.query(
        "GRANT " + grant + " ON " + name + "." + table + " TO " + account,
      );
    }
    const runtime = mysql.createPool(app);
    try {
      const checkReview =
        "UPDATE registrations SET status='approved' WHERE 1=0";
      try {
        await runtime.execute(checkReview);
      } catch (error) {
        // Starter 8.5.3 accepts column grants but rejects the actual UPDATE.
        if ((error as { errno?: number }).errno !== 8121) throw error;
        await pool.query(
          "GRANT UPDATE ON " + name + ".registrations TO " + account,
        );
        await runtime.execute(checkReview);
      }
      await runtime.query("SELECT slug FROM events LIMIT 1");
      await runtime.query("SELECT id FROM admin_users LIMIT 1");
    } finally {
      await runtime.end();
    }
    console.log(
      "Runtime connection verified. Store the ignored settings in a private vault.",
    );
  } finally {
    await pool.end();
  }
}
async function configure() {
  requireScope();
  const env = parseEnv(await readFile(file, "utf8"));
  options(env.DATABASE_URL!, scope);
  const origin = process.env.AUTH_URL;
  if (
    !origin ||
    origin !==
      (scope === "production"
        ? "https://puaic-website.vercel.app"
        : "https://puaic-website-git-feature-tidb-event-admin-puaic.vercel.app")
  )
    throw Error("Check callback origin");
  const values = {
    AUTH_GOOGLE_ID: process.env.AUTH_GOOGLE_ID,
    AUTH_GOOGLE_SECRET: process.env.AUTH_GOOGLE_SECRET,
    AUTH_SECRET: env.AUTH_SECRET,
    AUTH_URL: origin,
    ADMIN_EMAILS: process.env.BOOTSTRAP_ADMIN,
    DATABASE_URL: env.DATABASE_URL,
  };
  if (!Object.values(values).every(Boolean))
    throw Error("Missing configuration");
  const cli = process.env.VERCEL_EXECUTABLE || "vercel";
  const run = (args: string[], input?: string) => {
    const result = spawnSync(
      cli,
      [...args, "--scope", "puaic", "--non-interactive"],
      {
        input,
        encoding: "utf8",
        windowsHide: true,
        env: {
          NODE_ENV: "production",
          PATH: process.env.PATH,
          HOME: process.env.HOME,
          USERPROFILE: process.env.USERPROFILE,
          APPDATA: process.env.APPDATA,
          LOCALAPPDATA: process.env.LOCALAPPDATA,
          SystemRoot: process.env.SystemRoot,
        },
      },
    );
    if (result.status !== 0)
      throw Error("Check Vercel project access and existing variables");
  };
  run(["project", "inspect", "puaic-website"]);
  for (const [key, value] of Object.entries(values)) {
    run(
      [
        "env",
        "add",
        key,
        "--project",
        "puaic-website",
        "--environment",
        scope!,
        ...(scope === "preview" ? ["--git-branch", branch] : []),
        "--sensitive",
      ],
      value,
    );
    console.log("Added", key, "to", scope);
  }
}
const job = process.argv.includes("--setup")
  ? setup
  : process.argv.includes("--vercel")
    ? configure
    : migrate;
job().catch((e) => {
  const code = String(e?.code || "");
  console.error(
    "Setup failed.",
    /^(ER_[A-Z_]+|ECONNREFUSED|ETIMEDOUT|ENOENT)$/.test(code)
      ? code
      : "Check scope, access and required settings.",
  );
  process.exitCode = 1;
});
