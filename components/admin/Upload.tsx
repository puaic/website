"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
export function Upload() {
  const router = useRouter(),
    [busy, set] = useState(false),
    [msg, say] = useState("");
  return (
    <form
      className="opBox"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        const form = e.currentTarget;
        const values = new FormData(form),
          files = values.getAll("image") as File[];
        if (files.length > 6 || files.some((f) => !f.size || f.size > 3000000))
          return say("Select up to six files, each under 3 MB.");
        set(true);
        let count = 0;
        try {
          for (const file of files) {
            const r = await fetch("/api/media", {
              method: "POST",
              body: file,
              headers: {
                "x-image-description": encodeURIComponent(
                  String(values.get("alt")),
                ),
              },
            });
            if (!r.ok) {
              say(count + " processed. " + (await r.json()).error);
              return;
            }
            count++;
          }
          say(count + " ready in library.");
          form.reset();
        } catch {
          say("Upload interrupted. Check your library.");
        } finally {
          set(false);
          router.refresh();
        }
      }}
    >
      <label>
        Still photographs · JPEG, PNG or WebP
        <input
          type="file"
          required
          multiple
          name="image"
          accept="image/jpeg,image/png,image/webp"
        />
      </label>
      <label>
        Image description
        <input name="alt" required maxLength={240} />
      </label>
      <button disabled={busy}>{busy ? "Processing…" : "Upload images"}</button>
      <p role="status">{msg}</p>
    </form>
  );
}
