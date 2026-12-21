"use client";
import Link from "@/components/FeedbackLink";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import {
  CalendarDays,
  Users,
  IdCard,
  Images,
  Inbox,
  PanelsTopLeft,
  Settings,
  Menu,
  X,
} from "lucide-react";
import type { Role } from "@/lib/registration";

const sections = [
  [
    "Events",
    CalendarDays,
    "events",
    /^(events|content\/event\b|dashboard|login|$)/,
  ],
  ["Committee", Users, "content/committee", /^content\/(committee|people)/],
  [
    "Membership",
    IdCard,
    "inbox/membership",
    /^(inbox\/membership|content\/campaign)/,
  ],
  ["Gallery", Images, "content/gallery", /^content\/gallery/],
  ["Contact Inbox", Inbox, "inbox/contact", /^inbox\/contact/],
  [
    "Website Content",
    PanelsTopLeft,
    "content",
    /^content(?!\/(settings|trash))/,
  ],
  ["Settings", Settings, "settings", /.*/],
] as const;
export function Sidebar({ role }: { role: Role }) {
  const drawer = useRef<HTMLDialogElement>(null);
  const path = usePathname().replace(/^\/admin\/?/, "");
  const active = sections.find((s) => s[3].test(path));
  const nav = (
    <nav aria-label="Administration">
      {sections.map(([label, Icon, url]) => {
        if (role === "reviewer" && url !== "events") return null;
        if (
          role !== "owner" &&
          ["content/committee", "inbox/membership", "inbox/contact"].includes(
            url,
          )
        )
          return null;
        return (
          <Link
            key={url}
            href={"/admin/" + url}
            onClick={() => drawer.current?.close()}
            aria-current={active?.[2] === url ? "page" : undefined}
          >
            <Icon size={19} aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
  return (
    <aside className="deskNav">
      <div className="deskDesktop">{nav}</div>
      <button
        className="drawerToggle"
        aria-haspopup="dialog"
        onClick={() => drawer.current?.showModal()}
      >
        <Menu size={18} /> Menu
      </button>
      <dialog
        ref={drawer}
        aria-label="Admin menu"
        onClick={(e) => {
          if (
            e.target === drawer.current &&
            e.clientX > e.currentTarget.getBoundingClientRect().right
          )
            drawer.current.close();
        }}
      >
        <button onClick={() => drawer.current?.close()}>
          <X size={18} />
          Close menu
        </button>
        {nav}
      </dialog>
    </aside>
  );
}
