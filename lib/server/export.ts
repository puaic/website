import "server-only";
import type { Participant } from "../registration";
import write from "write-excel-file/node";

export function safeCell(raw: string) {
  const text = raw
    .normalize("NFKC")
    .replace(/[\u0000-\u001f\u007f-\u009f]/g, " ");
  return /^[\s\u200B-\u200F\uFEFF]*[=+@-]/u.test(text) ? "'" + text : text;
}
export async function spreadsheet(list: Participant[], format: "xlsx" | "csv") {
  const key = (a: Participant["answers"][number]) => a.id + "|" + a.label;
  const columns = new Map<string, string>();
  for (const r of list)
    for (const a of r.answers)
      if (!["name", "student", "email", "privacy"].includes(a.id))
        columns.set(key(a), a.label);
  const data = [
    [
      "Reference",
      "Status",
      "Submitted (UTC)",
      "Name",
      "Email",
      "Student ID",
      ...columns.values(),
    ],
    ...list.map((r) => {
      const values = new Map(r.answers.map((a) => [key(a), a.value]));
      return [
        r.reference,
        r.status,
        r.submitted,
        r.name,
        r.email,
        r.student || "",
        ...Array.from(columns.keys(), (id) => values.get(id) || ""),
      ];
    }),
  ];
  return exportGrid(data, format);
}
export async function exportGrid(grid: string[][], format: "xlsx" | "csv") {
  const data = grid.map((row) => row.map(safeCell));
  if (format === "csv")
    return (
      "\uFEFF" +
      data
        .map((r) => r.map((s) => '"' + s.replaceAll('"', '""') + '"').join(","))
        .join("\r\n")
    );
  return write(
    data.map((r, i) =>
      r.map((value) => ({
        type: String,
        value,
        fontWeight: i === 0 ? ("bold" as const) : undefined,
      })),
    ),
    { columns: data[0].map(() => ({ width: 28 })) },
  ).toArrayBuffer();
}
