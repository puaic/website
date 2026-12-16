import { notFound } from "next/navigation";
import { pages } from "@/lib/content";
import {
  AboutPage,
  Contact,
  History,
  Membership,
  ResearchPage,
} from "@/components/Club";
import { Intro, Gallery, News, Projects, Go } from "@/components/Sections";
import { Directory } from "@/components/Directory";
type Props = { params: Promise<{ page: string }> };
export function generateStaticParams() {
  return Object.keys(pages).map((page) => ({ page }));
}
export const dynamicParams = false;
async function data({ params }: Props) {
  const { page } = await params;
  if (!Object.hasOwn(pages, page)) notFound();
  const [title, copy] = pages[page as keyof typeof pages];
  return { page, title, copy };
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
      images: ["/brand/wordmark.png"],
    },
  };
}
const content = {
  people: Directory,
  about: AboutPage,
  history: History,
  projects: Projects,
  research: ResearchPage,
  contact: Contact,
  gallery: Gallery,
  news: News,
  membership: Membership,
  credits: () => (
    <>
      <h2>Original website</h2>
      <p>Design and development by Fardin Hasan Mayen.</p>
      <Go href="https://commons.wikimedia.org/wiki/File:RMS_Titanic_3.jpg">
        RMS Titanic photograph · Wikimedia Commons
      </Go>
    </>
  ),
};
export default async function Page(props: Props) {
  const { page, title, copy } = await data(props),
    Content = content[page as keyof typeof pages];
  return (
    <div className={"wrap inner page-" + page}>
      <Intro
        title={title}
        copy={copy}
        kind={page}
        label={page === "people" ? "Committee · 2026–2027" : "PUAIC"}
      />
      <Content />
    </div>
  );
}
