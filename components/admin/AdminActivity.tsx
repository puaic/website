"use client";
import { T } from "@/components/Language";

import { useEffect, useState } from "react";

// Renew the Auth.js cookie on real interaction only, with a narrow throttle.
// The server refuses renewal if the signed inactivity timestamp has expired.
export function AdminActivity() {
  const [expired, setExpired] = useState(false);
  useEffect(() => {
    let last = 0;
    let pending = false;
    const controller = new AbortController();
    async function renew(event?: Event) {
      if (event && !event.isTrusted) return;
      if (document.visibilityState !== "visible" || pending || Date.now() - last < 30_000) return;
      pending = true;
      last = Date.now();
      try {
        const response = await fetch("/api/auth/session", {
          cache: "no-store",
          credentials: "same-origin",
          signal: controller.signal,
        });
        if (response.ok) {
          const session = await response.json();
          if (!session?.user?.email || session.studentOnly === true) setExpired(true);
        }
      } catch {
        // A network error is not evidence that authentication expired.
      } finally {
        pending = false;
      }
    }
    void renew();
    const actions = ["pointerdown", "keydown", "input"] as const;
    for (const action of actions) document.addEventListener(action, renew, { passive: true });
    return () => {
      controller.abort();
      for (const action of actions) document.removeEventListener(action, renew);
    };
  }, []);
  if (!expired) return null;
  return <p className="deskReview" role="alert"><T>{"Your admin session expired. Sign in again before saving."}</T></p>;
}
