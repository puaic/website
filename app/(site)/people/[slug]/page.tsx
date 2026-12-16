import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Code2,
  Brain,
  Boxes,
} from "lucide-react";
import {
  profiles,
  profilePath,
  directory,
  anchor,
  type Profile,
} from "@/lib/people";
import { origin, projects } from "@/lib/content";
import { socialPortrait } from "@/lib/cloudinary";
import { Academic, ProfileCard } from "@/components/Directory";
import { ProfileActions } from "@/components/ProfileActions";
import { Monogram } from "@/components/Monogram";
import { Pattern, interestArt } from "@/components/Pattern";
import { Projects } from "@/components/Sections";
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return profiles.map(({ slug }) => ({ slug }));
}
async function get({ params }: Props) {
  const { slug } = await params;
  return profiles.find((p) => p.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const p = await get(props),
    url = origin + profilePath(p);
  const title = [p.fullName, p.clubRole, "Presidency University AI Club"].join(
    " | ",
  );
  const description = [
    p.fullName,
    p.clubRole + " · " + p.committeeTerm,
    p.academicDesignation,
    p.department,
    p.institution || "Presidency University AI Club",
  ]
    .filter(Boolean)
    .join(" — ");
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "profile",
      title,
      description,
      url,
      images: [
        {
          url: socialPortrait(p.portrait),
          alt: p.portrait ? p.fullName : "PUAIC",
        },
      ],
    },
  };
}
function Background({ p }: { p: Profile }) {
  const rows: [string, string[] | undefined][] = [
    ["Academic background", p.education],
    ["Research interests", p.researchInterests],
    ["Areas of expertise", p.expertise],
    ["Teaching interests", p.teachingInterests],
    ["Research activities", p.researchActivities],
    ["Professional experience", p.professionalExperience],
    ["Certifications", p.certifications],
    ["Awards and achievements", p.achievements],
    ["Volunteering", p.volunteering],
    ["Leadership experience", p.leadership],
  ];
  const work = projects.filter((project) =>
    project.team?.some((t) => t.personId === p.id),
  );
  const skills = Object.entries(p.technicalSkills || {}).filter(
    ([, s]) => s.length,
  );
  const history = directory.filter((a) => a.id === p.id && a !== p);
  return (
    <div className="profileBody">
      {p.biography && (
        <section>
          <h2>Biography</h2>
          <p>{p.biography}</p>
        </section>
      )}
      {skills.length > 0 && (
        <section>
          <h2>Technical skills</h2>
          {skills.map(([label, list]) => (
            <div className="skill" key={label}>
              {/language/i.test(label) ? (
                <Code2 />
              ) : /research|learning/i.test(label) ? (
                <Brain />
              ) : (
                <Boxes />
              )}
              <strong>{label}</strong>
              <div className="tags">
                {list.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}
      {rows
        .filter(([, list]) => list?.length)
        .map(([title, list]) => (
          <section key={title}>
            <h2>{title}</h2>
            <ul>
              {list?.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      {!!p.publications?.length && (
        <section>
          <h2>Selected publications</h2>
          {p.publications.map((v) => (
            <p key={v.title}>
              {v.url ? <a href={v.url}>{v.title} ↗</a> : v.title}
            </p>
          ))}
        </section>
      )}
      {work.length > 0 && (
        <section>
          <h2>Featured projects</h2>
          <Projects items={work} />
        </section>
      )}
      {!!p.contributions?.length && (
        <section>
          <h2>Club contributions</h2>
          <ol className="timeline">
            {p.contributions.map((c) => (
              <li key={c.title + c.date}>
                <small>{c.date}</small>
                <h3>{c.title}</h3>
                <p>{c.description}</p>
              </li>
            ))}
          </ol>
        </section>
      )}
      {!!history.length && (
        <section>
          <h2>Other appointments</h2>
          {history.map((h) => (
            <p key={h.committeeTerm + h.clubRole}>
              {h.clubRole} · {h.committeeTerm}
            </p>
          ))}
        </section>
      )}
    </div>
  );
}
export default async function ProfilePage(props: Props) {
  const p = await get(props),
    i = profiles.indexOf(p),
    prev = profiles.at(i - 1)!,
    next = profiles[(i + 1) % profiles.length];
  const related = profiles.filter(
    (r) =>
      r.id !== p.id &&
      r.category === p.category &&
      r.committeeTerm === p.committeeTerm,
  );
  const section =
    "/people#" +
    (p.isCurrent ? "" : p.committeeTerm + "-") +
    anchor(p.category);
  return (
    <div className="wrap profilePage">
      <nav className="crumb" aria-label="Breadcrumb">
        <Link href="/people">
          <ArrowLeft size={17} />
          Back to People
        </Link>
        <span>/</span>
        <Link href={section}>{p.category}</Link>
      </nav>
      <article className={"identity " + p.profileType}>
        <Pattern kind={interestArt(p.researchInterests)} />
        <div className="frame">
          <Monogram person={p} large />
        </div>
        <div className="identityText">
          <div className="eyebrow">
            {p.category} · {p.committeeTerm}
          </div>
          <h1>{p.fullName}</h1>
          <div className="appointment">{p.clubRole}</div>
          <Academic p={p} />
          {p.publicEmail || p.socialLinks?.length ? (
            <div className="actions">
              {p.publicEmail && (
                <a href={"mailto:" + p.publicEmail}>{p.publicEmail}</a>
              )}
              {p.socialLinks
                ?.filter((s) => s.url && s.label)
                .map((s) => (
                  <a className="textLink" key={s.url} href={s.url}>
                    {s.label}
                    <ArrowUpRight size={16} />
                  </a>
                ))}
            </div>
          ) : null}
          <ProfileActions name={p.fullName} url={origin + profilePath(p)} />
        </div>
      </article>
      <nav className="siblings" aria-label="Profile navigation">
        {[prev, next].map((r, j) => (
          <Link key={j} href={profilePath(r)}>
            <Monogram person={r} thumbnail />
            <div className="siblingText">
              <small>{j ? "Next member" : "Previous member"}</small>
              <span>
                {!j && <ArrowLeft size={17} />}
                {r.fullName}
                {!!j && <ArrowRight size={17} />}
              </span>
            </div>
          </Link>
        ))}
      </nav>
      <Background p={p} />
      {!!related.length && (
        <section className="related">
          <div className="between">
            <h2>More from {p.category}</h2>
            <Link className="textLink" href={section}>
              Return to section <ArrowUpRight />
            </Link>
          </div>
          <div className="previewPeople">
            {related.map((r) => (
              <ProfileCard person={r} key={r.id} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
