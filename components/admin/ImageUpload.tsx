"use client";
import { useId, useRef, useState } from "react";
export type UploadedImage = { id: string; alt: string };
export function ImageUpload({
  available,
  onUploaded,
  onBusy,
}: {
  available: boolean;
  onUploaded: (image: UploadedImage) => void;
  onBusy: (busy: boolean) => void;
}) {
  const id = useId(),
    file = useRef<HTMLInputElement>(null);
  const [alt, setAlt] = useState(""),
    [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0),
    [message, setMessage] = useState("");
  const [error, setError] = useState("");
  async function upload() {
    const image = file.current?.files?.[0];
    if (busy) return;
    setError("");
    setMessage("");
    if (
      !image ||
      !["image/jpeg", "image/png", "image/webp"].includes(image.type) ||
      !image.size ||
      image.size > 3000000 ||
      !alt.trim()
    )
      return setError(
        "Choose a JPEG, PNG or WebP under 3 MB and add an image description.",
      );
    setBusy(true);
    onBusy(true);
    setProgress(0);
    try {
      const result = await new Promise<string>((resolve, reject) => {
        const request = new XMLHttpRequest();
        request.open("POST", "/api/media");
        request.timeout = 45000;
        request.setRequestHeader("Content-Type", image.type);
        request.setRequestHeader(
          "x-image-description",
          encodeURIComponent(alt.trim()),
        );
        request.upload.onprogress = (e) => {
          if (e.lengthComputable)
            setProgress(Math.round((e.loaded / e.total) * 100));
        };
        request.onload = () => {
          try {
            const data = JSON.parse(request.responseText);
            if (request.status < 200 || request.status >= 300)
              throw new Error(data.error || "Upload failed.");
            if (!/^[a-f0-9-]{36}$/.test(data.id))
              throw new Error("Invalid upload response.");
            resolve(data.id);
          } catch (e) {
            reject(e);
          }
        };
        request.onerror = request.ontimeout = () =>
          reject(
            new Error(
              "Upload interrupted. Check your connection and media library before retrying.",
            ),
          );
        request.send(image);
      });
      onUploaded({ id: "/api/media/" + result, alt: alt.trim() });
      setMessage(
        "Image uploaded and selected. Save draft and publish to show it publicly.",
      );
      if (file.current) file.current.value = "";
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
      onBusy(false);
    }
  }
  return (
    <div className="opBox">
      {available ? (
        <>
          <label htmlFor={id}>Select image from your device</label>
          <input
            id={id}
            ref={file}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={busy}
          />
          <label htmlFor={id + "-alt"}>Upload image description</label>
          <input
            id={id + "-alt"}
            maxLength={240}
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
            disabled={busy}
          />
          <button type="button" disabled={busy} onClick={upload}>
            {busy ? "Uploading…" : "Upload & select image"}
          </button>
          {busy && (
            <>
              <progress
                aria-label="Image upload progress"
                max={100}
                value={progress}
              />
              <p role="status">
                {progress < 100
                  ? "Uploading " + progress + "%"
                  : "Processing image…"}
              </p>
            </>
          )}
        </>
      ) : (
        <p role="status">
          Image uploads are unavailable in this environment. Existing saved
          images can still be selected. Restricted Cloudinary credentials are
          required.
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
    </div>
  );
}
