import { T } from "@/components/Language";
import Link from "@/components/FeedbackLink";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Code2,
  Brain,
  Boxes,
} from "lucide-react";
import { profilePath, anchor, type Profile } from "@/lib/people";
import { origin, projects } from "@/lib/content";

import { Academic, ProfileCard } from "@/components/Directory";
import { ProfileActions } from "@/components/ProfileActions";
import { Monogram } from "@/components/Monogram";
import { Projects } from "@/components/Sections";
function Background({ p, directory }: { p: Profile; directory: Profile[] }) {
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
          <h2><T>Biography</T></h2>
          <p><T>{p.biography}</T></p>
        </section>
      )}
      {skills.length > 0 && (
        <section>
          <h2><T>Technical skills</T></h2>
          {skills.map(([label, list]) => (
            <div className="skill" key={label}>
              <T>{/language/i.test(label) ? (
                <Code2 />
              ) : /research|learning/i.test(label) ? (
                <Brain />
              ) : (
                <Boxes />
              )}</T>
              <strong><T>{label}</T></strong>
              <div className="tags">
                {list.map((t) => (
                  <span key={t}><T>{t}</T></span>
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
            <h2><T>{title}</T></h2>
            <ul>
              {list?.map((item) => (
                <li key={item}><T>{item}</T></li>
              ))}
            </ul>
          </section>
        ))}
      {!!p.publications?.length && (
        <section>
          <h2><T>Selected publications</T></h2>
          {p.publications.map((v) => (
            <p key={v.title}>
              <T>{v.url ? <a href={v.url}><T>{v.title}</T> ↗</a> : v.title}</T>
            </p>
          ))}
        </section>
      )}
      {work.length > 0 && (
        <section>
          <h2><T>Featured projects</T></h2>
          <Projects items={work} />
        </section>
      )}
      {!!p.contributions?.length && (
        <section>
          <h2><T>Club contributions</T></h2>
          <ol className="timeline">
            {p.contributions.map((c) => (
              <li key={c.title + c.date}>
                <small><T>{c.date}</T></small>
                <h3><T>{c.title}</T></h3>
                <p><T>{c.description}</T></p>
              </li>
            ))}
          </ol>
        </section>
      )}
      {!!history.length && (
        <section>
          <h2><T>Other appointments</T></h2>
          {history.map((h) => (
            <p key={h.committeeTerm + h.clubRole}>
              <T>{h.clubRole}</T> · <T>{h.committeeTerm}</T>
            </p>
          ))}
        </section>
      )}
    </div>
  );
}
export function ProfileView({
  p,
  directory,
  profiles,
  bengali,
}: {
  p: Profile;
  directory: Profile[];
  profiles: Profile[];
  bengali?: string;
}) {
  const i = profiles.indexOf(p),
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
          <ArrowLeft size={17} /><T>
          Back to People
        </T></Link>
        <span>/</span>
        {p.clubRole && <Link href={section}><T>{p.category}</T></Link>}
      </nav>
      <article className={"identity " + p.profileType}>
        <div className="frame">
          <Monogram person={p} large />
        </div>
        <div className="identityText">
          <div className="eyebrow">
            {p.clubRole && p.category + " · " + p.committeeTerm}
          </div>
          <h1><T>{p.fullName}</T></h1>
          {bengali && <p lang="bn"><T>{bengali}</T></p>}
          <div className="appointment"><T>{p.clubRole}</T></div>
          <Academic p={p} />
          <T>{p.publicEmail || p.socialLinks?.length ? (
            <div className="actions">
              {p.publicEmail && (
                <a href={"mailto:" + p.publicEmail}><T>{p.publicEmail}</T></a>
              )}
              {p.socialLinks
                ?.filter((s) => s.url && s.label)
                .map((s) => (
                  <a className="textLink" key={s.url} href={s.url}>
                    <T>{s.label}</T>
                    <ArrowUpRight size={16} />
                  </a>
                ))}
            </div>
          ) : null}</T>
          <ProfileActions name={p.fullName} url={origin + profilePath(p)} />
        </div>
      </article>
      <nav className="siblings" aria-label="Profile navigation">
        {[prev, next].map((r, j) => (
          <Link key={j} href={profilePath(r)}>
            <Monogram person={r} thumbnail />
            <div className="siblingText">
              <small><T>{j ? "Next member" : "Previous member"}</T></small>
              <span>
                {!j && <ArrowLeft size={17} />}
                <T>{r.fullName}</T>
                {!!j && <ArrowRight size={17} />}
              </span>
            </div>
          </Link>
        ))}
      </nav>
      <Background p={p} directory={directory} />
      {!!related.length && (
        <section className="related">
          <div className="between">
            <h2><T>More from </T><T>{p.category}</T></h2>
            <Link className="textLink" href={section}><T>
              Return to section </T><ArrowUpRight />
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
