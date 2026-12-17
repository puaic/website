import type { ClubEvent, Field } from "./events";
export type Role = "owner" | "editor" | "reviewer";
export type Stage = "draft" | "published" | "archived";
export type ManagedEvent = ClubEvent & {
  stage: Stage;
  draftVersion?: number;
  start: string;
  end: string;
  opens: string;
  deadline: string;
  capacity: number;
  booked: number;
  venue: string;
  form: { version: number; fields: Field[] };
};
export type Status = "pending" | "approved" | "rejected";
export type Participant = {
  reference: string;
  name: string;
  email: string;
  student: string | null;
  status: Status;
  submitted: string;
  answers: { label: string; value: string; id: string }[];
};
export const standard: Field[] = [
  {
    id: "name",
    label: "Full name",
    kind: "text",
    required: true,
    min: 2,
    max: 160,
  },
  {
    id: "email",
    label: "Email address",
    kind: "email",
    required: true,
    max: 254,
  },
  { id: "student", label: "Student ID", kind: "text", max: 40 },
  { id: "phone", label: "Phone number", kind: "tel" },
  { id: "department", label: "Department", kind: "text" },
  { id: "semester", label: "Semester", kind: "text" },
];
export const kinds = [
  "text",
  "textarea",
  "email",
  "tel",
  "number",
  "select",
  "radio",
  "checkboxes",
  "date",
  "url",
] as const;
export const hasOptions = (kind: string) =>
  ["radio", "checkboxes", "select"].includes(kind);
export const roles = {
  owner: ["edit", "review", "export"],
  editor: ["edit"],
  reviewer: ["review"],
};
export const consent: Field = {
  id: "privacy",
  label:
    "I agree to the use of my information for event registration, attendance and event communications.",
  kind: "consent",
  required: true,
};
export function localTime(utc: string) {
  return utc
    ? new Date(Date.parse(utc) + 6 * 3600000).toISOString().slice(0, 16)
    : "";
}
