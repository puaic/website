"use client";
import { T, useLanguage } from "@/components/Language";
import { useState } from "react";
import { rememberSubmission } from "./AppliedStatus";
import { validate, type Field, type EventSession } from "@/lib/events";
import { SESSION_FIELD, FEE_FIELD, sessionOption, sessionLeft, seriesFee } from "@/lib/event-series";
const states: Record<string, string> = {
  "Opening soon":
    "Registration has not started. Check the opening time on the event page.",
  "Registration closed": "The registration deadline has passed.",
  Cancelled: "This event was cancelled. Registration is unavailable.",
  "Fully booked": "All places have been filled.",
  Duplicate:
    "This email or student ID already has a registration for this event.",
  "Service unavailable":
    "The server could not save your response. Try again later.",
};
export function Registration({
  fields,
  target,
  deadlineBanner,
  series,
}: {
  fields: Field[];
  target?: { slug: string; version: number; waitlist?: boolean };
  deadlineBanner?: React.ReactNode;
  series?:{sessions:EventSession[];booked?:Record<string,number>;bundle?:number};
}) {
  const {t} = useLanguage();
  const [picked,setPicked]=useState<string[]>([]);
  const [pending, setPending] = useState(false),
    [reference, confirm] = useState("");
  const [state, choose] = useState("Form");
  const [errors, setErrors] = useState<Record<string, string>>({}),
    [message, setMessage] = useState(""),
    [count, progress] = useState(0);
  function values(form: HTMLFormElement) {
    const data = new FormData(form);
    return fields.map((f) => data.getAll(f.id).map(String));
  }
  if (reference)
    return (
      <section className="panel" role="status">
        <h2>
          <T>{target?.waitlist
            ? "Waitlist entry received · no seat reserved"
            : "Registration received"}</T>
        </h2>
        <p><T>
          Save your reference </T><strong><T>{reference}</T></strong><T>. Your request is
          pending review. Attendance is confirmed only after approval.
        </T></p>
      </section>
    );
  return (
    <div>
      <T>{target ? (
        <div className="notice">
          <strong><T>How we use your details</T></strong>
          <p><T>
            Authorized PUAIC organizers use your answers to review eligibility,
            manage attendance and contact you about this event. For a correction
            or deletion request, email</T><T>{" "}</T>
            <a href="mailto:puaic@pu.edu.bd"><T>puaic@pu.edu.bd</T></a><T>. This form does
            not apply for club membership.
          </T></p>
        </div>
      ) : (
        <>
          <div className="notice demo"><T>
            Development preview only. Use fictional values. Nothing is sent or
            saved.
          </T></div>
          <label><T>
            Preview state
            </T><select value={state} onChange={(e) => choose(e.target.value)}>
              {["Form", ...Object.keys(states)].map((s) => (
                <option key={s} value={s}><T>{s}</T></option>
              ))}
            </select>
          </label>
          {state !== "Form" && (
            <div className="notice" role="status">
              <T>{states[state]}</T>
            </div>
          )}
        </>
      )}</T>
      <div className={deadlineBanner ? "eventApplicationCard" : undefined}>
      {deadlineBanner}
      <form
        hidden={state !== "Form"}
        method="dialog"
        className="panel"
        noValidate
        autoComplete="off"
        onChange={(e) => {
          progress(
            values(e.currentTarget).filter((v) => v.some((s) => s.trim()))
              .length,
          );
          setMessage("");
          const id = e.target.getAttribute("name") || "";
          setErrors((prev) => ({ ...prev, [id]: "" }));
        }}
        onSubmit={async (e) => {
          e.preventDefault();
          if (pending) return;
          const form = e.currentTarget,
            entries = values(form),
            issues: Record<string, string> = {};
          fields.forEach((f, i) => {
            const err = validate(f, entries[i]);
            if (err) issues[f.id] = err;
          });
          setErrors(issues);
          const first = Object.keys(issues)[0];
          if (!first && target) {
            setPending(true);
            setMessage("Submitting your registration…");
            try {
              const response = await fetch("/api/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  ...target,
                  answers: Object.fromEntries(
                    fields.map((f, i) => [f.id, entries[i]]),
                  ),
                }),
              });
              const result = await response.json();
              if (
                response.status === 201 &&
                /^[0-9A-F]{24}$/.test(result.reference)
              ) {
                confirm(result.reference);
                rememberSubmission("event",target.slug);
                if (typeof BroadcastChannel !== "undefined") {
                  const channel = new BroadcastChannel("puaic-events");
                  channel.postMessage("refresh");
                  channel.close();
                }
              } else
                setMessage(
                  result.error ||
                    "Could not confirm registration. Contact the club before retrying.",
                );
            } catch {
              setMessage(
                "Could not confirm registration. Please check with the club before retrying.",
              );
            } finally {
              setPending(false);
            }
            return;
          }
          setMessage(
            first
              ? "Please check the marked questions."
              : "Preview validated. No registration was submitted or saved.",
          );
          if (first)
            form.querySelector<HTMLElement>('[name="' + first + '"]')?.focus();
        }}
      >
        <h2><T>{target ? "Event registration" : "Registration preview"}</T></h2>
        <p>
          <T>{count}</T><T> of </T><T>{fields.filter(f=>f.id!==FEE_FIELD).length}</T><T> fields completed · * Required
        </T></p>
        <progress
          aria-label={t("Form progress")}
          max={fields.filter(f=>f.id!==FEE_FIELD).length || 1}
          value={count}
        />
        {fields.map((f) => {
          if(f.id===FEE_FIELD)return null;
          if(f.id===SESSION_FIELD&&series){
            const allAvailable=series.sessions.every(item=>sessionLeft(item,series.booked)>0);
            const allOptions=series.sessions.map(sessionOption);
            return <div className="fieldRow" key={f.id}><fieldset><legend>Select your sessions *</legend>
            {series.bundle!==undefined&&<label><input type="checkbox" disabled={!allAvailable} checked={picked.length===allOptions.length} onChange={e=>setPicked(e.target.checked?allOptions:[])}/> Full series — BDT {series.bundle}</label>}
            {series.sessions.map(item=>{const option=sessionOption(item),left=sessionLeft(item,series.booked);return <label key={item.id}><input type="checkbox" name={SESSION_FIELD} value={option} disabled={left===0} checked={picked.includes(option)} onChange={ev=>setPicked(prev=>ev.target.checked?[...prev,option]:prev.filter(v=>v!==option))}/> {item.title} — {left} of {item.capacity} seats · BDT {item.fee}</label>})}
            <div className="notice"><strong>Total fee: BDT {seriesFee(series.sessions,picked,series.bundle)}</strong><p>Registration is subject to organizer review. This form does not collect payment.</p></div>
            {errors[f.id]&&<p className="error" role="alert">{errors[f.id]}</p>}
            </fieldset></div>;
          }
          const attrs = {
            name: f.id,
            required: f.required,
            "aria-invalid": !!errors[f.id],
            "aria-required": !!f.required,
            "aria-describedby": f.id + "-hint",
          };
          const label = f.label + (f.required ? " *" : "");
          const multiple = ["radio", "checkboxes", "consent"].includes(f.kind);
          return (
            <div className="fieldRow" key={f.id}>
              <T>{multiple ? (
                <fieldset>
                  <legend><T>{label}</T></legend>
                  {(f.kind === "consent" ? ["I agree"] : f.options || []).map(
                    (o, i) => (
                      <label key={i}>
                        <input
                          {...attrs}
                          required={
                            f.kind === "checkboxes" ? false : f.required
                          }
                          type={f.kind === "radio" ? "radio" : "checkbox"}
                          value={o}
                        /><T>{" "}</T>
                        <T>{o}</T>
                      </label>
                    ),
                  )}
                </fieldset>
              ) : (
                <>
                  <label htmlFor={f.id}><T>{label}</T></label>
                  <T>{f.kind === "textarea" ? (
                    <textarea id={f.id} {...attrs} />
                  ) : f.kind === "select" ? (
                    <select id={f.id} {...attrs}>
                      <option value=""><T>Choose an option</T></option>
                      {f.options?.map((o, i) => (
                        <option key={i} value={o}><T>{o}</T></option>
                      ))}
                    </select>
                  ) : (
                    <input {...attrs} id={f.id} type={f.kind} />
                  )}</T>
                </>
              )}</T>
              <div id={f.id + "-hint"}>
                {f.description && <p><T>{f.description}</T></p>}
                {errors[f.id] && (
                  <p className="error" role="alert">
                    <T>{errors[f.id]}</T>
                  </p>
                )}
              </div>
            </div>
          );
        })}
        <button className="btn" type="submit" disabled={pending}>
          <T>{target
            ? pending
              ? "Submitting…"
              : target.waitlist
                ? "Join waitlist"
                : "Submit registration"
            : "Check answers"}</T>
        </button>
        <p role="status"><T>{message}</T></p>
      </form>
      </div>
    </div>
  );
}
