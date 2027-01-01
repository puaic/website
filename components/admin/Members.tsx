"use client";
import { useState } from "react";
import { T, useLanguage } from "@/components/Language";
import { adminRosterSummary } from "@/lib/admin-bangla";
import { useRouter } from "next/navigation";
import {
  columns,
  simpleRosterColumns,
  approvedRosterMaxBytes,
  states,
  type Member,
  type DirectoryEntry,
} from "@/lib/members";

function download(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
async function card(m: Member, qr: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = 720;
  const c = canvas.getContext("2d")!;
  const image = new Image();
  image.src = qr;
  await image.decode();
  c.fillStyle = "#081234";
  c.fillRect(0, 0, 1280, 720);
  c.fillStyle = "#96eaff";
  c.font = "bold 34px sans-serif";
  c.fillText("PRESIDENCY UNIVERSITY AI CLUB", 60, 88);
  c.fillStyle = "white";
  c.font = "bold 52px sans-serif";
  c.fillText(m.full_name, 60, 220, 785);
  c.font = "34px sans-serif";
  [m.member_role, m.department, m.term].forEach((s, i) =>
    c.fillText(s, 60, 300 + i * 58, 780),
  );
  c.drawImage(image, 895, 155);
  c.font = "26px monospace";
  c.fillText(m.code, 60, 553);
  c.fillStyle = "#96eaff";
  c.fillText("Scan to verify current membership", 60, 636);
  canvas.toBlob((b) => {
    if (b) download(b, m.code + ".png");
  });
}
const target = ({ code, revision }: Member) => ({ code, revision });
type Preview = {
  digest: string;
  summary: string;
  preview: (Partial<Member> &
    Pick<Member, "full_name" | "student_id"> & { change: string })[];
};
export function Members({
  pending,
}: {
  pending: { code: string; revision: number; name: string; campaign: string }[];
}) {
  const router = useRouter();
  const {t, lang} = useLanguage();
  const directory = false,
    [q, search] = useState(""),
    [filter, filterBy] = useState("all"),
    [page, show] = useState(0),
    [items, list] = useState<(Member | DirectoryEntry)[]>([]),
    [more, next] = useState(false),
    [loaded, ready] = useState(false),
    [busy, wait] = useState(false),
    [msg, notice] = useState(""),
    [csv, file] = useState(""),
    [legacyImport, setLegacyImport] = useState(false),
    [term, setTerm] = useState(""),
    [importConsent, setImportConsent] = useState(false),
    [allowMissingPhone, setAllowMissingPhone] = useState(true),
    [fillMissingPhone, setFillMissingPhone] = useState(false),
    [plan, preview] = useState<Preview>(),
    [editing, edit] = useState<Member | null>();
  const simple = !directory && !legacyImport;
  const importCommand = () =>
    simple
      ? { action: "importSimple", csv, term, consent: importConsent, allowMissingPhone, fillMissingPhone }
      : { action: "import", csv, directory };
  function clear() {
    ready(false);
    list([]);
    show(0);
    next(false);
    notice("");
    edit(undefined);
  }
  async function run(data: Record<string, unknown>, member?: Member) {
    if (busy) return;
    wait(true);
    notice("");
    try {
      const res = await fetch("/api/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok && data.format) {
        download(await res.blob(), (data.importReady ? "approved-members-import-ready." : "roster.") + data.format);
        notice("Download ready.");
        return;
      }
      const r = await res.json();
      if (!res.ok) {
        notice(r.error || "Unable to complete this action.");
        return;
      }
      if (r.card && member) {
        await card(member, r.qr);
        return;
      }
      if (r.preview) {
        preview(r);
        return;
      }
      if (r.items) {
        list(r.items);
        show(Number(data.page));
        next(r.more);
        ready(true);
        return;
      }
      clear();
      notice(r.message);
      preview(undefined);
      file("");
      router.refresh();
    } catch {
      notice("Could not confirm the result. Refresh before retrying.");
    } finally {
      wait(false);
    }
  }
  const load = (n: number, format?: string) =>
    run({ action: "list", directory, q, filter, page: n, format });
  return (
    <section className="opBox memberDesk">
      <div className="memberHead"><h2><T>{"Member records"}</T></h2><button className="memberPrimary" type="button" disabled={busy} onClick={() => edit(null)}><T>{"Add member"}</T></button></div>
      <fieldset disabled={busy} style={{ border: 0, padding: 0, minWidth: 0 }}>
        {directory ? (
          <p>
            Private directory · Authorized enrollment data only. Importing here
            grants no membership.
          </p>
        ) : (
          <p>
            <T>{"Club members · Approval creates a member record. Student ID lookup shows only active members who consented. Phone is private. Edit the designation if a member holds a committee role."}</T></p>
        )}
        {editing !== undefined && (
          <form
            className="opBox memberEditor"
            key={editing?.code || "new"}
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              void run({
                action: "save",
                target: editing ? target(editing) : undefined,
                data: {
                  ...Object.fromEntries(f),
                  student_id: f.get("student_id") || null,
                  email: f.get("email") || null,
                  phone: f.get("phone") || null,
                  consent: f.has("consent"),
                },
              });
            }}
          >
            <h3><T>{editing ? "Edit or renew membership" : "New member"}</T></h3>
            {(
              [
                ["full_name", "Full name"],
                ["email", "Email (optional legacy)"],
                ["phone", "Phone / WhatsApp"],
                ["student_id", "Student ID"],
                ["department", "Department"],
                ["term", "Membership term"],
                ["member_role", "Club role"],
              ] as const
            )
              .filter(([key]) => key !== "email" || !!editing?.email)
              .map(([key, label]) => (
                <label key={key}>
                  <T>{label}</T>
                  <input
                    name={key}
                    type={
                      key === "email"
                        ? "email"
                        : key === "phone"
                          ? "tel"
                          : "text"
                    }
                    required={
                      !["student_id", "department", "phone", "email"].includes(
                        key,
                      )
                    }
                    defaultValue={
                      editing?.[key] ??
                      (key === "member_role" ? "General Member" : "")
                    }
                  />
                </label>
              ))}
            <label>
              <input
                type="checkbox"
                name="consent"
                defaultChecked={editing?.consent}
              />
              <T>{"Member has explicitly consented to public verification of their name, designation and active status by Student ID, and name, masked ID, department, term, role and status by membership card."}</T></label>
            <p>
              <T>{"To renew, update the term. Reactivate inactive records separately."}</T></p>
            <div className="opButtons">
              <button><T>{"Save member"}</T></button>
              <button type="button" onClick={() => edit(undefined)}>
                <T>{"Cancel"}</T></button>
            </div>
          </form>
        )}
        <form
          className="memberToolbar"
          onSubmit={(e) => {
            e.preventDefault();
            void load(0);
          }}
        >
          <label>
            <T>{"Search by name, email, Student ID or membership ID"}</T><input
              type="search"
              placeholder={t("Name, email or ID")}
              value={q}
              onChange={(e) => {
                clear();
                search(e.target.value);
              }}
            />
          </label>
          {!directory && (
            <label>
              <T>{"Status"}</T><select
                value={filter}
                onChange={(e) => {
                  clear();
                  filterBy(e.target.value);
                }}
              >
                {["all", ...states].map((s) => (
                  <option key={s} value={s}><T>{s}</T></option>
                ))}
              </select>
            </label>
          )}
          <div className="opButtons">
            <button className="memberPrimary"><T>{q ? "Search" : "Show records"}</T></button>
            {["csv", "xlsx"].map((f) => (
              <button type="button" key={f} onClick={() => load(0, f)}>
                <T>Export</T> {f === "csv" ? "CSV" : "Excel"}
              </button>
            ))}
          </div>
        </form>
        {!directory && <div className="opButtons">
          <button type="button" onClick={() => run({ action: "list", directory: false, q: "", filter: "all", page: 0, format: "csv", importReady: true })}><T>{"Download import-ready CSV"}</T></button>
        </div>}
        <details key={String(directory)}>
          <summary>
            <T>Import approved members from CSV</T>
          </summary>
          {!directory && (
            <label>
              <input
                type="checkbox"
                checked={legacyImport}
                onChange={(e) => {
                  setLegacyImport(e.target.checked);
                  preview(undefined);
                  file("");
                }}
              />{" "}
              <T>{"Use full legacy roster format"}</T></label>
          )}
          {simple ? (
            <>
              <p>
                <T>{"Google Sheets: File → Download → Comma-separated values (.csv). Format Student ID and phone columns as plain text before exporting to keep leading zeros. Only import people already approved by the committee; extra columns are ignored."}</T></p>
              <code>{simpleRosterColumns}</code>
              <p>
                <T>{"Student ID, full name and designation are required. Names and phone formatting are cleaned. Duplicate IDs inside the CSV or invalid required fields stop the import. Existing Student IDs are skipped unless you choose to fill missing phones. Conflicting identities are flagged for review."}</T></p>
              <div className="opButtons">
                <button
                  type="button"
                  onClick={() =>
                    download(
                      new Blob([simpleRosterColumns + "\n"], {
                        type: "text/csv;charset=utf-8",
                      }),
                      "puaic-approved-members-template.csv",
                    )
                  }
                >
                  <T>{"Download CSV template"}</T></button>
              </div>
              <label>
                <T>{"Membership term"}</T><input
                  value={term}
                  onChange={(e) => {
                    setTerm(e.target.value);
                    preview(undefined);
                  }}
                  placeholder={t("e.g. Spring 2027")}
                  maxLength={160}
                />
              </label>
              <label>
                <input type="checkbox" checked={allowMissingPhone} onChange={(e) => {
                  setAllowMissingPhone(e.target.checked);
                  preview(undefined);
                }} />{" "}
                <T>{"Allow missing phone numbers (optional for approved members). Blank or absent phone cells are saved as missing; invalid numbers still stop import."}</T></label>
              <label>
                <input type="checkbox" checked={fillMissingPhone} onChange={(e) => {
                  setFillMissingPhone(e.target.checked);
                  preview(undefined);
                }} />{" "}
                <T>{"Fill previously missing phone numbers when the existing Student ID and name match. Other saved fields stay unchanged."}</T></label>
              <label>
                <input
                  type="checkbox"
                  checked={importConsent}
                  onChange={(e) => {
                    setImportConsent(e.target.checked);
                    preview(undefined);
                  }}
                />{" "}
                <T>{"I confirm every new member has explicitly consented to public name/designation/status verification by Student ID and membership-card details. Otherwise imported members stay private."}</T></label>
            </>
          ) : (
            <>
              <p>
                UTF-8 · Up to 100 rows, 48 KB. Use this header and one line per
                person.
              </p>
              <code>
                {columns}
                {!directory && ",term,member_role"}
              </code>
              <p>
                Updates require matching email and Student ID.{" "}
                {!directory &&
                  "New members are active and private. Updates keep status and reset verification consent."}
              </p>
            </>
          )}
          <input
            type="file"
            aria-label="CSV file"
            accept=".csv,text/csv"
            onChange={async (e) => {
              preview(undefined);
              file("");
              const f = e.target.files?.[0];
              if (!f || f.size > (simple ? approvedRosterMaxBytes : 48000))
                return notice(simple ? "Choose an approved roster CSV up to 400 KB." : "Choose a CSV up to 48 KB.");
              file(await f.text());
            }}
          />
          <button
            disabled={!csv || (simple && !term.trim())}
            onClick={() => run(importCommand())}
          >
            <T>{"Preview import"}</T></button>
          {plan && (
            <>
              <p>{adminRosterSummary(plan.summary, lang)}</p>
              {plan.preview.map((m) => (
                <p key={m.student_id || m.email || m.full_name}>
                  <T>{m.change}</T> · {m.full_name}
                  {m.email ? " · " + m.email : ""} · {m.student_id}
                  {m.phone ? " · " + m.phone : ""}
                  {m.department ? " · " + m.department : ""}
                  {m.member_role ? " · " + m.member_role : ""}
                </p>
              ))}
              <button
                onClick={() => {
                  if (
                    !simple ||
                    confirm(t("Confirm these are approved club members? Only new members and explicitly selected missing phones are saved."))
                  )
                    void run({ ...importCommand(), confirm: plan.digest });
                }}
              >
                <T>{"Confirm import"}</T></button>
            </>
          )}
        </details>
        {loaded && !items.length && <p><T>{"No matching records."}</T></p>}
        {!!items.length && (
          <form
            className="memberList"
            key={page}
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget),
                targets = f
                  .getAll("pick")
                  .map((i) => target(items[Number(i)] as Member));
              if (
                targets.length &&
                confirm(
                  "Set " +
                    targets.length +
                    " membership(s) to " +
                    f.get("status") +
                    "?",
                )
              )
                void run({
                  action: "status",
                  targets,
                  status: f.get("status"),
                });
            }}
          >
            {items.map((m, i) => (
              <div
                className="opBox memberRow"
                key={("code" in m ? m.code : m.student_id) + "-" + m.revision}
              >
                <strong>{m.full_name}</strong>
                {m.email ? " · " + m.email : ""}
                <p>
                  {m.student_id} {m.department}
                  {"phone" in m && m.phone ? " · Phone: " + m.phone : ""}
                </p>
                {"code" in m && (
                  <>
                    <label>
                      <input name="pick" type="checkbox" value={i} />
                      <T>{"Select"}</T>{m.full_name} · <span className={"memberState " + m.status}><T>{m.status}</T></span>
                    </label>
                    <p>
                      {m.code} · {m.term} · {m.member_role} ·{" "}
                      <T>{m.consent ? "Verification enabled" : "Private"}</T>
                    </p>
                    <div className="opButtons">
                      <button
                        type="button"
                        onClick={() => {
                          edit(m);
                          document
                            .getElementById("member-start")
                            ?.scrollIntoView();
                        }}
                      >
                        <T>{"Edit / renew"}</T></button>
                      {m.status === "active" && m.consent && (
                        <button
                          type="button"
                          onClick={() =>
                            run({ action: "card", target: target(m) }, m)
                          }
                        >
                          <T>{"Download QR card"}</T></button>
                      )}
                    </div>
                  </>
                )}
              </div>
            ))}
            {!directory && (
              <>
                <label>
                  <T>{"Set selected records to"}</T><select name="status">
                    {states.map((s) => (
                      <option key={s} value={s}><T>{s}</T></option>
                    ))}
                  </select>
                </label>
                <button><T>{"Apply status"}</T></button>
              </>
            )}
            <div className="opButtons">
              {page > 0 && (
                <button type="button" onClick={() => load(page - 1)}>
                  <T>{"Previous"}</T></button>
              )}
              {more && (
                <button type="button" onClick={() => load(page + 1)}>
                  <T>{"Next"}</T></button>
              )}
            </div>
          </form>
        )}
        {!!pending.length && (
          <details>
            <summary><T>{"Approve applications on this page"}</T></summary>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const targets = new FormData(e.currentTarget)
                  .getAll("approve")
                  .map((i) => pending[Number(i)]);
                if (
                  targets.length &&
                  confirm("Approve " + targets.length + " applications?")
                )
                  void run({ action: "approve", targets });
              }}
            >
              {pending.map((p, i) => (
                <label key={p.code}>
                  <input name="approve" type="checkbox" value={i} />
                  {p.name} · {p.campaign}
                </label>
              ))}
              <button><T>{"Approve selected"}</T></button>
            </form>
          </details>
        )}
      </fieldset>
      <p role="status">{busy ? <T>Working…</T> : <T>{adminRosterSummary(msg, lang)}</T>}</p>
    </section>
  );
}
