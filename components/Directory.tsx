import { T } from "@/components/Language";
import Link from "@/components/FeedbackLink";
import { ArrowUpRight } from "lucide-react";
import {
  anchor,
  directory as defaults,
  groups,
  profilePath,
  type Profile,
} from "@/lib/people";
import { Monogram } from "./Monogram";
export function Academic({ p }: { p: Profile }) {
  const info = [
    p.academicDesignation,
    p.department,
    p.institution,
    p.academicProgram,
    p.batch && "Batch " + p.batch,
  ].filter(Boolean);
  return info.length ? (
    <div className="academic">
      {info.map((line) => (
        <span key={line}><T>{line}</T></span>
      ))}
    </div>
  ) : null;
}
export function ProfileCard({ person: p }: { person: Profile }) {
  return (
    <Link className="person" href={profilePath(p)}>
      <Monogram person={p} />
      <div className="personInfo">
        <small><T>{p.clubRole}</T></small>
        <h3><T>{p.fullName}</T></h3>
        <Academic p={p} />
        {p.profileType === "student" && (
          <span className="term"><T>{p.committeeTerm}</T></span>
        )}
        <span className="view"><T>
          View profile </T><ArrowUpRight size={16} />
        </span>
      </div>
    </Link>
  );
}
export function PeoplePreview({
  directory = defaults,
}: { directory?: Profile[] } = {}) {
  const people = directory.filter(
    (p) =>
      p.isCurrent &&
      ["Advisor", "Moderator", "President", "Vice President"].includes(
        p.clubRole,
      ),
  );
  return (
    <>
      <div className="between">
        <h2><T>Meet our people</T></h2>
        <Link className="textLink" href="/people"><T>
          Full directory </T><ArrowUpRight size={18} />
        </Link>
      </div>
      <div className="previewPeople">
        {people.map((p) => (
          <ProfileCard key={p.id} person={p} />
        ))}
      </div>
    </>
  );
}
export function Directory({
  directory = defaults,
}: { directory?: Profile[] } = {}) {
  const terms = [...new Set(directory.map((p) => p.committeeTerm))];
  return (
    <>
      {terms.length > 1 && (
        <nav aria-label="Committee terms" className="actions">
          {terms.map((term) => (
            <a className="textLink" key={term} href={"#term-" + term}>
              <T>{term}</T>
            </a>
          ))}
        </nav>
      )}
      {terms.map((term, i) => (
        <div id={"term-" + term} key={term}>
          {i === 1 && <h2><T>Previous committees</T></h2>}
          {i > 0 && <h2><T>{term}</T></h2>}
          {groups.map((g, n) => {
            const rows = directory.filter(
              (r) => r.committeeTerm === term && r.category === g,
            );
            if (!rows.length) return null;
            return (
              <section
                id={(i ? term + "-" : "") + anchor(g)}
                key={g}
                className={"roster group" + n}
              >
                <div className="rosterTitle">
                  <div>
                    {n === 1 && (
                      <div className="eyebrow"><T>Executive Panel · </T><T>{term}</T></div>
                    )}
                    <h2><T>{g}</T></h2>
                  </div>
                  {n !== 1 && <span className="mono"><T>{term}</T></span>}
                </div>
                <div className="personGrid">
                  {rows.map((p) => (
                    <ProfileCard key={p.id + p.clubRole} person={p} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ))}
    </>
  );
}
