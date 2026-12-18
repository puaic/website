"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
export function DeskForm({
  action,
  children,
}: {
  action: "access" | "moderate" | "attendance";
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [busy, set] = useState(false),
    [msg, notice] = useState("");
  return (
    <form
      className="opBox"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        const f = new FormData(e.currentTarget);
        if (
          action === "access" &&
          !confirm(
            "Confirm administrator permissions for " +
              f.get("email") +
              "? Existing sessions will be revoked.",
          )
        )
          return;
        set(true);
        notice("");
        try {
          const r = await fetch("/api/desk", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...Object.fromEntries(f),
              action,
              revision: Number(f.get("revision")),
              enabled: f.has("enabled"),
            }),
          });
          const result = await r.json();
          if (r.ok) {
            notice("Saved");
            router.refresh();
          } else notice(result.error || "Action failed.");
        } catch {
          notice("Unable to verify the change.");
        } finally {
          set(false);
        }
      }}
    >
      {children}
      <button disabled={busy}>
        {busy ? "Saving" : "Save"}{" "}
        {action === "attendance"
          ? "check-in"
          : action === "access"
            ? "access"
            : "review"}
      </button>
      <p role="status">{msg}</p>
    </form>
  );
}
