"use client";
import { useState } from "react";
import { directory, groups, currentTerm, type Profile } from "@/lib/people";
import { Monogram } from "../Monogram";
import { Academic } from "../Directory";
const empty: Profile = {
  id: "draft",
  personId: "draft",
  slug: "",
  fullName: "",
  profileType: "student",
  category: groups[3],
  clubRole: "",
  committeeTerm: currentTerm,
  displayOrder: 0,
  isPublished: false,
  isCurrent: true,
};
export function PeopleStudio() {
  const [rows, set] = useState(directory),
    [index, select] = useState(-1),
    [draft, edit] = useState(empty),
    [query, search] = useState("");
  function update(value: Partial<Profile>) {
    edit({ ...draft, ...value });
  }
  function field(
    k:
      | "fullName"
      | "slug"
      | "clubRole"
      | "committeeTerm"
      | "academicDesignation"
      | "academicProgram"
      | "department"
      | "institution"
      | "biography"
      | "imagePosition",
    label: string,
  ) {
    return (
      <label key={k}>
        {label}
        <input
          value={draft[k] || ""}
          onChange={(e) => update({ [k]: e.target.value })}
        />
      </label>
    );
  }
  const duplicate = rows.some(
    (p, i) => i !== index && p.slug === draft.slug && p.id !== draft.id,
  );
  return (
    <>
      <div className="between">
        <h2>People and appointments</h2>
        <button
          className="btn"
          onClick={() => {
            select(rows.length);
            const id = crypto.randomUUID();
            edit({ ...empty, id, personId: id });
          }}
        >
          Add person
        </button>
      </div>
      {index >= 0 ? (
        <div className="panel">
          <p>
            Preview only. Use invented edits. Refreshing clears all changes.
          </p>
          <div className="person">
            <Monogram person={draft} />
            <div>
              <small>
                {draft.clubRole} · {draft.committeeTerm}
              </small>
              <h3>{draft.fullName || "New profile"}</h3>
              <Academic p={draft} />
              <p>{draft.biography}</p>
            </div>
          </div>
          <div className="fields">
            {field("fullName", "Public name")}
            {field("slug", "Unique slug")}
            <label>
              Profile type
              <select
                value={draft.profileType}
                onChange={(e) =>
                  update({
                    profileType: e.target.value as Profile["profileType"],
                  })
                }
              >
                <option>student</option>
                <option>faculty</option>
              </select>
            </label>
            <label>
              Group
              <select
                value={draft.category}
                onChange={(e) =>
                  update({ category: e.target.value as Profile["category"] })
                }
              >
                {groups.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </label>
            {field("clubRole", "Role")}
            {field("committeeTerm", "Term")}
            <label>
              Display order
              <input
                type="number"
                min={0}
                value={draft.displayOrder}
                onChange={(e) =>
                  update({ displayOrder: Number(e.target.value) })
                }
              />
            </label>
            {field("department", "Department")}
            {field("academicDesignation", "Academic designation")}
            {field("institution", "Institution")}
            {field("academicProgram", "Academic program")}
            {field("biography", "Biography")}
            <label>
              Local portrait preview
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (
                    !file ||
                    file.size > 5000000 ||
                    !["image/png", "image/jpeg", "image/webp"].includes(
                      file.type,
                    )
                  )
                    return;
                  const reader = new FileReader();
                  reader.onload = () =>
                    edit((v) => ({ ...v, portrait: String(reader.result) }));
                  reader.readAsDataURL(file);
                }}
              />
            </label>
            {field("imagePosition", "Portrait position (e.g. 50% 35%)")}
          </div>
          <label>
            Technical skills (comma separated)
            <input
              value={draft.technicalSkills?.Other?.join(",") || ""}
              onChange={(e) =>
                update({
                  technicalSkills: {
                    ...draft.technicalSkills,
                    Other: e.target.value.split(","),
                  },
                })
              }
            />
          </label>
          {(
            [
              "researchActivities",
              "achievements",
              "education",
              "researchInterests",
            ] as const
          ).map((k) => (
            <label key={k}>
              {k.replace(/[A-Z]/g, (c) => " " + c.toLowerCase())}
              <textarea
                value={draft[k]?.join("\n") || ""}
                onChange={(e) => update({ [k]: e.target.value.split("\n") })}
              />
            </label>
          ))}
          <label>
            Publications, one title per line
            <textarea
              value={draft.publications?.map((v) => v.title).join("\n") || ""}
              onChange={(e) =>
                update({
                  publications: e.target.value
                    .split("\n")
                    .map((title) => ({ title })),
                })
              }
            />
          </label>
          <label>
            Professional links, one label | URL per line
            <textarea
              defaultValue={draft.socialLinks
                ?.map((v) => v.label + "|" + v.url)
                .join("\n")}
              onChange={(e) =>
                update({
                  socialLinks: e.target.value.split("\n").map((line) => {
                    const [label, url] = line.split("|");
                    return { label, url };
                  }),
                })
              }
            />
          </label>
          <label>
            <input
              type="checkbox"
              checked={draft.isPublished}
              onChange={() => update({ isPublished: !draft.isPublished })}
            />{" "}
            Published in preview
          </label>
          <label>
            <input
              type="checkbox"
              checked={!draft.isCurrent}
              onChange={() => update({ isCurrent: !draft.isCurrent })}
            />{" "}
            Archive appointment
          </label>
          {duplicate && <p role="alert">Choose a unique slug.</p>}
          <div className="actions">
            <button
              className="btn"
              disabled={
                duplicate ||
                !draft.fullName.trim() ||
                !draft.clubRole.trim() ||
                !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(draft.slug)
              }
              onClick={() => {
                const next = [...rows];
                next[index] = draft;
                set(
                  next.sort(
                    (a, b) =>
                      groups.indexOf(a.category) - groups.indexOf(b.category) ||
                      a.displayOrder - b.displayOrder,
                  ),
                );
                select(-1);
              }}
            >
              Apply local preview
            </button>
            <button onClick={() => select(-1)}>Cancel</button>
          </div>
        </div>
      ) : (
        <>
          <label>
            Find a person
            <input type="search" onChange={(e) => search(e.target.value)} />
          </label>
          {rows.map(
            (p, i) =>
              p.fullName.toLowerCase().includes(query.toLowerCase()) && (
                <div key={i} className="record">
                  <strong>{p.fullName}</strong>
                  <span>
                    {p.clubRole} · {p.committeeTerm}
                  </span>
                  <span>
                    {!p.isPublished
                      ? "Hidden"
                      : p.isCurrent
                        ? "Current"
                        : "Archived"}
                  </span>
                  <button
                    onClick={() => {
                      edit(p);
                      select(i);
                    }}
                  >
                    Edit
                  </button>
                </div>
              ),
          )}
        </>
      )}
    </>
  );
}
