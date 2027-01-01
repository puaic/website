import { siteShareImage } from "@/lib/share-preview";
import { publicSite } from "@/lib/server/cms";
import { PageBody } from "@/components/PageBody";
import { pages } from "@/lib/content";
import { isRetiredPage } from "@/lib/cms";
import { notFound } from "next/navigation";
type Props = { params: Promise<{ page: string }> };
async function data({ params }: Props) {
  const { page } = await params;
  if (page === "news" || isRetiredPage(page) || !Object.hasOwn(pages, page)) notFound();
  const site = await publicSite(),
    d = site.items.find(
      (i) => i.kind === "intro" && i.data.slug === page,
    )?.data;
  const [title, copy] = pages[page as keyof typeof pages];
  return {
    site,
    page: page as keyof typeof pages,
    title: d?.title || title,
    copy: d?.summary || copy,
  };
}
export async function generateMetadata(props: Props) {
  const { page, title, copy } = await data(props);
  return {
    title,
    description: copy,
    alternates: { canonical: "/" + page },
    openGraph: {
      title: title + " | PUAIC",
      description: copy,
      url: "/" + page,
      images: [siteShareImage],
    },
  };
}

export default async function Page(props: Props) {
  const { page, site } = await data(props);
  return <PageBody site={site} page={page} />;
}
