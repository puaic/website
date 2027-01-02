import { availability, phase, remaining, type ClubEvent } from "./events";
export type Preferences = {
  enabled: boolean;
  indicator: boolean;
  automatic: boolean;
  order: string[];
  timer: boolean;
  seats: "exact" | "percent" | "limited" | "hidden";
  carousel: boolean;
  interval: number;
  threshold: number;
  closing: number;
  empty: boolean;
  headline: string;
  description: string;
  archive: boolean;
};
export const defaults: Preferences = {
  enabled: true,
  indicator: true,
  automatic: true,
  order: [],
  timer: true,
  seats: "exact",
  carousel: true,
  interval: 18,
  threshold: 10,
  closing: 24,
  empty: false,
  headline: "Something exciting is in the works.",
  description:
    "New workshops, competitions and research sessions will be announced here.",
  archive: true,
};
export type Active = Pick<
  ClubEvent,
  | "slug"
  | "title"
  | "category"
  | "start"
  | "end"
  | "opens"
  | "deadline"
  | "venue"
  | "fee"
  | "eligibility"
  | "image"
  | "description"
  | "options"
> & {
  start: string;
  end: string;
  opens: string;
  deadline: string;
  status: string;
  left?: number;
  total?: number;
  percent?: number;
  limited: boolean;
  alt?: string;
};
export type CampaignSpotlight = { title: string; slug: string; start: string; end: string };
export type FeedData = {
  now: number;
  events: Active[];
  campaigns?: CampaignSpotlight[];
  settings: Preferences;
  offline?: boolean;
};
export function eligible(e: ClubEvent, now: number) {
  return !!(
    e.published &&
    e.start &&
    e.end &&
    e.deadline &&
    e.opens &&
    !e.cancelled &&
    !e.archived &&
    !e.options?.completed &&
    Date.parse(e.end) > now &&
    e.options?.state !== "cancelled" &&
    e.options?.state !== "postponed" &&
    e.options?.feature !== "hide"
  );
}
export function selectEvents(
  list: ClubEvent[],
  settings: Preferences,
  now: number,
) {
  if (!settings.enabled) return [];
  const position = (e: ClubEvent) => settings.order.indexOf(e.slug);
  const priority = (e: ClubEvent) =>
    position(e) >= 0
      ? position(e)
      : e.options?.feature === "pin"
        ? 100
        : phase(e, now) === "Ongoing"
          ? 101
          : availability(e, now) === "Registration open"
            ? 102
            : 103;
  const time = (e: ClubEvent) =>
    Date.parse(
      phase(e, now) === "Ongoing"
        ? e.end!
        : availability(e, now) === "Registration open"
          ? e.deadline!
          : e.start!,
    );
  return list
    .filter(
      (e) =>
        eligible(e, now) &&
        (settings.automatic ||
          position(e) >= 0 ||
          e.options?.feature === "pin"),
    )
    .sort(
      (a, b) =>
        priority(a) - priority(b) ||
        time(a) - time(b) ||
        a.slug.localeCompare(b.slug),
    )
    .slice(0, settings.carousel ? 12 : 1);
}
function publicText(s?: string) {
  return /https?:\/\/|pass(?:word|code)|meeting\s*(?:id|code)|zoom\.|meet\.|[?&](?:pwd|token)=/i.test(
    s || "",
  )
    ? undefined
    : s;
}
export function summary(e: ClubEvent, p: Preferences, now: number): Active {
  const left = remaining(e),
    percent =
      left === undefined
        ? undefined
        : Math.min(100, Math.floor(((e.capacity! - left) * 100) / e.capacity!));
  const exact = p.seats === "exact",
    visible = exact || p.seats === "percent";
  const options = e.options;
  return {
    slug: e.slug,
    title: e.title,
    category: e.category,
    description:
      publicText(e.description)?.slice(0, 240) ||
      "See event details for participation information.",
    start: e.start!,
    end: e.end!,
    opens: e.opens!,
    deadline: e.deadline!,
    venue:
      options?.online ||
      /https?:|password|passcode|meeting id|zoom\.|meet\./i.test(e.venue || "")
        ? "Online"
        : e.venue,
    fee: publicText(options?.fee),
    eligibility: publicText(options?.eligibility),
    image: options?.poster,
    alt: options?.alt,
    options: {
      team: options?.team,
      waitlist: options?.waitlist,
      unlimited: options?.unlimited, seriesPeriod: options?.seriesPeriod,
    },
    status: availability(e, now),
    left: exact ? left : undefined,
    total: exact && left !== undefined ? e.capacity : undefined,
    percent: visible ? percent : undefined,
    limited:
      p.seats !== "hidden" &&
      left !== undefined &&
      left > 0 &&
      left * 100 <= e.capacity! * p.threshold,
  };
}
export function clock(e: Active, now: number, p: Preferences) {
  const start = Date.parse(e.start),
    end = Date.parse(e.end),
    opens = Date.parse(e.opens),
    deadline = Date.parse(e.deadline),
    live = now >= start && now < end;
  const status =
    now >= end || now >= deadline ? "Registration closed" : e.status;
  const open = status === "Registration open" && now >= opens && now < deadline;
  const waiting = status === "Opening soon" && now < opens;
  const target = live ? end : waiting ? opens : open ? deadline : start;
  return {
    live,
    status,
    open,
    closing: open && deadline - now <= p.closing * 3600000,
    target,
    label: live
      ? "Event ends in"
      : waiting
        ? "Registration opens in"
        : open
          ? "Registration closes in"
          : "Event starts in",
    expired: now >= end,
  };
}
