"use client";
import { useState, useEffect, useCallback } from "react";
import type { publicMember } from "@/lib/members";
export function Verify({ self }: { self: boolean }) {
  const [result, set] = useState<ReturnType<typeof publicMember>>(null),
    [studentResult, setStudentResult] = useState<{ name: string; role: string } | null>(null),
    [message, notice] = useState(""),
    [busy, wait] = useState(false);
  const lookup = useCallback(
    async (value: string) => {
      wait(true);
      set(null);
      notice("Checking…");
      try {
        const res = await fetch("/api/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ value, self }),
        });
        if (!res.ok) {
          notice(
            res.status === 429
              ? "Too many checks. Try later."
              : "Verification unavailable. Try again later.",
          );
          return;
        }
        const data = await res.json();
        if (self) {
          setStudentResult(data.verified && data.member ? { name: data.member.name, role: data.member.role } : null);
          notice(data.verified ? "Active PUAIC membership verified." : "No active public membership could be verified.");
          return;
        }
        const { member } = data;
        set(member);
        notice(member ? "" : "No public membership could be verified.");
      } catch {
        notice("Verification unavailable. Try again later.");
      } finally {
        wait(false);
      }
    },
    [self],
  );
  useEffect(() => {
    if (!self && /^#[a-f0-9-]{36}$/i.test(location.hash)) {
      const token = location.hash.slice(1);
      const timer = window.setTimeout(() => {
        history.replaceState(history.state, "", location.pathname);
        void lookup(token);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [self, lookup]);
  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void lookup(String(new FormData(e.currentTarget).get("value")));
        }}
      >
        <label>
          {self ? "Student ID" : "Membership ID or QR token"}
          <input
            required
            autoComplete="off"
            maxLength={64}
            name="value"
            disabled={busy}
            onChange={() => {
              set(null);
              setStudentResult(null);
              notice("");
            }}
          />
        </label>
        <button className="btn" disabled={busy}>
          Verify membership
        </button>
      </form>
      <div role="status" className={studentResult ? "verificationResult panel" : undefined}>
        <p>{message}</p>
        {studentResult && (
          <div>
            <h3>{studentResult.name}</h3>
            <p>{studentResult.role}</p>
          </div>
        )}
        {result && (
          <>
            <h3>{result.name}</h3>
            <p>
              {[result.student, result.department, result.term, result.role]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <strong>{result.active ? "Active" : "Inactive"}</strong>
          </>
        )}
      </div>
    </>
  );
}
