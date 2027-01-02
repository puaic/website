import { portraitPath } from "./cloudinary";
export const groups = [
  "Advisory Panel",
  "Executive Leadership",
  "Executive Office",
  "Panel Members",
  "Executives",
] as const;
export const currentTerm = "2026–2027";
export type Group = (typeof groups)[number];
export type Appointment = {
  personId: string;
  committeeTerm: string;
  clubRole: string;
  category: Group;
  displayOrder: number;
  isCurrent: boolean;
  startDate?: string;
  endDate?: string;
};
export type Person = {
  id: string;
  slug: string;
  fullName: string;
  profileType: "faculty" | "student";
  isPublished: boolean;
  portrait?: string;
  imagePosition?: string;
  photoZoom?: number;
  photoPanX?: number;
  photoPanY?: number;
  academicDesignation?: string;
  department?: string;
  institution?: string;
  academicProgram?: string;
  batch?: string;
  biography?: string;
  publicEmail?: string;
  socialLinks?: { label: string; url: string }[];
  researchInterests?: string[];
  technicalSkills?: Record<string, string[]>;
  education?: string[];
  professionalExperience?: string[];
  teachingInterests?: string[];
  publications?: { title: string; url?: string }[];
  achievements?: string[];
  certifications?: string[];
  researchActivities?: string[];
  volunteering?: string[];
  leadership?: string[];
  expertise?: string[];
  contributions?: { date: string; title: string; description: string }[];
};
export type Profile = Person & Appointment;
export const department = "Department of Computer Science & Engineering";
export const university = "Presidency University";
// Stable IDs are independent of spelling and appointments. Slugs are explicit, append a unique suffix for namesakes.
function person(
  id: string,
  slug: string,
  fullName: string,
  title?: string,
): Person {
  const faculty = !!title;
  return {
    id,
    slug,
    fullName,
    portrait: portraitPath(id),
    profileType: faculty ? "faculty" : "student",
    isPublished: true,
    ...(faculty
      ? {
          academicDesignation: title,
          department: id === "f01" ? "Chairman, " + department : department,
          institution: university,
        }
      : {}),
  };
}
export const people: Person[] = [
  person(
    "f01",
    "mir-mohammad-azad",
    "Professor Dr. Mir Mohammad Azad",
    "Dean, School of Engineering",
  ),
  person(
    "f02",
    "md-minhazul-alam",
    "Md. Minhazul Alam",
    "Assistant Professor & Coordinator",
  ),
  person("f03", "mostofa-kamal-sagor", "Mostofa Kamal Sagor", "Lecturer"),
  person("f04", "wahid-al-azad-navid", "Wahid Al Azad Navid", "Lecturer"),
  person("f05", "rakesh-debnath", "Rakesh Debnath", "Lecturer"),
  person("s01", "golam-monayem", "Golam Monayem"),
  person("s02", "md-anwar-hossen", "Md. Anwar Hossen"),
  person("s03", "md-rasheduzzaman", "Md. Rasheduzzaman"),
  person("s04", "waziha-tasnim", "Waziha Tasnim"),
  person("s05", "nurjahan-akther-mithe", "Nurjahan Akther Mithe"),
  person("s06", "maliha-mafroza-sara", "Maliha Mafroza Sara"),
  person("s07", "shahanaj-akter-mim", "Shahanaj Akter Mim"),
  person("s08", "nishat-jahan-nadia", "Nishat Jahan Nadia"),
  person("s09", "mita-rani-sutradhar", "Mita Rani Sutradhar"),
  person("s10", "sintheya-rahaman", "Sintheya Rahaman"),
  person("s11", "md-abidullah", "Md. Abidullah"),
  person("s12", "monjurul-islam", "Monjurul Islam"),
];
function assign(category: Group, records: [string, string][]): Appointment[] {
  return records.map(([personId, clubRole], displayOrder) => ({
    personId,
    clubRole,
    category,
    displayOrder,
    isCurrent: true,
    committeeTerm: currentTerm,
  }));
}
export const appointments: Appointment[] = [
  ...assign(groups[0], [
    ["f01", "Advisor"],
    ["f02", "Moderator"],
    ["f03", "Co-Moderator"],
    ["f04", "Co-Moderator"],
    ["f05", "Co-Moderator"],
  ]),
  ...assign(groups[1], [
    ["s01", "President"],
    ["s02", "Vice President"],
  ]),
  ...assign(groups[2], [
    ["s03", "General Secretary"],
    ["s04", "Treasurer"],
    ["s05", "Joint Secretary"],
  ]),
  ...assign(
    groups[3],
    ["s06", "s07", "s08", "s09", "s10", "s11", "s12"].map((id) => [
      id,
      "Panel Member",
    ]),
  ),
];
export const directory: Profile[] = appointments
  .flatMap((a) => {
    const p = people.find((p) => p.id === a.personId && p.isPublished);
    return p ? [{ ...p, ...a }] : [];
  })
  .sort(
    (a, b) =>
      Number(b.isCurrent) - Number(a.isCurrent) ||
      b.committeeTerm.localeCompare(a.committeeTerm) ||
      groups.indexOf(a.category) - groups.indexOf(b.category) ||
      a.displayOrder - b.displayOrder,
  );
export const profiles = directory.filter(
  (p, i) => directory.findIndex((r) => r.id === p.id) === i,
);
export const anchor = (group: Group) =>
  group.toLowerCase().replaceAll(" ", "-");
export function initials(name: string) {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((w) => !/^(Professor|Dr\.|Md\.)$/i.test(w));
  if (words.length === 3)
    return words
      .map((w) => w[0])
      .join("")
      .toUpperCase();
  return (
    words.length > 1
      ? words[0][0] + words.at(-1)![0]
      : words[0]?.slice(0, 2) || ""
  ).toUpperCase();
}
export const profilePath = (p: Person) => "/people/" + p.slug;
