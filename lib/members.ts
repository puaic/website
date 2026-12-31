import { z } from "zod";

export const student = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9][A-Z0-9-]{3,39}$/);
export const studentEmailDomain = "student.presidency.edu.bd";
export const university = (email: string) =>
  /^[^@\s]+@student\.presidency\.edu\.bd$/i.test(email);
export const universityHosted = (email: string, host: unknown) =>
  university(email) &&
  (host === studentEmailDomain || host === "presidency.edu.bd");
export const states = ["active", "inactive", "archived"] as const;
const line = (max: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(max)
    .regex(/^[^\x00-\x1f\x7f]+$/);
export const person = z.object({
  full_name: line(160),
  email: z.email().max(254).toLowerCase(),
  student_id: student.nullable(),
  department: z.union([line(120), z.literal("")]),
  term: line(160),
  member_role: line(80),
  consent: z.boolean(),
});
export type Member = z.infer<typeof person> & {
  code: string;
  revision: number;
  status: (typeof states)[number];
};
export type DirectoryEntry = Pick<
  Member,
  "full_name" | "email" | "student_id" | "department" | "revision"
>;
export function publicMember(m: Member) {
  if (!m.consent || m.status === "archived") return null;
  return {
    name: m.full_name,
    student: m.student_id ? "••••" + m.student_id.slice(-2) : "",
    department: m.department,
    term: m.term,
    role: m.member_role,
    active: m.status === "active",
  };
}
export const columns = "student_id,email,full_name,department";
export function parseRoster(csv: string, directory: boolean) {
  const lines = csv
    .replace(/^\uFEFF/, "")
    .trim()
    .split(/\r?\n/);
  if (
    lines.shift() !== columns + (directory ? "" : ",term,member_role") ||
    !lines.length ||
    lines.length > 100
  )
    throw Error("Use the exact header and 1–100 data rows.");
  const seen = new Set<string>();
  return lines.map((line, index) => {
    const fields: string[] = [];
    const re = /(?:^|,)(?:"((?:[^"]|"")*)"|([^",]*))(?=,|$)/y;
    let pos = 0;
    do {
      re.lastIndex = pos;
      const match = re.exec(line);
      if (!match || re.lastIndex <= pos)
        throw Error("Invalid CSV on line " + (index + 2));
      fields.push((match[1]?.replaceAll('""', '"') ?? match[2]).trim());
      pos = re.lastIndex;
    } while (pos < line.length);
    const [
      student_id,
      email,
      full_name,
      department,
      term = "Member",
      member_role = "Member",
    ] = fields;
    const parsed = person.safeParse({
      student_id,
      email,
      full_name,
      department,
      term,
      member_role,
      consent: false,
    });
    if (
      fields.length !== (directory ? 4 : 6) ||
      !parsed.success ||
      !department ||
      (directory && !university(email))
    )
      throw Error("Invalid fields on line " + (index + 2));
    const row = parsed.data;
    for (const value of [row.email, row.student_id!]) {
      if (seen.has(value))
        throw Error("Duplicate identity on line " + (index + 2));
      seen.add(value);
    }
    return row;
  });
}
