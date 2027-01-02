import { z } from "zod";
import { bySlug, validate, type Field } from "../events";
import {
  standard,
  kinds,
  hasOptions,
  consent,
  roles,
  type Role,
} from "../registration";
import { Problem } from "./db";
import { seriesCapacity, seriesFields, SESSION_FIELD, FEE_FIELD } from "../event-series";

export function allow(email: unknown, list = process.env.ADMIN_EMAILS) {
  return (
    typeof email === "string" &&
    !!email &&
    !!list
      ?.split(",")
      .map((e) => e.trim().toLowerCase())
      .includes(email.toLowerCase())
  );
}
export function googleAllowed(
  provider: string | undefined,
  profile?: { email?: unknown; email_verified?: unknown },
) {
  return (
    provider === "google" &&
    profile?.email_verified === true &&
    allow(profile.email)
  );
}
export function authorize(role: Role, action: string) {
  if (!roles[role]?.includes(action)) throw new Problem("Access denied.", 403);
}
export const slugSchema = z
  .string()
  .max(90)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  .refine((v) => v !== "demo-workshop" && !bySlug(v));
const label = z.string().trim().min(1).max(140);
const fieldSchema = z.object({
  id: z
    .string()
    .regex(/^(name|email|phone|student|department|semester|series_sessions|series_total|q_[a-f0-9-]{36})$/),
  label,
  kind: z.enum(kinds),
  required: z.boolean().optional(),
  description: z.string().trim().max(300).optional(),
  options: z.array(label).max(25).optional(),
  min: z.number().optional(),
  max: z.number().optional(),
});
export const editorSchema = z.object({
  options: z
    .object({
      state: z
        .enum(["scheduled", "paused", "postponed", "cancelled"])
        .optional(),
      feature: z.enum(["pin", "hide", "auto"]).optional(),
      removed: z.boolean().optional(),
      completed: z.boolean().optional(),
      online: z.boolean().optional(),
      team: z.boolean().optional(),
      waitlist: z.boolean().optional(),
      unlimited: z.boolean().optional(),
      fee: label.or(z.literal("")).optional(),
      eligibility: label.or(z.literal("")).optional(),
      poster: z
        .string()
        .regex(/^\/api\/media\/[a-f0-9-]{36}$/)
        .or(z.literal(""))
        .optional(),
      alt: z.string().trim().max(240).optional(),
      sessions: z.array(z.object({
        id: z.uuid(), title: z.string().trim().min(1).max(95), summary: z.string().trim().min(1).max(500),
        practice: z.string().trim().max(500).optional(), tools: z.string().trim().max(120).optional(),
        theme: z.enum(["electronics","programming","learning","models","innovation","general"]),
        minutes: z.number().int().min(15).max(720), capacity: z.number().int().min(1).max(2000),
        fee: z.number().int().min(0).max(100000),
        date: z.iso.date().or(z.literal("")).optional(),
        image: z.string().regex(/^\/api\/media\/[a-f0-9-]{36}$/).or(z.literal("")).optional(),
        alt: z.string().trim().max(240).optional(),
      })).max(20).optional(),
      seriesPeriod: z.string().trim().max(140).optional(),
      seriesLearning: z.string().trim().max(1000).optional(),
      seriesBundleFee: z.number().int().min(0).max(200000).optional(),
    })
    .optional(),
  draftVersion: z.number().int().nonnegative().optional(),
  slug: slugSchema,
  title: z.string().trim().min(2).max(160),
  category: z.string().trim().min(1).max(60),
  description: z.string().trim().min(1).max(5000),
  venue: z.string().trim().min(1).max(200),
  stage: z.enum(["draft", "published", "archived"]),
  start: z.iso.datetime(),
  end: z.iso.datetime(),
  opens: z.iso.datetime(),
  deadline: z.iso.datetime(),
  capacity: z.number().int().min(1).max(2000),
  form: z.object({
    version: z.number().int().nonnegative(),
    fields: z.array(fieldSchema).min(2).max(24),
  }),
});
export function eventInput(data: unknown) {
  const result = editorSchema.safeParse(data);
  if (!result.success)
    throw new Problem(
      "Check the event details, capacity and all question labels.",
    );
  const e = result.data,
    fields = e.form.fields.filter(f=>f.id!==SESSION_FIELD&&f.id!==FEE_FIELD);
  if(e.options?.sessions?.length){
    const sessions=e.options.sessions;
    const capacity=seriesCapacity(sessions);
    if(new Set(sessions.map(s=>s.id)).size!==sessions.length || capacity>2000 || e.options.team || e.options.unlimited || e.options.waitlist)
      throw new Problem("Session series need unique sessions and up to 2,000 total places; team, unlimited and waitlist modes are not supported.");
    if(e.options.seriesBundleFee!==undefined && e.options.seriesBundleFee>sessions.reduce((sum,s)=>sum+s.fee,0))
      throw new Problem("The bundle fee cannot exceed the session fees.");
    if(sessions.some(s=>s.image&&!s.alt))throw new Problem("Add an image description for each uploaded session image.");
    e.capacity=capacity;
    const amounts=sessions.map(s=>s.fee);
    e.options.fee=(amounts.every(n=>n===amounts[0])?"BDT "+amounts[0]+" per session":"From BDT "+Math.min(...amounts))+(e.options.seriesBundleFee!==undefined?" · BDT "+e.options.seriesBundleFee+" full series":"");
    if(!fields.some(f=>f.id==="student"))fields.push({id:"student",label:"Student ID",kind:"text",required:true});
    fields.find(f=>f.id==="student")!.required=true;
  }else if(e.options){
    delete e.options.seriesPeriod;delete e.options.seriesLearning;delete e.options.seriesBundleFee;delete e.options.sessions;
  }
  e.form.fields=fields;
  if (!(
    Date.parse(e.opens) < Date.parse(e.deadline) &&
    Date.parse(e.deadline) <= Date.parse(e.end) &&
    Date.parse(e.start) < Date.parse(e.end)
  ))
    throw new Problem(
      "Open registration before the deadline. Close by the end and end after the start.",
    );
  if (e.options?.removed && e.stage !== "archived")
    throw new Problem("A removed event must be closed.");
  if (e.options?.poster && !e.options.alt)
    throw new Problem("Add a poster description.");
  if (
    e.options?.team &&
    !fields.some(
      (f) => f.required && f.kind === "text" && f.id.startsWith("q_"),
    )
  )
    throw new Problem("Add a required short question for the team name.");
  if (
    new Set(fields.map((f) => f.id)).size !== fields.length ||
    !["name", "email"].every((id) =>
      fields.some((f) => f.id === id && f.required),
    )
  )
    throw new Problem("Each form needs a unique name and email field.");
  for (const f of fields) {
    const base = standard.find((b) => b.id === f.id);
    delete f.min;
    delete f.max;
    if (base) Object.assign(f, base);
    if (hasOptions(f.kind)) {
      if (!f.options?.length || new Set(f.options).size !== f.options.length)
        throw new Problem(
          "Provide unique choices for every selection question.",
        );
    } else delete f.options;
  }
  if(e.options?.sessions?.length){if(fields.length+2>24)throw new Problem("Remove two other questions to make room for session selection.");e.form.fields.push(...seriesFields(e.options).map(f=>fieldSchema.parse(f)));}
  return e;
}
export const submission = z.object({
  waitlist: z.boolean().optional(),
  slug: slugSchema,
  version: z.number().int().positive(),
  answers: z.record(z.string(), z.array(z.string().max(2000)).max(25)),
});
export function checkedAnswers(
  fields: Field[],
  input: Record<string, string[]>,
) {
  const values: Record<string, string[]> = {};
  if (Object.keys(input).some((k) => !fields.some((f) => f.id === k)))
    throw new Problem("The form has changed. Reload the page.");
  for (const f of fields) {
    const items = (input[f.id] || []).map((v) => v.trim()).filter(Boolean);
    if (
      (f.kind !== "checkboxes" && items.length > 1) ||
      new Set(items).size !== items.length ||
      validate(f, items) ||
      items.some((v) => v.includes("\0")) ||
      (f.id === consent.id && items[0] !== "I agree")
    )
      throw new Problem("Check the required fields and answer formats.");
    values[f.id] = items;
  }
  if (!z.email().safeParse(values.email[0]).success)
    throw new Problem("Enter a valid email address.");
  values.email[0] = values.email[0].toLowerCase();
  if (values.student?.length) {
    const id = values.student[0].toUpperCase();
    if (!/^[A-Z0-9-]{2,40}$/.test(id))
      throw new Problem("Use letters, numbers or hyphens in your student ID.");
    values.student[0] = id;
  }
  return values;
}
