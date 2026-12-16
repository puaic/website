"use client";
import { useState } from "react";
import { validate, type Field } from "@/lib/events";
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
export function Registration({ fields }: { fields: Field[] }) {
  const [state, choose] = useState("Form");
  const [errors, setErrors] = useState<Record<string, string>>({}),
    [message, setMessage] = useState(""),
    [count, progress] = useState(0);
  function values(form: HTMLFormElement) {
    const data = new FormData(form);
    return fields.map((f) => data.getAll(f.id).map(String));
  }
  return (
    <div>
      <div className="notice demo">
        Development preview only. Use fictional values. Nothing is sent or
        saved.
      </div>
      <label>
        Preview state
        <select value={state} onChange={(e) => choose(e.target.value)}>
          {["Form", ...Object.keys(states)].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </label>
      {state !== "Form" && (
        <div className="notice" role="status">
          {states[state]}
        </div>
      )}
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
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget,
            entries = values(form),
            issues: Record<string, string> = {};
          fields.forEach((f, i) => {
            const err = validate(f, entries[i]);
            if (err) issues[f.id] = err;
          });
          setErrors(issues);
          const first = Object.keys(issues)[0];
          setMessage(
            first
              ? "Please check the marked questions."
              : "Preview validated. No registration was submitted or saved.",
          );
          if (first)
            form.querySelector<HTMLElement>('[name="' + first + '"]')?.focus();
        }}
      >
        <h2>Registration preview</h2>
        <p>
          {count} of {fields.length} fields completed · * Required
        </p>
        <progress
          aria-label="Form progress"
          max={fields.length || 1}
          value={count}
        />
        {fields.map((f) => {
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
              {multiple ? (
                <fieldset>
                  <legend>{label}</legend>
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
                        />{" "}
                        {o}
                      </label>
                    ),
                  )}
                </fieldset>
              ) : (
                <>
                  <label htmlFor={f.id}>{label}</label>
                  {f.kind === "textarea" ? (
                    <textarea id={f.id} {...attrs} />
                  ) : f.kind === "select" ? (
                    <select id={f.id} {...attrs}>
                      <option value="">Choose an option</option>
                      {f.options?.map((o, i) => (
                        <option key={i}>{o}</option>
                      ))}
                    </select>
                  ) : (
                    <input {...attrs} id={f.id} type={f.kind} />
                  )}
                </>
              )}
              <div id={f.id + "-hint"}>
                {f.description && <p>{f.description}</p>}
                {errors[f.id] && (
                  <p className="error" role="alert">
                    {errors[f.id]}
                  </p>
                )}
              </div>
            </div>
          );
        })}
        <button className="btn" type="submit">
          Check answers
        </button>
        <p role="status">{message}</p>
      </form>
    </div>
  );
}
