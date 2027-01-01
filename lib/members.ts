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
export const phoneNumber = z
  .string()
  .trim()
  .max(30)
  .regex(/^\+?[0-9 ()-]+$/)
  .transform((value) => value.replace(/[ ()-]/g, ""))
  .pipe(z.string().regex(/^\+?[0-9]{7,15}$/));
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
export const memberEdit = person
  .extend({
    email: z.email().max(254).toLowerCase().nullable(),
    phone: phoneNumber.nullable().optional(),
  })
  .refine((m) => !!m.email || (!!m.student_id && !!m.phone), {
    message: "Enter student ID and phone when email is not provided.",
  });
export type Member = Omit<z.infer<typeof person>, "email"> & {
  email: string | null;
  phone?: string | null;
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

export const simpleRosterColumns = "student_id,full_name,phone,designation";
export const approvedRosterMaxRows = 1000;
export const approvedRosterMaxBytes = 400000;
const simpleRow = z.object({
  student_id: student,
  full_name: line(160),
  phone: phoneNumber.refine(v => /[1-9]/.test(v), "Invalid phone number").nullable(),
  designation: line(80),
});

// Quoted CSV, including Google Sheets exports. All identity values remain strings.
function csvRecords(raw: string) {
  const records: string[][] = [];
  let record: string[] = [],
    cell = "",
    quoted = false,
    closed = false;
  const text = raw.replace(/^\uFEFF/, "").replaceAll("\r\n", "\n");
  function endCell() {
    record.push(cell.trim());
    cell = "";
    closed = false;
  }
  function endRecord() {
    endCell();
    if (record.some(Boolean)) records.push(record);
    record = [];
  }
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        quoted = false;
        closed = true;
      } else cell += ch;
    } else if (ch === ",") endCell();
    else if (ch === "\n" || ch === "\r") endRecord();
    else if (ch === '"' && !cell.trim() && !closed) {
      cell = "";
      quoted = true;
    } else if (closed && /\s/.test(ch)) continue;
    else if (closed || ch === '"')
      throw Error("Invalid quoted CSV near row " + (records.length + 1));
    else cell += ch;
  }
  if (quoted) throw Error("An opening quote has no closing quote.");
  if (cell || record.length || closed) endRecord();
  return records;
}
export function parseSimpleRoster(csv: string, allowMissingPhone = true) {
  const records = csvRecords(csv);
  const headers =
    records.shift()?.map((h) => h.toLowerCase().replace(/[ _-]/g, "")) || [];
  if (!records.length || records.length > 100)
    throw Error("Upload 1–100 approved rows per CSV.");
  const aliases = [
    ["studentid", "studentnumber", "id"],
    ["fullname", "name", "studentname"],
    [
      "phone",
      "phonenumber",
      "whatsapp",
      "whatsappnumber",
      "phone/whatsapp",
      "whatsapp/phone",
      "phoneorwhatsapp",
      "whatsapporphone",
      "contactnumber",
      "mobile",
      "mobilenumber",
    ],
    ["designation", "memberrole", "clubrole"],
  ];
  const index = aliases.map((group) => {
    const matches = headers
      .map((h, i) => (group.includes(h) ? i : -1))
      .filter((i) => i >= 0);
    if (matches.length > 1)
      throw Error(
        "Ambiguous duplicate column; keep one " + group[0] + " column.",
      );
    return matches[0] ?? -1;
  });
  if ([index[0], index[1], index[3]].some((i) => i < 0) || (!allowMissingPhone && index[2] < 0))
    throw Error(
      "Required columns: student_id, full_name, designation. Phone is optional unless required for this import.",
    );
  const used = new Set<string>();
  const errors: string[] = [];
  const result = [];
  for (const [i, row] of records.entries()) {
    const lineNo = i + 2;
    if (row.length !== headers.length) {
      errors.push(`Row ${lineNo}: check commas and quotes.`);
      continue;
    }
    const data = simpleRow.safeParse({
      student_id: row[index[0]],
      full_name: row[index[1]],
      phone: allowMissingPhone && (index[2] < 0 || !row[index[2]]) ? null : row[index[2]]?.replace(/^'(?=\+?[0-9])/, ""),
      designation: row[index[3]],
    });
    if (!data.success) {
      errors.push(
        `Row ${lineNo}: invalid or missing ${data.error.issues.map((x) => x.path[0]).join(", ")}.`,
      );
      continue;
    }
    if (used.has(data.data.student_id)) {
      errors.push(`Row ${lineNo}: duplicate Student ID.`);
      continue;
    }
    used.add(data.data.student_id);
    result.push({
      ...data.data,
    });
  }
  if (errors.length)
    throw Error(
      errors.slice(0, 8).join(" ") +
        (errors.length > 8 ? ` Plus ${errors.length - 8} more errors.` : ""),
    );
  return result;
}

/** Existing identity always wins; a conflicting row is flagged but never written. */
export function planApprovedRoster(data: ReturnType<typeof parseSimpleRoster>, existing: Member[], fillMissingPhone = false) {
  const nameKey = (value: string) => value.trim().toLowerCase().replace(/[.\s]+/g, "");
  return data.map((row) => {
    const old = existing.find((m) => m.student_id === row.student_id);
    const conflict = Boolean(old && (
      nameKey(old.full_name) !== nameKey(row.full_name) ||
      (old.phone && row.phone && old.phone !== row.phone)
    ));
    return {
      ...row,
      old: old ? { code: old.code, revision: old.revision, status: old.status } : null,
      conflict,
      fillPhone: Boolean(fillMissingPhone && old && old.status !== "archived" && !conflict && !old.phone && row.phone),
    };
  });
}
