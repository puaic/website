"use client";
import { T } from "@/components/Language";
import { CheckCircle2 } from "lucide-react";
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
  const success = Boolean(studentResult || result?.active);
  const unsuccessful = Boolean(result && !result.active) || [
    "No active public membership could be verified.",
    "No public membership could be verified.",
  ].includes(message);
  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void lookup(String(new FormData(e.currentTarget).get("value")));
        }}
      >
        <label>
          <T>{self ? "Student ID" : "Membership ID or QR token"}</T>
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
        <button className="btn" disabled={busy}><T>
          Verify membership
        </T></button>
      </form>
      <div role="status" className={success ? "verificationResult verifiedSuccess" : unsuccessful ? "verificationResult verifiedFailure" : result ? "verificationResult panel" : undefined}>
        {success && (
          <div className="verifiedBadge">
            <CheckCircle2 size={30} aria-hidden />
            <strong><T>Congratulations!</T></strong>
          </div>
        )}
        {message && <p><T>{message}</T></p>}
        {studentResult && (
          <div>
            <h3><T>{studentResult.name}</T></h3>
            <p><T>{studentResult.role}</T></p>
          </div>
        )}
        {result && (
          <>
            <h3><T>{result.name}</T></h3>
            <p>
              <T>{[result.student, result.department, result.term, result.role]
                .filter(Boolean)
                .join(" · ")}</T>
            </p>
            <strong><T>{result.active ? "Active" : "Inactive"}</T></strong>
          </>
        )}
      </div>
    </>
  );
}
