"use client";
import { T } from "@/components/Language";
import { useState } from "react";
import { defaults, summary, type Preferences } from "@/lib/spotlight";
import { Spotlight, SpotlightProvider } from "../Spotlight";
import type { ClubEvent } from "@/lib/events";
export function SpotlightSettings({
  value: p = defaults,
  events,
  onChange,
}: {
  value?: Preferences;
  events: ClubEvent[];
  onChange: (v: Preferences) => void;
}) {
  const patch = (v: Partial<Preferences>) => onChange({ ...p, ...v });
  const [slug, choose] = useState(""),
    [state, set] = useState("open"),
    [mobile, size] = useState(false);
  const selected = events.find((e) => e.slug === slug) || events[0];
  const now = Date.UTC(2030, 0, 1);
  const at = (hours: number) => new Date(now + hours * 3600000).toISOString();
  const sample = selected
    ? {
        ...selected,
        options: { ...selected.options, state: "scheduled" as const },
        published: true,
        open: true,
        archived: false,
        capacity: 50,
        booked: state === "full" ? 50 : state === "limited" ? 49 : 20,
        opens: at(state === "before" ? 1 : -1),
        deadline: at(["closed", "live"].includes(state) ? -0.5 : 4),
        start: at(state === "live" ? -0.25 : 8),
        end: at(10),
      }
    : null;
  return (
    <section>
      <h2><T>{"Homepage Event Spotlight"}</T></h2>
      {(
        [
          ["enabled", "Enable spotlight"],
          ["indicator", "Compact hero indicator"],
          ["automatic", "Include eligible events automatically"],
          ["timer", "Show countdown"],
          ["carousel", "Show multiple events"],
          ["empty", "Show empty state"],
          ["archive", "Link to past events"],
        ] as const
      ).map(([k, text]) => (
        <label key={k}>
          <span>
            <input
              type="checkbox"
              checked={p[k]}
              onChange={(e) => patch({ [k]: e.target.checked })}
            />{" "}
            {text}
          </span>
        </label>
      ))}
      <label>
        <T>{"Seat information"}</T><select
          value={p.seats}
          onChange={(e) =>
            patch({ seats: e.target.value as Preferences["seats"] })
          }
        >
          {["exact", "percent", "limited", "hidden"].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      {(
        [
          ["interval", "Rotation seconds (8–120)"],
          ["threshold", "Limited seats % (1–50)"],
          ["closing", "Closing soon hours (1–168)"],
        ] as const
      ).map(([key, label]) => (
        <label key={key}>
          {label}
          <input
            type="number"
            value={p[key]}
            onChange={(e) => patch({ [key]: Number(e.target.value) })}
          />
        </label>
      ))}
      {p.empty && (
        <>
          <label>
            <T>{"Empty headline"}</T><input
              value={p.headline}
              onChange={(e) => patch({ headline: e.target.value })}
            />
          </label>
          <label>
            <T>{"Empty text"}</T><textarea
              value={p.description}
              onChange={(e) => patch({ description: e.target.value })}
            />
          </label>
        </>
      )}
      <h3><T>{"Priority order"}</T></h3>
      <p>
        Pin active events below. Set each poster in the event editor. Hidden
        events stay hidden.
      </p>
      {p.order.map((id, i) => (
        <div key={id} className="opButtons">
          {events.find((e) => e.slug === id)?.title || id}
          <button
            disabled={!i}
            onClick={() => {
              const order = [...p.order];
              order.splice(i, 1);
              order.splice(i - 1, 0, id);
              patch({ order });
            }}
          >
            <T>{"Move up"}</T></button>
          <button
            onClick={() => patch({ order: p.order.filter((v) => v !== id) })}
          >
            <T>{"Unpin"}</T></button>
        </div>
      ))}
      <label>
        <T>{"Pin an event"}</T><select
          value=""
          onChange={(e) =>
            e.target.value && patch({ order: [...p.order, e.target.value] })
          }
        >
          <option value=""><T>{"Choose an event"}</T></option>
          {events
            .filter((e) => !p.order.includes(e.slug))
            .map((e) => (
              <option key={e.slug} value={e.slug}>
                {e.title}
              </option>
            ))}
        </select>
      </label>
      <button onClick={() => onChange(defaults)}>
        <T>{"Restore spotlight defaults"}</T></button>
      {sample && (
        <details>
          <summary>
            Simulate event · private, illustrative times and seats
          </summary>
          <label>
            <T>{"Event"}</T><select
              value={selected.slug}
              onChange={(e) => choose(e.target.value)}
            >
              {events.map((e) => (
                <option key={e.slug} value={e.slug}>
                  {e.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            <T>{"Simulation"}</T><select value={state} onChange={(e) => set(e.target.value)}>
              {["before", "open", "limited", "full", "closed", "live"].map(
                (s) => (
                  <option key={s}>{s}</option>
                ),
              )}
            </select>
          </label>
          <button onClick={() => size(!mobile)}>
            {mobile ? "Desktop" : "Mobile"} width
          </button>
          <div
            className="simulation"
            style={{
              width: mobile ? 390 : 1280,
              maxWidth: "100%",
              containerType: "inline-size",
            }}
          >
            <SpotlightProvider
              key={state + slug}
              preview
              initial={{ now, settings: p, events: [summary(sample, p, now)] }}
            >
              <Spotlight />
            </SpotlightProvider>
          </div>
        </details>
      )}
    </section>
  );
}
