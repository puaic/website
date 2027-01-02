"use client";
import Link from "@/components/FeedbackLink";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { T, useLanguage } from "@/components/Language";
import {
  House,
  PanelsTopLeft,
  Settings,
  Menu,
  X,
} from "lucide-react";
import type { Role } from "@/lib/registration";

const sections = [
  ["Dashboard", House, "dashboard", /^(dashboard|simple-preview|login|$)$/],
  ["Website Content", PanelsTopLeft, "content", /^content(?:\/pages|\/intro|$)/],
  ["Settings", Settings, "settings", /^(settings|help|media|access|audit|content\/(settings|trash))/],
] as const;
const pages = [
  ["Home", "content/home/home", /^content\/home/, false],
  ["About", "content/intro/intro-about", /^content\/intro\/intro-about/, false],
  ["People", "content/committee", /^content\/(committee|people)/, true],
  ["Alumni", "content/alumni", /^content\/alumni/, false],
  ["Events", "events", /^(events|content\/event\b)/, false],
  ["Projects", "content/projects", /^content\/projects/, false],
  ["Gallery", "content/gallery", /^content\/gallery/, false],
  ["Membership", "inbox/membership", /^(inbox\/membership|content\/campaign)/, true],
  ["Contact", "inbox/contact", /^inbox\/contact/, true],
] as const;
export function AdminPageNav({role,membershipPending}:{role:Role;membershipPending?:number}) {
  const path=usePathname().replace(/^\/admin\/?/, "");
  return <nav className="adminPageNav" aria-label="Website sections">{pages.filter(([label,,,owner])=>role==="reviewer"?label==="Events":!owner||role==="owner").map(([label,url,match])=><Link key={url} href={"/admin/"+url} aria-current={match.test(path)?"page":undefined}><T>{label}</T>{label==="Membership"&&membershipPending!==undefined&&<span className="requestNavBadge" aria-label={membershipPending+" pending membership requests"}>{membershipPending}</span>}</Link>)}</nav>;
}
export function Sidebar({ role }: { role: Role }) {
  const drawer = useRef<HTMLDialogElement>(null);
  const {t} = useLanguage();
  const path = usePathname().replace(/^\/admin\/?/, "");
  const active = sections.find((s) => s[3].test(path));
  const nav = (
    <nav aria-label={t("Administration")}>
      {sections.map(([label, Icon, url]) => {
        if (role === "reviewer" && url !== "dashboard") return null;
        return (
          <Link
            key={url}
            href={"/admin/" + url}
            onClick={() => drawer.current?.close()}
            aria-current={active?.[2] === url ? "page" : undefined}
          >
            <Icon size={19} aria-hidden />
            <T>{label}</T>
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
        <Menu size={18} /> <T>{"Menu"}</T></button>
      <dialog
        ref={drawer}
        aria-label={t("Admin menu")}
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
          <T>{"Close menu"}</T></button>
        {nav}
      </dialog>
    </aside>
  );
}
