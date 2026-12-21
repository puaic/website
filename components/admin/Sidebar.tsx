"use client";
import Link from "@/components/FeedbackLink";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { Role } from "@/lib/registration";
export function Sidebar({ role }: { role: Role }) {
  const [open, toggle] = useState(true),
    path = usePathname();
  function nav(url: string, label: string) {
    return (
      <Link
        key={url}
        href={"/admin/" + url}
        aria-current={path === "/admin/" + url ? "page" : undefined}
      >
        {label}
      </Link>
    );
  }
  return (
    <aside className="deskNav">
      <button aria-expanded={open} onClick={() => toggle(!open)}>
        ☰ {open ? "Close menu" : "Menu"}
      </button>
      {open && (
        <nav aria-label="Administration">
          {nav("events", "Events")}
          {role !== "reviewer" && <>
            {role === "owner" && nav("content/committee", "Committee")}
            {nav("content", "Website Content")}
            <small>{nav("settings", "Settings & help")}</small>
          </>}
        </nav>
      )}
    </aside>
  );
}
