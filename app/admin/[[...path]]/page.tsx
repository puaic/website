import { notFound } from "next/navigation";
import { configured } from "@/lib/server/security";
import { Workspace } from "@/components/admin/Workspace";
import "./workspace.css";
export const metadata = {
  title: "Event administration",
  robots: { index: false, follow: false },
};
export default async function AdminPreview({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  const requested = (await params).path?.join("/") || "";
  if (configured()) return <Workspace path={requested} />;
  if (process.env.NODE_ENV !== "development") notFound();
  const path = requested || "dashboard";
  if (
    !/^(login|dashboard|events(\/new|\/demo-workshop\/(edit|form|registrations))?|members|projects|news|gallery|settings)$/.test(
      path,
    )
  )
    notFound();
  const { Studio } = await import("@/components/admin/Studio");
  return <Studio path={path} key={path} />;
}
