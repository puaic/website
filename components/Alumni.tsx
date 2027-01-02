import { T } from "./Language";
import { Media } from "./Interactive";
import { groupAlumniTiers, alumniRoleLabel } from "@/lib/alumni";
import { socialPortrait } from "@/lib/cloudinary";
import { initials } from "@/lib/people";
import type { Publication } from "@/lib/cms";
export function Alumni({ items }: { items: Publication[] }) {
  const groups = groupAlumniTiers(items);
  if (!groups.length) return <section className="alumniEmpty"><h2><T>Honoring our former members</T></h2><p><T>Former committee profiles will appear here as they are added.</T></p></section>;
  return <div className="alumniDirectory">
    {groups.map(({ key, title, people }) => <section key={key} aria-labelledby={"alumni-"+key} className="alumniGroup">
      <h2 id={"alumni-"+key}><T>{title}</T></h2>
      <div className="alumniGrid">
        {people.map(({id,data:d}) => <article className="alumniCard" key={id}>
          <div className={"alumniPhoto"+(d.slug==="md-joynal-abedin"?" alumniPhotoMatched":"")}>
            {d.image ? <Media src={d.image.startsWith("v") ? socialPortrait(d.image)! : d.image} alt={d.alt || d.title} focus={d.focus || "50% 35%"} sizes="(max-width: 520px) 42vw, 164px"/> : <span aria-hidden="true">{initials(d.title)}</span>}
          </div>
          <div className="alumniDetails">
            <h3><T>{d.title}</T></h3>
            <p><T>{d.designation ? "Former "+d.designation : alumniRoleLabel(d.category)}</T></p>

            {d.highlight && <small><T>Batch</T> {d.highlight}</small>}
          </div>
        </article>)}
      </div>
    </section>)}
  </div>;
}
