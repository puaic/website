import type { Publication } from "./cms";
import { groups, type Profile, type Group } from "./people";
const list = (s?: string) =>
  s
    ?.split(/[,\n]/)
    .map((v) => v.trim())
    .filter(Boolean);
export function roster({
  items,
  active,
}: {
  items: Publication[];
  active: string;
}) {
  const people = items.filter((i) => i.kind === "people");
  const terms = items
    .filter((i) => i.kind === "committee")
    .sort((a, b) => Number(b.id === active) - Number(a.id === active));
  const directory: Profile[] = [];
  for (const term of terms) {
    for (const a of [...(term.data.assignments || [])].sort(
      (a, b) =>
        groups.indexOf(a.group as Group) - groups.indexOf(b.group as Group) ||
        a.order - b.order,
    )) {
      const person = people.find((p) => p.id === a.personId);
      if (person)
        directory.push({
          ...identity(person),
          personId: person.id,
          committeeTerm: term.data.title,
          clubRole: a.role,
          category: a.group as Group,
          displayOrder: a.order,
          isCurrent: term.id === active,
        });
    }
  }
  const profiles = [
    ...directory.filter(
      (d, i) => directory.findIndex((x) => x.id === d.id) === i,
    ),
    ...people
      .filter((p) => !directory.some((d) => d.id === p.id))
      .map(identity),
  ];
  return {
    directory,
    profiles,
    term: terms.find((t) => t.id === active)?.data.title,
  };
}
export function identity({ data: d, id }: Publication): Profile {
  return {
    id,
    slug: d.slug,
    personId: id,
    fullName: d.title,
    profileType: d.category === "faculty" ? "faculty" : "student",
    isPublished: true,
    portrait: d.image,
    imagePosition: d.focus,
    photoZoom: d.photoZoom, photoPanX:d.photoPanX, photoPanY:d.photoPanY,
    academicDesignation: d.designation,
    department: d.department,
    institution: d.institution,
    academicProgram: d.subtitle,
    batch: d.highlight,
    biography: d.body,
    publicEmail: d.email,
    researchInterests: list(d.interests),
    technicalSkills: d.skills ? { Skills: list(d.skills) || [] } : undefined,
    achievements: list(d.achievements),
    socialLinks: [
      { label: "GitHub", url: d.github || "" },
      { label: "LinkedIn", url: d.linkedin || "" },
      { label: "Website", url: d.url || "" },
    ].filter((s) => s.url),
    committeeTerm: "",
    clubRole: "",
    category: "Panel Members",
    displayOrder: 10000,
    isCurrent: false,
  };
}
