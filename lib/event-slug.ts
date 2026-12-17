export function eventSlug(title: string, taken: ReadonlySet<string>) {
  const text = title.trim().normalize("NFKD").toLowerCase();
  if (!text) return "";
  let base = text
    .replace(/\p{M}/gu, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  if (!/[a-z]/.test(base)) {
    // Keep non-Latin titles stable within the existing ASCII route format.
    let hash = 2166136261;
    for (const ch of text) hash = Math.imul(hash ^ ch.codePointAt(0)!, 16777619);
    base = "event-" + (hash >>> 0).toString(36);
  }
  for (let n = 1; ; n++) {
    const suffix = n === 1 ? "" : "-" + n;
    const slug = base.slice(0, 90 - suffix.length).replace(/-$/, "") + suffix;
    if (!taken.has(slug)) return slug;
  }
}
