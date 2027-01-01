"use client";
import { T, useLanguage } from "@/components/Language";
import { useState } from "react";
import { Copy, Share2 } from "lucide-react";
import { availability, phase, type ClubEvent } from "@/lib/events";
import { EventRow } from "./Sections";
export function EventBrowser({
  items,
  past,
}: {
  items: ClubEvent[];
  past: boolean;
}) {
  const {t} = useLanguage();
  const [query, search] = useState(""),
    [category, choose] = useState("All categories"),
    [status, filter] = useState(past ? "Past" : "All events");
  const matches = items.filter(
    (e) =>
      (status === "All events" ||
        status === phase(e) ||
        status === availability(e)) &&
      (category === "All categories" || category === e.category) &&
      (e.title + " " + e.description + " " + e.category + " " + t(e.title) + " " + t(e.description) + " " + t(e.category))
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <div className="filters">
        <label><T>
          Search events
          </T><input
            type="search"
            value={query}
            onChange={(e) => search(e.target.value)}
            placeholder={t("Title or topic")}
          />
        </label>
        <label><T>
          Category
          </T><select value={category} onChange={(e) => choose(e.target.value)}>
            {["All categories", ...new Set(items.map((e) => e.category))].map(
              (c) => (
                <option key={c} value={c}><T>{c}</T></option>
              ),
            )}
          </select>
        </label>
        <label><T>
          Status
          </T><select value={status} onChange={(e) => filter(e.target.value)}>
            {[
              "All events",
              "Upcoming",
              "Ongoing",
              "Past",
              "Cancelled",
              "Postponed",
              "Registration paused",
              "Registration open",
              "Opening soon",
              "Fully booked",
              "Registration closed",
            ].map((s) => (
              <option key={s} value={s}><T>{s}</T></option>
            ))}
          </select>
        </label>
      </div>
      <div aria-live="polite">
        {!matches.length && (
          <div className="notice"><T>
            No matching events.</T><T>{" "}</T>
            <button
              className="textLink"
              onClick={() => {
                search("");
                filter("All events");
                choose("All categories");
              }}
            ><T>
              Clear filters
            </T></button>
          </div>
        )}
        {["Ongoing", "Upcoming", "Past", "Cancelled", "Postponed"].map(
          (group) => {
            const rows = matches.filter((e) => phase(e) === group);
            return rows.length ? (
              <section key={group}>
                <h2><T>{group === "Past" ? "Event archive" : group}</T></h2>
                {rows.map((e) => (
                  <EventRow key={e.slug} event={e} />
                ))}
              </section>
            ) : null;
          },
        )}
      </div>
    </>
  );
}
export function Share({
  url,
  label = "Copy event link",
}: {
  url?: string;
  label?: string;
}) {
  const [message, set] = useState("");
  async function copy(share = false) {
    const link = url ? new URL(url, location.origin).href : location.href;
    try {
      if (share && navigator.share)
        await navigator.share({ url: link, title: document.title });
      else {
        await navigator.clipboard.writeText(link);
        set(share ? "Sharing unavailable. Link copied." : "Link copied.");
      }
    } catch (error) {
      set(
        error instanceof DOMException && error.name === "AbortError"
          ? ""
          : link,
      );
    }
  }
  return (
    <>
      <div className="actions">
        <button className="textLink" onClick={() => copy()}>
          <Copy size={17} />
          <T>{label}</T>
        </button>
        {(!url || url.startsWith("/events/")) && (
          <button className="textLink" onClick={() => copy(true)}>
            <Share2 size={17} /><T>
            Share
          </T></button>
        )}
      </div>
      <span role="status"><T>{message}</T></span>
    </>
  );
}
