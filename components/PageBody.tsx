import { Alumni } from "./Alumni";
import { T } from "@/components/Language";
import { PublishedGallery } from "./PublishedGallery";
import { MessageForm } from "./MessageForm";
import { RegistrationDeadline } from "./RegistrationDeadline";
import { cmsEnabled } from "@/lib/server/cms";
import type { SiteData } from "@/lib/server/cms";
import { roster } from "@/lib/roster";
import { Blocks, Feed } from "./Editorial";
import { pages } from "@/lib/content";
import {
  AboutPage,
  AboutIntro,
  Contact,
  History,
  Membership,
  ResearchPage,
} from "@/components/Club";
import { Intro, Go, PageHeading } from "@/components/Sections";
import { Directory } from "@/components/Directory";
export function PageBody({
  site,
  page,
  preview = false,
  previewSuccess = false,
  previewDuplicate = false,
}: {
  site: SiteData;
  preview?: boolean;
  previewSuccess?: boolean;
  previewDuplicate?: boolean;
  page: keyof typeof pages;
}) {
  const d = site.items.find(
    (i) => i.kind === "intro" && i.data.slug === page,
  )?.data;
  const [title, copy] = pages[page],
    team = roster(site);
  const content = {
    people: () => <><Go href="/alumni"><T>Meet our alumni</T></Go><Directory directory={team.directory} /></>,
    alumni: () => <Alumni items={site.items} />,
    about: () => <AboutPage site={site} />,
    history: History,
    projects: () => <Feed site={site} kind="projects" />,
    research: () => (
      <>
        <Feed site={site} kind="research" />
        <ResearchPage />
      </>
    ),
    contact: () => (
      <Contact settings={site.items.find((i) => i.kind === "settings")?.data} form={cmsEnabled() && !site.offline ? <MessageForm preview={preview} /> : (preview || process.env.NODE_ENV === "development") ? <MessageForm preview /> : undefined} />
    ),
    gallery: () => <PublishedGallery site={site} />,
    news: () => <Feed site={site} kind="news" />,
    membership: () => (
      <Membership open={site.items.some((i) => i.kind === "campaign")} />
    ),
    credits: () => (
      <>
        <h2><T>Original website</T></h2>
        <p><T>Design and development by Fardin Hasan Mayen.</T></p>
        <Go href="https://commons.wikimedia.org/wiki/File:RMS_Titanic_3.jpg"><T>
          RMS Titanic photograph · Wikimedia Commons
        </T></Go>
      </>
    ),
  };
  const Content = content[page];
  return (
    <div className={"wrap inner page-" + page}>
      <T>{page === "about" ? (
        <><PageHeading title={d?.title || title} trail="About" /><AboutIntro title="Learning AI together"
          copy={d?.summary === "The official student organization for artificial intelligence in the Department of Computer Science & Engineering at Presidency University." || !d?.summary
            ? "We are Presidency University’s AI Club, a student community where you can learn artificial intelligence, meet teammates, build projects and put your ideas into practice."
            : d.summary}
          photo={d?.image ? d : site.items.find(i => i.kind === "gallery" && i.data.image)?.data} /></>
      ) : page==="alumni" ? <PageHeading title="Alumni" trail="Alumni"/> : <Intro
        title={d?.title || title}
        copy={d?.summary || copy}
        kind={page}
        trail={page.charAt(0).toUpperCase() + page.slice(1)}
        label={
          page === "people" && team.term ? "Committee · " + team.term : "PUAIC"
        }
      />}</T>
      {(preview || !site.offline) &&
        page === "membership" &&
        site.items
          .filter((i) => i.kind === "campaign")
          .map((i, index) => (
            <section className="membershipCampaignOpen" key={i.id} id={index === 0 ? "membership-application" : undefined}>
              <RegistrationDeadline title={i.data.title} end={i.data.end}/>
              <div className="membershipApplicationBody">
                <div className="membershipCampaignIntro"><p><T>{i.data.summary}</T></p></div>
                <MessageForm
                  campaign={i.id}
                  receiptSlug={i.data.slug||i.id}
                  questions={i.data.questions}
                  preview={preview}
                  previewSuccess={preview && previewSuccess}
                  previewDuplicate={preview && previewDuplicate}
                />
              </div>
            </section>
          ))}
      {d && <Blocks data={page === "about" ? { ...d, image: undefined } : d} />}
      <Content />
    </div>
  );
}
