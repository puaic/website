import "server-only";
import { z } from "zod";
import { groups, people } from "../people";
import { pages } from "../content";
import { modules, imagePattern, sections, type Kind } from "../cms";
import { Problem } from "./db";
import { alumniRoles } from "../alumni";
import { legacyAlumni } from "../alumni-legacy";
export const kindSchema = z.enum(Object.keys(modules) as [Kind, ...Kind[]]);
export const keySchema = z.string().regex(/^[a-z0-9-]{1,64}$/);
const slug = z
  .string()
  .max(90)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const line = z.string().trim().max(240);
const text = z
  .string()
  .trim()
  .max(8000)
  .overwrite((v) => v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ""));
const link = z
  .string()
  .trim()
  .max(512)
  .refine(
    (v) =>
      !v ||
      /^\/(?!\/)[a-z0-9/-]*$/.test(v) ||
      (/^https:\/\/[^\s\\]+$/i.test(v) &&
        URL.canParse(v) &&
        !new URL(v).username &&
        !new URL(v).password),
  );
const image = z
  .string()
  .max(240)
  .refine(
    (s) =>
      !s || legacyAlumni.some(i=>i.data.image===s) ||
      (imagePattern.test(s) &&
        (!s.startsWith("v") || people.some((p) => p.portrait === s))),
  );
const date = z.union([z.literal(""), z.iso.datetime()]);
const schema = z
  .object({
    clubStats: z.object({
      enabled: z.boolean(),
      committee: z.number().int().min(0).max(1000000),
      members: z.number().int().min(0).max(1000000),
      events: z.number().int().min(0).max(1000000),
      membersPlus: z.boolean(),
      eventsPlus: z.boolean(),
    }).strict().optional(),
    communityStats: z.object({
      founded: z.number().int().min(1900).max(2100).nullable(),
      followers: z.number().int().min(0).max(100000000),
      globalRank: z.number().int().min(1).max(100000000).nullable(),
      globalCompetition: line,
      nationalRank: z.number().int().min(1).max(100000000).nullable(),
      nationalCompetition: line,
    }).strict().superRefine((v, ctx) => {
      for (const [rank, competition] of [["globalRank", "globalCompetition"], ["nationalRank", "nationalCompetition"]] as const) {
        if (v[rank] !== null && !v[competition]) ctx.addIssue({ code:"custom", path:[competition], message:"Identify the competition for this ranking." });
      }
    }).optional(),
    spotlight: z
      .object({
        enabled: z.boolean(),
        indicator: z.boolean(),
        automatic: z.boolean(),
        order: z.array(slug).max(40),
        timer: z.boolean(),
        seats: z.enum(["exact", "percent", "limited", "hidden"]),
        carousel: z.boolean(),
        interval: z.number().int().min(8).max(120),
        threshold: z.number().int().min(1).max(50),
        closing: z.number().int().min(1).max(168),
        empty: z.boolean(),
        headline: line.min(1),
        description: line.min(1),
        archive: z.boolean(),
      })
      .optional(),
    bn: z.object({
      title: line.optional(), subtitle: line.optional(), highlight: line.optional(),
      summary: text.optional(), body: text.optional(), category: line.optional(),
      footer: text.optional(), action: line.optional(), secondary: line.optional(),
      caption: line.optional(), alt: line.optional(), address: line.optional(),
      tags: line.optional(), questions: text.optional(),
    }).optional(),
    title: line.min(1),
    slug,
    summary: text.optional(),
    category: line.optional(),
    body: text.optional(),
    image: image.optional(),
    caption: line.optional(),
    alt: line.optional(),
    focus: z
      .string()
      .regex(/^(?:100|[0-9]{1,2})% (?:100|[0-9]{1,2})%$/)
      .optional(),
    photoZoom: z.number().int().min(100).max(220).optional(),
    photoPanX: z.number().int().min(-60).max(60).optional(),
    photoPanY: z.number().int().min(-60).max(60).optional(),
    url: link.optional(),
    action: line.optional(),
    tags: line.optional(),
    email: z.union([z.literal(""), z.email().max(254)]).optional(),
    department: line.optional(),
    institution: line.optional(),
    designation: line.optional(),
    alumniOrder: z.number().int().min(0).max(9999).optional(),
    bengali: line.optional(),
    skills: text.optional(),
    interests: text.optional(),
    achievements: text.optional(),
    github: link.optional(),
    linkedin: link.optional(),
    start: date.optional(),
    end: date.optional(),
    highlight: line.optional(),
    subtitle: line.optional(),
    secondary: line.optional(),
    destination: link.optional(),
    hidden: z.boolean().optional(),
    featured: z.boolean().optional(),
    address: line.optional(),
    phone: line.optional(),
    footer: line.optional(),
    menu: line.optional(),
    maintenance: z.boolean().optional(),
    sections: line.optional(),
    questions: text.optional(),
    assignments: z
      .array(
        z.object({
          personId: keySchema,
          role: line.min(1),
          group: z.enum(groups),
          order: z.number().int().min(0).max(9999),
        }),
      )
      .max(180)
      .optional(),
    blocks: z
      .array(
        z
          .object({
            kind: z.enum([
              "heading",
              "paragraph",
              "list",
              "link",
              "faq",
              "image",
            ]),
            text: text.min(1),
            value: text,
            caption: line.optional(),
          })
          .superRefine((b, ctx) => {
            if (
              (b.kind === "link" &&
                (!b.value || !link.safeParse(b.value).success)) ||
              (b.kind === "image" &&
                (!b.value || !image.safeParse(b.value).success))
            )
              ctx.addIssue({
                code: "custom",
                message: "Invalid block destination",
              });
          }),
      )
      .max(50)
      .optional(),
  })
  .strict();
export function validateContent(kind: Kind, input: unknown) {
  const result = schema.safeParse(input);
  if (!result.success)
    throw new Problem(
      "Check " + result.error.issues[0].path.join(".") + " and try again.",
    );
  const d = result.data;
  if ((d.photoZoom!==undefined || d.photoPanX!==undefined || d.photoPanY!==undefined) && !["alumni","people"].includes(kind)) throw new Problem("Photo framing is only available for people and alumni.");
  if (d.image?.startsWith("/alumni/") && kind !== "alumni") throw new Problem("Select an image for this content type.");
  if (kind === "alumni" && !alumniRoles.some(([key]) => key === d.category)) throw new Problem("Choose a former role.");
  if (kind !== "alumni" && d.alumniOrder !== undefined) throw new Problem("Alumni order is only for alumni.");
  if (d.communityStats && kind !== "home") throw new Problem("Community statistics belong to the homepage editor.");
  if (d.clubStats && kind !== "home") throw new Problem("Club statistics belong to the homepage.");
  if (Buffer.byteLength(JSON.stringify(d)) > 48000)
    throw new Problem("This item is too large.");
  if (d.start && d.end && d.start >= d.end)
    throw new Problem("The end must follow the start.");
  if (d.image && !d.alt && kind !== "people")
    throw new Problem("Add an image description.");
  if (kind === "intro" && !Object.hasOwn(pages, d.slug))
    throw new Problem("Unknown page.");
  if (
    kind === "committee" &&
    new Set(d.assignments?.map((a) => a.personId)).size !==
      d.assignments?.length
  )
    throw new Problem("Choose each person only once.");
  if (kind === "people" && !["student", "faculty"].includes(d.category || ""))
    throw new Problem("Choose a profile type.");
  if (kind === "home" && d.sections) {
    const keys = d.sections.split(",").map((v) => v.trim());
    if (
      keys.some((k) => !sections.includes(k)) ||
      new Set(keys).size !== keys.length
    )
      throw new Problem("Check section names and remove duplicates.");
  }
  if (
    kind === "settings" &&
    d.menu &&
    d.menu
      .split(",")
      .some(
        (k) =>
          !["Research", "Gallery", "News", "History", "Membership"].includes(
            k.trim(),
          ),
      )
  )
    throw new Problem("Use valid menu names.");
  if (
    kind === "campaign" &&
    (!d.end || !d.start || (d.questions?.split("\n").length || 0) > 10)
  )
    throw new Problem("Set campaign dates and up to ten questions.");
  return d;
}
