"use client";

import Link, { useLinkStatus } from "next/link";
import { type ComponentProps, useEffect } from "react";
import { createPortal, useFormStatus } from "react-dom";

// Render outside the fixed header, collapsed mobile menu and transformed cards.
function NavigationProgress() {
  const { pending } = useLinkStatus();
  return pending
    ? createPortal(
        <div
          className="routeProgress"
          role="progressbar"
          aria-label="Loading page"
        />,
        document.body,
      )
    : null;
}

export default function FeedbackLink({
  children,
  ...props
}: ComponentProps<typeof Link>) {
  return (
    <Link {...props}>
      {children}
      <NavigationProgress />
    </Link>
  );
}

export function ActionButton({ children, ...props }: ComponentProps<"button">) {
  const { pending } = useFormStatus();
  return (
    <button {...props} disabled={pending || props.disabled} aria-busy={pending}>
      {children}
    </button>
  );
}

export function PressFeedback() {
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const presses = new WeakMap<HTMLElement, Animation>();
    function press(event: MouseEvent) {
      if (reduced.matches || !(event.target instanceof Element)) return;
      const control = event.target.closest<HTMLElement>(
        "button:enabled, a[href], summary",
      );
      if (!control || control.getAttribute("aria-disabled") === "true") return;
      // Independent translate leaves hover transforms and document scroll untouched.
      presses.get(control)?.cancel();
      presses.set(
        control,
        control.animate(
          [
            { translate: "0 0" },
            { translate: "0 2px", offset: 0.32 },
            { translate: "0 0" },
          ],
          { duration: 160, easing: "ease-out" },
        ),
      );
    }
    document.addEventListener("click", press, true);
    return () => document.removeEventListener("click", press, true);
  }, []);
  return null;
}
