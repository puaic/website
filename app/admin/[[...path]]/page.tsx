import { notFound } from "next/navigation";
export const metadata = {
  title: "Local admin design preview",
  robots: { index: false, follow: false },
};
export default async function AdminPreview({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  if (process.env.NODE_ENV !== "development") notFound();
  const path = (await params).path?.join("/") || "dashboard";
  if (
    !/^(login|dashboard|events(\/new|\/demo-workshop\/(edit|form|registrations))?|members|projects|news|gallery|settings)$/.test(
      path,
    )
  )
    notFound();
  const { Studio } = await import("@/components/admin/Studio");
  return <Studio path={path} key={path} />;
}
