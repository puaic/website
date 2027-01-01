"use client";
import { T } from "@/components/Language";
import { useState } from "react";
import { baseFields } from "@/lib/demo";
import type { Field } from "@/lib/events";
import { Registration } from "../Registration";
const kinds: Field["kind"][] = [
  "text",
  "textarea",
  "email",
  "tel",
  "number",
  "select",
  "radio",
  "checkboxes",
  "date",
  "url",
  "consent",
];
export function Builder() {
  const [fields, set] = useState(baseFields),
    [preview, toggle] = useState(false),
    [template, save] = useState<Field[]>(),
    [message, notify] = useState("");
  const [kind, pick] = useState<Field["kind"]>("text");
  function move(i: number, step: number) {
    const copy = [...fields];
    copy.splice(i + step, 0, ...copy.splice(i, 1));
    set(copy);
  }
  return (
    <>
      <div className="actions">
        <button className="btn" onClick={() => toggle(!preview)}>
          {preview ? "Edit questions" : "Preview form"}
        </button>
        <button
          onClick={() => {
            save(fields);
            notify("Template saved for this page only.");
          }}
        >
          <T>{"Save template"}</T></button>
        <button
          disabled={!template}
          onClick={() => {
            if (
              template &&
              confirm("Replace questions with the local template?")
            )
              set(template);
          }}
        >
          <T>{"Restore template"}</T></button>
        <button
          onClick={() => {
            set(fields.map((f) => ({ ...f, id: crypto.randomUUID() })));
            notify("Working on a new in-memory copy.");
          }}
        >
          <T>{"Duplicate form"}</T></button>
      </div>
      <p role="status">{message}</p>
      {preview ? (
        <Registration fields={fields} />
      ) : (
        <>
          {fields.map((f, i) => {
            const patch = (changes: Partial<Field>) =>
              set(fields.map((v) => (v === f ? { ...v, ...changes } : v)));
            return (
              <details className="panel" key={f.id}>
                <summary>
                  {i + 1}. {f.label} {f.required ? "*" : ""} · {f.kind}
                </summary>
                <label>
                  <T>{"Question"}</T><input
                    value={f.label}
                    onChange={(e) => patch({ label: e.target.value })}
                  />
                </label>
                <label>
                  <T>{"Description"}</T><input
                    value={f.description || ""}
                    onChange={(e) => patch({ description: e.target.value })}
                  />
                </label>
                {f.options ? (
                  <label>
                    <T>{"Options, one per line"}</T><textarea
                      value={f.options.join("\n")}
                      onChange={(e) =>
                        patch({ options: e.target.value.split("\n") })
                      }
                    />
                  </label>
                ) : (
                  ["text", "textarea", "number", "tel"].includes(f.kind) && (
                    <div className="fields">
                      {(["min", "max"] as const).map((k) => (
                        <label key={k}>
                          {k} {f.kind === "number" ? "value" : "characters"}
                          <input
                            type="number"
                            value={f[k] ?? ""}
                            onChange={(e) =>
                              patch({
                                [k]: e.target.value
                                  ? Number(e.target.value)
                                  : undefined,
                              })
                            }
                          />
                        </label>
                      ))}
                    </div>
                  )
                )}
                <label>
                  <input
                    type="checkbox"
                    checked={!!f.required}
                    onChange={() => patch({ required: !f.required })}
                  />{" "}
                  <T>{"Required"}</T></label>
                <div className="actions">
                  <button disabled={!i} onClick={() => move(i, -1)}>
                    <T>{"Move up"}</T></button>
                  <button
                    disabled={i === fields.length - 1}
                    onClick={() => move(i, 1)}
                  >
                    <T>{"Move down"}</T></button>
                  <button
                    onClick={() => {
                      if (confirm("Remove this question?"))
                        set(fields.filter((v) => v !== f));
                    }}
                  >
                    <T>{"Remove"}</T></button>
                </div>
              </details>
            );
          })}
          <div className="actions">
            <label>
              <T>{"Field type"}</T><select
                value={kind}
                onChange={(e) => pick(e.target.value as Field["kind"])}
              >
                {kinds.map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </label>
            <button
              className="btn"
              onClick={() =>
                set([
                  ...fields,
                  {
                    id: crypto.randomUUID(),
                    kind,
                    label: "New question",
                    options: ["radio", "select", "checkboxes"].includes(kind)
                      ? ["Option 1", "Option 2"]
                      : undefined,
                  },
                ])
              }
            >
              <T>{"Add field"}</T></button>
          </div>
        </>
      )}
    </>
  );
}
