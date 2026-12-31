import "server-only";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { Problem, rows, verifiedTarget, transaction } from "./db";
import { requireFresh, type Actor } from "./security";
import { allow } from "./policy";
import { audit } from "./store";
import { convert } from "./members";
export async function access(actor: Actor, input: unknown) {
  if (actor.role !== "owner") throw new Problem("Access denied.", 403);
  requireFresh(actor);
  await verifiedTarget();
  const { email, role, enabled } = z
    .object({
      email: z.email().max(254).toLowerCase(),
      role: z.enum(["owner", "editor", "reviewer"]),
      enabled: z.boolean(),
    })
    .parse(input);
  if (!allow(email))
    throw new Problem(
      "This Google address must first be authorized by the site operator.",
    );
  return transaction(async (c) => {
    await c.query(
      "SELECT singleton FROM cms_state WHERE singleton=1 FOR UPDATE",
    );
    const owners = await rows<{ id: string }>(
      c,
      "SELECT id FROM admin_users WHERE role_name='owner' AND enabled=1 FOR UPDATE",
    );
    if (!owners.some((o) => o.id === actor.id))
      throw new Problem("Access denied.", 403);
    const [old] = await rows<{
      id: string;
      role_name: string;
      enabled: number;
    }>(
      c,
      "SELECT id,role_name,enabled FROM admin_users WHERE email=? FOR UPDATE",
      [email],
    );
    if (
      old?.id === actor.id ||
      ((!enabled || role !== "owner") &&
        (email ===
          process.env.ADMIN_EMAILS?.split(",")[0].trim().toLowerCase() ||
          (old?.role_name === "owner" && old.enabled && owners.length <= 1)))
    )
      throw new Problem(
        "Cannot change your own access or disable the protected owner.",
      );
    const id = old?.id || randomUUID();
    if (old)
      await c.execute(
        "UPDATE admin_users SET role_name=?,enabled=? WHERE id=?",
        [role, enabled, id],
      );
    else
      await c.execute(
        "INSERT INTO admin_users VALUES(?,?,?,?,UTC_TIMESTAMP(3))",
        [id, email, role, enabled],
      );
    await c.execute(
      "INSERT INTO cms_sessions VALUES(?,?) ON DUPLICATE KEY UPDATE issued_after=VALUES(issued_after)",
      [id, Date.now()],
    );
    await audit(c, actor, "access." + (enabled ? role : "disabled"), id);
  });
}
export async function moderate(actor: Actor, input: unknown) {
  if (actor.role !== "owner") throw new Problem("Access denied.", 403);
  await verifiedTarget();
  const a = z
    .object({
      id: z.uuid(),
      revision: z.number().int().positive(),
      status: z.enum([
        "new",
        "read",
        "approved",
        "rejected",
        "waitlisted",
        "archived",
      ]),
      notes: z.string().max(2000),
    })
    .parse(input);
  await transaction(async (c) => {
    const [old] = await rows<{ kind: string; revision: number }>(
      c,
      "SELECT kind,revision FROM cms_inbox WHERE id=? FOR UPDATE",
      [a.id],
    );
    if (!old || a.revision !== old.revision)
      throw new Problem("Reload this entry before editing.", 409);
    if (
      old.kind === "contact" &&
      !["new", "read", "archived"].includes(a.status)
    )
      throw new Problem("Invalid message status.");
    await c.execute(
      "UPDATE cms_inbox SET status=?,notes=?,member_code=COALESCE(member_code,?),revision=revision+1 WHERE id=?",
      [
        a.status,
        a.notes,
        a.status === "approved" ? await convert(c,a.id) : null,
        a.id,
      ],
    );
    await audit(c, actor, old.kind + "." + a.status, a.id);
  });
}
