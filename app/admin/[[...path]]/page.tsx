import { notFound } from "next/navigation";
import { configured } from "@/lib/server/security";
import { LanguageProvider } from "@/components/Language";
import { adminBangla } from "@/lib/admin-bangla";
import { Workspace } from "@/components/admin/Workspace";
import { connection } from "next/server";
import { environment, verifiedTarget } from "@/lib/server/db";
import type { Query } from "@/components/admin/Publishing";
import "./workspace.css";
import "./cms.css";
export const metadata = {
  title: "Event administration",
  robots: { index: false, follow: false },
};
export default async function AdminPreview({
  params,
  searchParams,
}: {
  searchParams: Promise<Query>;
  params: Promise<{ path?: string[] }>;
}) {
  const requested = (await params).path?.join("/") || "";
  await connection();
  const env = environment();
  const name = {
    production: "PRODUCTION — Live Website",
    preview: "PREVIEW — Test Environment",
    development: "LOCAL — Development",
    unknown: "UNVERIFIED",
  }[env];
  const target = await verifiedTarget().catch(() => null);
  const flag = (
    <div className={"envFlag " + env}>
      {name} ·{" "}
      {target
        ? "Verified database · " + target
        : "⚠ Database isolation unverified · CMS unavailable"}
    </div>
  );
  if (process.env.CMS_ENABLED === "1" || env === "preview") {
    if (!target || !configured())
      return (
        <>
          {flag}
          <main className="wrap inner">
            <h1>Workspace locked</h1>
            <p>
              Database isolation or sign-in configuration could not be verified.
              Changes are disabled.
            </p>
          </main>
        </>
      );
    return (
      <>
        {flag}
        <LanguageProvider custom={adminBangla}><Workspace path={requested} query={await searchParams} /></LanguageProvider>
      </>
    );
  }
  if (configured())
    return (
      <>
        {flag}
        <LanguageProvider custom={adminBangla}><Workspace path={requested} query={await searchParams} /></LanguageProvider>
      </>
    );
  if (process.env.NODE_ENV !== "development") notFound();
  const path = requested || "dashboard";
  if (
    !/^(login|dashboard|events(\/new|\/demo-workshop\/(edit|form|registrations))?|members|projects|news|gallery|settings)$/.test(
      path,
    )
  )
    notFound();
  const { Studio } = await import("@/components/admin/Studio");
  return (
    <>
      {flag}
      <Studio path={path} key={path} />
    </>
  );
}
