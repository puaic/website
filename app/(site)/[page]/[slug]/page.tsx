import { permanentRedirect, notFound } from "next/navigation";
import { Story } from "@/components/Editorial";
import { published, alias } from "@/lib/server/cms";
import { publicPath, type Kind } from "@/lib/cms";
type Props = { params: Promise<{ page: string; slug: string }> };
async function article({ params }: Props) {
  const { page, slug } = await params;
  if (!["news", "gallery", "research", "projects", "pages"].includes(page))
    notFound();
  const site = await published();
  if (site.items.some((i) => i.kind === "settings" && i.data.maintenance))
    notFound();
  const item = site.items.find((i) => i.kind === page && i.data.slug === slug);
  if (item) return item;
  const old = await alias(page as Kind, slug, site);
  if (old) permanentRedirect(publicPath(old.kind, old.data.slug));
  notFound();
}
export async function generateMetadata(props: Props) {
  const { data, kind } = await article(props);
  return {
    title: data.title,
    description: data.summary,
    alternates: { canonical: publicPath(kind, data.slug) },
  };
}
export default async function Page(props: Props) {
  return <Story item={await article(props)} />;
}
