export const modules = {
  home: "Homepage",
  settings: "Website settings",
  intro: "Page introductions",
  people: "People",
  alumni: "Alumni",
  committee: "Committees",
  news: "News & notices",
  projects: "Projects",
  research: "Research",
  gallery: "Gallery",
  pages: "Custom pages",
  campaign: "Membership campaigns",
  event: "Event features",
} as const;
export type Kind = keyof typeof modules;
export type Assignment = {
  personId: string;
  role: string;
  group: string;
  order: number;
};
export type Block = {
  caption?: string;
  kind: "heading" | "paragraph" | "list" | "link" | "faq" | "image";
  text: string;
  value: string;
};
export const bilingualFields = ["title","subtitle","highlight","summary","body","category","footer","action","secondary","caption","alt","address","tags","questions"] as const;
export type BilingualField = typeof bilingualFields[number];
export type Content = {
  bn?: Partial<Record<BilingualField, string>>;
  spotlight?: import("./spotlight").Preferences;
  clubStats?: import("./club-stats").ClubStatistics;
  communityStats?: import("./community-stats").CommunityStatistics;
  title: string;
  slug: string;
  summary?: string;
  category?: string;
  body?: string;
  image?: string;
  caption?: string;
  alt?: string;
  focus?: string;
  photoZoom?: number;
  photoPanX?: number;
  photoPanY?: number;
  url?: string;
  action?: string;
  tags?: string;
  email?: string;
  department?: string;
  institution?: string;
  designation?: string;
  alumniOrder?: number;
  bengali?: string;
  skills?: string;
  interests?: string;
  achievements?: string;
  github?: string;
  linkedin?: string;
  start?: string;
  end?: string;
  assignments?: Assignment[];
  blocks?: Block[];
  highlight?: string;
  subtitle?: string;
  secondary?: string;
  destination?: string;
  hidden?: boolean;
  featured?: boolean;
  address?: string;
  phone?: string;
  footer?: string;
  menu?: string;
  maintenance?: boolean;
  sections?: string;
  questions?: string;
};
export type Entry = {
  id: string;
  kind: Kind;
  version: number;
  live: number | null;
  deleted: boolean;
  data: Content;
};
export type Publication = Pick<Entry, "id" | "kind" | "data">;
export const publicPath = (kind: Kind, slug: string) => {
  if (kind === "people") return "/people/" + slug;
  if (kind === "intro") return "/" + slug;
  if (kind === "committee") return "/people";
  if (kind === "alumni") return "/alumni";
  if (kind === "home" || kind === "settings") return "/";
  if (kind === "campaign") return "/membership";
  if (kind === "event") return "/events/" + slug;
  return "/" + kind + "/" + slug;
};
export const sections = [
  "about",
  "areas",
  "events",
  "projects",
  "research",
  "gallery",
  "people",
  "news",
  "membership",
];
// Retired website sections remain in storage for archival recovery only.
export const isRetiredPage = (page: string) => ["research", "history"].includes(page.toLowerCase());
export const isRetiredContent = (kind: Kind, slug: string) =>
  kind === "research" || (kind === "intro" && isRetiredPage(slug));
export const publicSections = sections.filter(k => k !== "news" && !isRetiredPage(k));
export function visible(data: Content, now = Date.now()) {
  return (
    (!data.start || Date.parse(data.start) <= now) &&
    (!data.end || Date.parse(data.end) > now)
  );
}
export const imagePattern =
  /^(?:\/titanic\.jpg|v\d+\/puaic\/(?:advisory|committee\/2026-2027)\/[a-z0-9-]+\.(?:png|jpg)|\/api\/media\/[a-f0-9-]{36})$/;
export function references(d: Content) {
  return [
    d.image,
    ...(d.blocks || []).filter((b) => b.kind === "image").map((b) => b.value),
  ].filter((v): v is string => !!v);
}
