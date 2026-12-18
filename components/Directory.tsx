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
        <span key={line}>{line}</span>
      ))}
    </div>
  ) : null;
}
export function ProfileCard({ person: p }: { person: Profile }) {
  return (
    <Link className="person" href={profilePath(p)}>
      <Monogram person={p} />
      <div className="personInfo">
        <small>{p.clubRole}</small>
        <h3>{p.fullName}</h3>
        <Academic p={p} />
        {p.profileType === "student" && (
          <span className="term">{p.committeeTerm}</span>
        )}
        <span className="view">
          View profile <ArrowUpRight size={16} />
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
        <h2>Meet our people</h2>
        <Link className="textLink" href="/people">
          Full directory <ArrowUpRight size={18} />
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
              {term}
            </a>
          ))}
        </nav>
      )}
      {terms.map((term, i) => (
        <div id={"term-" + term} key={term}>
          {i === 1 && <h2>Previous committees</h2>}
          {i > 0 && <h2>{term}</h2>}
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
                      <div className="eyebrow">Executive Panel · {term}</div>
                    )}
                    <h2>{g}</h2>
                  </div>
                  {n !== 1 && <span className="mono">{term}</span>}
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
