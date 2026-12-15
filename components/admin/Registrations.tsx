"use client";
import { useState } from "react";
import { samples } from "@/lib/demo";
import { date } from "@/lib/events";
export function Registrations() {
  const [rows, set] = useState(samples),
    [query, search] = useState(""),
    [filters, filter] = useState<Record<string, string>>({});
  const filtered = rows.filter(
    (r) =>
      [r.name, r.student, r.email]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      Object.entries(filters).every(
        ([k, v]) => !v || r[k as keyof typeof r] === v,
      ),
  );
  return (
    <>
      <label>
        Find a participant
        <input
          type="search"
          placeholder="Name, email or student ID"
          onChange={(e) => search(e.target.value)}
        />
      </label>
      <div className="fields">
        {(["department", "batch", "status"] as const).map((k) => (
          <label key={k}>
            {k}
            <select
              onChange={(e) => filter({ ...filters, [k]: e.target.value })}
            >
              <option value="">All</option>
              {[...new Set([...samples, ...rows].map((s) => s[k]))].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <div className="between">
        <span>{filtered.length} sample responses</span>
        <button disabled>CSV export · Backend required</button>
      </div>
      {filtered.map((r) => (
        <details key={r.id} className="panel">
          <summary>
            {r.name} · {r.status} · {r.student}
          </summary>
          <p>
            {r.email} · {date(r.submitted)}
          </p>
          <dl>
            {(
              [
                "department",
                "batch",
                "level",
                "area",
                "goal",
                "consent",
              ] as const
            ).map((k) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{String(r[k])}</dd>
              </div>
            ))}
          </dl>
          <div className="actions">
            {["Approved", "Rejected"].map((s) => (
              <button
                className="btn compact"
                key={s}
                onClick={() => {
                  if (confirm("Mark sample as " + s + "?"))
                    set(rows.map((v) => (v === r ? { ...v, status: s } : v)));
                }}
              >
                {s === "Approved" ? "Approve" : "Reject"}
              </button>
            ))}
            <label>
              <input
                type="checkbox"
                checked={r.attendance}
                onChange={() =>
                  set(
                    rows.map((v) =>
                      v === r ? { ...v, attendance: !v.attendance } : v,
                    ),
                  )
                }
              />{" "}
              Attended
            </label>
          </div>
        </details>
      ))}
    </>
  );
}
