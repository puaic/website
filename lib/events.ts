
export type Field = {
  id: string;
  label: string;
  kind:
    | "text"
    | "textarea"
    | "email"
    | "tel"
    | "number"
    | "select"
    | "radio"
    | "checkboxes"
    | "date"
    | "url"
    | "consent";
  required?: boolean;
  description?: string;
  options?: string[];
  min?: number;
  max?: number;
};
export type EventSessionTheme = "electronics" | "programming" | "learning" | "models" | "innovation" | "general";
export type EventSession = {
  id: string;
  capacity: number;
  fee: number;
  title: string;
  summary: string;
  practice?: string;
  tools?: string;
  theme: EventSessionTheme;
  minutes: number;
  date?: string;
  image?: string;
  alt?: string;
};
export type EventOptions = {
  sessions?: EventSession[];
  seriesPeriod?: string;
  seriesLearning?: string;
  seriesBundleFee?: number;
  removed?: boolean;
  completed?: boolean;
  feature?: "auto" | "pin" | "hide";
  state?: "scheduled" | "paused" | "cancelled" | "postponed";
  team?: boolean;
  unlimited?: boolean;
  online?: boolean;
  waitlist?: boolean;
  fee?: string;
  eligibility?: string;
  poster?: string;
  alt?: string;
};
export type ClubEvent = {
  sessionBooked?: Record<string, number>;
  options?: EventOptions;
  slug: string;
  title: string;
  category: string;
  description: string;
  year: number;
  start?: string;
  end?: string;
  venue?: string;
  image?: string;
  published: boolean;
  archived?: boolean;
  cancelled?: boolean;
  open?: boolean;
  opens?: string;
  deadline?: string;
  capacity?: number;
  booked?: number;
  speakers?: string[];
  eligibility?: string;
  fee?: string;
  requirements?: string;
  schedule?: string[];
  faq?: [string, string][];
  notice?: string;
  form?: { version: number; fields: Field[] };
};
export const events: ClubEvent[] = [
  {
    slug: "ai-horizons",
    year: 2025,
    start: "2025-02-02T03:00:00Z",
    venue: "Presidency University",
    title: "AI Horizons: Join the Future of Innovation",
    category: "Announcement",
    description:
      "The club announced AI Horizons for 2 February at Presidency University. This is an archived announcement, not an upcoming event.",

    published: true,
    archived: true,
  },
  {
    slug: "titanic",
    year: 2024,
    title: "Titanic: Machine Learning from Disaster",
    category: "Hackathon",
    description:
      "Students from across Presidency University explored a prediction problem using historical passenger data. Could a model estimate who survived the sinking of the Titanic?",
    image: "/titanic.jpg",
    published: true,
    archived: true,
  },
  {
    slug: "first-ai-workshop",
    year: 2023,
    title: "AI workshop",
    category: "Workshop",
    description:
      "More than 50 participants came together for a workshop on artificial intelligence, recorded as the first in the club archive.",
    published: true,
    archived: true,
  },
];
export function phase(e: ClubEvent, now = Date.now()) {
  if (e.options?.completed) return "Past";
  if (e.cancelled || e.options?.state === "cancelled") return "Cancelled";
  if (e.options?.state === "postponed") return "Postponed";
  if (e.archived || (e.end && Date.parse(e.end) <= now)) return "Past";
  if (e.start && Date.parse(e.start) <= now) return e.end ? "Ongoing" : "Past";
  return "Upcoming";
}
export function remaining(e: ClubEvent) {
  if(e.options?.sessions?.length)return e.options.sessions.reduce((sum,s)=>sum+Math.max(0,s.capacity-(e.sessionBooked?.[s.id]||0)),0);
  return e.options?.unlimited || e.capacity == null
    ? undefined
    : Math.max(0, e.capacity - (e.booked ?? 0));
}
export function availability(e: ClubEvent, now = Date.now()) {
  const state = phase(e, now);
  if (state === "Cancelled" || state === "Postponed") return state;
  if (state === "Past") return "Registration closed";
  if (e.options?.state === "paused") return "Registration paused";
  if (!e.published || !e.open || (e.deadline && Date.parse(e.deadline) <= now))
    return "Registration closed";
  if (e.opens && Date.parse(e.opens) > now) return "Opening soon";
  if (remaining(e) === 0) return "Fully booked";
  return "Registration open";
}
export function date(utc?: string, year?: number) {
  return utc
    ? new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Dhaka",
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(utc)) + " (Dhaka)"
    : String(year);
}
export function bySlug(slug: string) {
  return events.find((e) => e.slug === slug && e.published);
}
export function validate(field: Field, values: string[]) {
  const value = values[0]?.trim() || "";
  if (!value) return field.required ? "This field is required." : "";
  if (field.options && values.some((v) => !field.options?.includes(v)))
    return "Choose a listed option.";
  if (field.kind === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value))
    return "Enter a valid email address.";
  if (
    field.kind === "tel" &&
    (!/^\+?[\d ()-]{7,20}$/.test(value) || value.replace(/\D/g, "").length < 7)
  )
    return "Enter a valid phone number.";
  if (
    field.kind === "date" &&
    (!/^\d{4}-\d{2}-\d{2}$/.test(value) ||
      !Number.isFinite(Date.parse(value)) ||
      new Date(value).toISOString().slice(0, 10) !== value)
  )
    return "Enter a valid date.";
  if (
    field.kind === "url" &&
    (!URL.canParse(value) || !/^https?:\/\/\S+/.test(value))
  )
    return "Use an http or https URL.";
  const n = field.kind === "number" ? Number(value) : value.length;
  if (!Number.isFinite(n)) return "Enter a number.";
  if (field.min != null && n < field.min)
    return (
      "Minimum: " + field.min + (field.kind === "number" ? "" : " characters")
    );
  if (field.max != null && n > field.max)
    return (
      "Maximum: " + field.max + (field.kind === "number" ? "" : " characters")
    );
  return "";
}
