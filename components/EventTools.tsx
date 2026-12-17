"use client";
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
  const [query, search] = useState(""),
    [category, choose] = useState("All categories"),
    [status, filter] = useState(past ? "Past" : "All events");
  const matches = items.filter(
    (e) =>
      (status === "All events" ||
        status === phase(e) ||
        status === availability(e)) &&
      (category === "All categories" || category === e.category) &&
      (e.title + " " + e.description + " " + e.category)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <div className="filters">
        <label>
          Search events
          <input
            type="search"
            value={query}
            onChange={(e) => search(e.target.value)}
            placeholder="Title or topic"
          />
        </label>
        <label>
          Category
          <select value={category} onChange={(e) => choose(e.target.value)}>
            {["All categories", ...new Set(items.map((e) => e.category))].map(
              (c) => (
                <option key={c}>{c}</option>
              ),
            )}
          </select>
        </label>
        <label>
          Status
          <select value={status} onChange={(e) => filter(e.target.value)}>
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
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>
      <div aria-live="polite">
        {!matches.length && (
          <div className="notice">
            No matching events.{" "}
            <button
              className="textLink"
              onClick={() => {
                search("");
                filter("All events");
                choose("All categories");
              }}
            >
              Clear filters
            </button>
          </div>
        )}
        {["Ongoing", "Upcoming", "Past", "Cancelled", "Postponed"].map(
          (group) => {
            const rows = matches.filter((e) => phase(e) === group);
            return rows.length ? (
              <section key={group}>
                <h2>{group === "Past" ? "Event archive" : group}</h2>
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
          {label}
        </button>
        {(!url || url.startsWith("/events/")) && (
          <button className="textLink" onClick={() => copy(true)}>
            <Share2 size={17} />
            Share
          </button>
        )}
      </div>
      <span role="status">{message}</span>
    </>
  );
}
