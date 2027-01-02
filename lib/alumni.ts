import type { Publication } from "./cms";

export const alumniRoles = [
  ["advisor", "Former Advisors", "Former Advisor"],
  ["moderator", "Former Moderators", "Former Moderator"],
  ["co-moderator", "Former Co-Moderators", "Former Co-Moderator"],
  ["president", "Former Presidents", "Former President"],
  ["vice-president", "Former Vice Presidents", "Former Vice President"],
  ["secretary", "Former Secretaries", "Former Secretary"],
  ["joint-secretary", "Former Joint Secretaries", "Former Joint Secretary"],
  ["treasurer", "Former Treasurers", "Former Treasurer"],
  ["panel-member", "Former Panel Members", "Former Panel Member"],
  ["member", "Former Members", "Former Member"],
] as const;
export type AlumniRole = typeof alumniRoles[number][0];
export const alumniRoleKeys = alumniRoles.map(([key]) => key);
export function alumniRoleLabel(role?: string) {
  return alumniRoles.find(([key]) => key === role)?.[2] ?? "Former Member";
}
export function groupAlumni(items: Publication[]) {
  return alumniRoles.map(([key, title]) => ({
    key, title,
    people: items.filter(i => i.kind === "alumni" && i.data.category === key)
      .sort((a,b) => (a.data.alumniOrder ?? 100) - (b.data.alumniOrder ?? 100)
        || a.data.title.localeCompare(b.data.title) || a.id.localeCompare(b.id)),
  })).filter(g => g.people.length > 0);
}
