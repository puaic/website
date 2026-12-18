"use client";
import Link from "@/components/FeedbackLink";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { modules, type Kind } from "@/lib/cms";
import type { Role } from "@/lib/registration";
const groups = [
  ["Website", "home", "intro", "pages", "settings"],
  ["Community", "people", "committee", "campaign"],
  ["Activities", "event", "projects", "research", "news", "gallery"],
];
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
          {nav("events", "Event desk")}
          {role !== "reviewer" && (
            <>
              {nav("content", "All content")}
              {groups.map(([label, ...keys]) => (
                <div key={label}>
                  <small>{label}</small>
                  {keys
                    .filter(
                      (k) =>
                        role === "owner" ||
                        !["settings", "committee", "campaign"].includes(k),
                    )
                    .map((k) => nav("content/" + k, modules[k as Kind]))}
                </div>
              ))}
              {nav("media", "Media library")}
              {nav("content/trash", "Recycle bin")}
            </>
          )}
          {role === "owner" && (
            <>
              <small>Administration</small>
              {nav("inbox/contact", "Contact inbox")}
              {nav("inbox/membership", "Membership")}
              {nav("access", "Administrators")}
              {nav("audit", "Activity log")}
            </>
          )}
          {nav("help", "Help · সহায়তা")}
        </nav>
      )}
    </aside>
  );
}
