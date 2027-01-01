"use client";
import { T } from "@/components/Language";
import { useState, useRef, useEffect } from "react";
import {
  checkSource,
  decodePhoto,
  preparePhoto,
  photoTypes,
} from "./preparePhoto";
import { socialPortrait } from "@/lib/cloudinary";
import { Media } from "../Interactive";
import { useRouter } from "next/navigation";
import { UploadCloud, Images, RefreshCw } from "lucide-react";

export type UploadedImage = { id: string; alt: string };
type Props = {
  available: boolean;
  onBusy: (b: boolean) => void;
  onUploaded: (i: UploadedImage) => void;
  onBatch?: (items: UploadedImage[]) => void;
  library?: boolean;
};
function send(file: Blob, alt: string, progress: (p: number) => void) {
  return new Promise<UploadedImage>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/media");
    xhr.timeout = 45000;
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.setRequestHeader("x-image-description", encodeURIComponent(alt));
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) progress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText);
        if (xhr.status !== 200 || !/^[a-f0-9-]{36}$/.test(data.id))
          return reject(new Error(data.error || "Upload failed."));
        resolve({ id: "/api/media/" + data.id, alt });
      } catch {
        reject(new Error("Unable to confirm the upload."));
      }
    };
    xhr.ontimeout = xhr.onerror = () =>
      reject(new Error("Connection interrupted. Retry the upload."));
    xhr.send(file);
  });
}
export function ImageUpload({
  available,
  onBusy,
  onUploaded,
  onBatch,
  library = false,
}: Props) {
  const [busy, setBusy] = useState(false),
    [progress, setProgress] = useState(0),
    [error, fail] = useState(""),
    [status, say] = useState("");
  const [retry, setRetry] = useState<File[]>([]),
    [alt, label] = useState(""),
    [crop, setCrop] = useState(false),
    [source, setSource] = useState<File>();
  const [zoom, setZoom] = useState(1),
    [x, setX] = useState(50),
    [y, setY] = useState(35);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [bitmap, setBitmap] = useState<ImageBitmap>();
  const router = useRouter();
  useEffect(() => {
    if (!source) return;
    let cancelled = false,
      decoded: ImageBitmap | undefined;
    decodePhoto(source)
      .then((img) => {
        if (cancelled) {
          img.close();
          return;
        }
        decoded = img;
        setBitmap(img);
      })
      .catch((error) => {
        if (!cancelled) fail(error.message);
      });
    return () => {
      cancelled = true;
      decoded?.close();
    };
  }, [source]);
  useEffect(() => {
    const c = canvas.current;
    if (!c || !bitmap) return;
    const w = Math.min(bitmap.width, bitmap.height * 0.8) / zoom,
      h = w / 0.8;
    c.width = Math.max(1, Math.min(1000, Math.round(w)));
    c.height = Math.round(c.width / 0.8);
    c.getContext("2d")?.drawImage(
      bitmap,
      ((bitmap.width - w) * x) / 100,
      ((bitmap.height - h) * y) / 100,
      w,
      h,
      0,
      0,
      c.width,
      c.height,
    );
  }, [bitmap, x, y, zoom]);
  function select(items: UploadedImage[]) {
    if (!items.length) return;
    if (onBatch) onBatch(items);
    else onUploaded(items[0]);
    if (library) router.refresh();
  }
  async function run(files: File[], cropped = false) {
    if (busy || !files.length) return;
    fail("");
    say("");
    setRetry([]);
    if (files.length > (onBatch ? 6 : 1))
      return fail(
        onBatch ? "Choose up to six photos at once." : "Choose one photo.",
      );
    try {
      files.forEach(checkSource);
    } catch (error) {
      return fail(
        error instanceof Error ? error.message : "Choose a valid image.",
      );
    }
    if (crop && !cropped) {
      setBitmap(undefined);
      setSource(files[0]);
      return;
    }
    setBusy(true);
    onBusy(true);
    const done: UploadedImage[] = [];
    try {
      for (const f of files) {
        const count = done.length + 1 + " of " + files.length;
        setProgress(0);
        say("Preparing photo " + count + "…");
        const photo = await preparePhoto(f);
        say(
          "Uploading " +
            count +
            " · " +
            (photo.size / 1_000_000).toFixed(2) +
            " MB",
        );
        const description = (
          alt.trim() ||
          f.name
            .replace(/\.[^.]+$/, "")
            .replace(/[-_]+/g, " ")
            .trim() ||
          "Club photo"
        ).slice(0, 240);
        done.push(await send(photo, description, setProgress));
      }
      say(
        library
          ? "Saved to the media library."
          : "Selected. Check the description, then save your draft.",
      );
    } catch (e) {
      fail(e instanceof Error ? e.message : "Upload failed.");
      say(done.length + " saved.");
      setRetry(files.slice(done.length));
    } finally {
      select(done);
      setBusy(false);
      onBusy(false);
    }
  }
  return (
    <div className="mediaPicker">
      {available ? (
        <>
          <div
            className="dropPhoto"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (!e.currentTarget.closest("fieldset:disabled"))
                void run(Array.from(e.dataTransfer.files));
            }}
          >
            <label>
              <UploadCloud size={18} /> <T>{"Choose or drop"}</T>{" "}
              {onBatch ? "photos" : "a photo"}
              <input
                type="file"
                accept={photoTypes}
                disabled={busy}
                multiple={!!onBatch}
                onChange={(e) => {
                  void run(Array.from(e.target.files || []));
                  e.target.value = "";
                }}
              />
            </label>
            <small>
              Automatically compressed to 3 MB or less · up to 50 MB per
              original{onBatch ? " · up to 6" : ""}
            </small>
          </div>
          {!onBatch && (
            <label>
              <span>
                <input
                  type="checkbox"
                  checked={crop}
                  onChange={(e) => {
                    setCrop(e.target.checked);
                    setSource(undefined);
                    setBitmap(undefined);
                  }}
                />{" "}
                <T>{"Crop to portrait before upload"}</T></span>
            </label>
          )}
          {source && (
            <div className="cropTool">
              <canvas ref={canvas} aria-label="Portrait preview" />
              {(
                [
                  ["Zoom", zoom, setZoom],
                  ["Horizontal focus", x, setX],
                  ["Vertical focus", y, setY],
                ] as const
              ).map(([name, value, change]) => (
                <label key={name}>
                  {name}
                  <input
                    type="range"
                    min={name === "Zoom" ? 1 : 0}
                    max={name === "Zoom" ? 3 : 100}
                    step={name === "Zoom" ? 0.05 : 1}
                    value={value}
                    onChange={(e) => change(Number(e.target.value))}
                  />
                </label>
              ))}
              <button
                type="button"
                disabled={!bitmap || busy}
                onClick={() =>
                  canvas.current?.toBlob(
                    (blob) => {
                      if (!blob) return fail("Crop failed.");
                      setCrop(false);
                      setSource(undefined);
                      setBitmap(undefined);
                      const file = new File([blob], source.name, {
                        type: blob.type,
                      });
                      void run([file], true);
                    },
                    "image/webp",
                    0.9,
                  )
                }
              >
                <T>{"Apply crop"}</T></button>
            </div>
          )}
          {library && (
            <label>
              <T>{"Photo description (optional)"}</T><input
                maxLength={240}
                value={alt}
                onChange={(e) => label(e.target.value)}
              />
            </label>
          )}
          {busy && (
            <progress aria-label="Upload progress" max={100} value={progress} />
          )}
          {!!retry.length && (
            <button type="button" onClick={() => run(retry)}>
              <T>{"Retry failed uploads"}</T></button>
          )}
        </>
      ) : (
        <p role="status">
          <T>{"Uploads are disabled here. You can still choose saved photos."}</T></p>
      )}
      {!library && <Library onChoose={select} multiple={!!onBatch} />}
      {status && <p role="status">{status}</p>}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

function Library({
  onChoose,
  multiple,
}: {
  onChoose: (items: UploadedImage[]) => void;
  multiple: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [items, set] = useState<UploadedImage[]>([]),
    [selected, choose] = useState<UploadedImage[]>([]),
    [page, go] = useState(0),
    [more, next] = useState(false),
    [query, search] = useState(""),
    [pending, wait] = useState(false),
    [problem, report] = useState("");
  async function load(n: number) {
    wait(true);
    report("");
    set([]);
    try {
      const res = await fetch(
        "/api/media/library?page=" + n + "&q=" + encodeURIComponent(query),
        { cache: "no-store" },
      );
      if (!res.ok) throw Error();
      const data = await res.json();
      set(data.items);
      next(data.more);
      go(n);
    } catch {
      report("Could not load photos. Please try again.");
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <button
        type="button"
        onClick={() => {
          choose([]);
          ref.current?.showModal();
          void load(0);
        }}
      >
        <Images size={16} />
        <T>{"Choose saved photos"}</T></button>
      <dialog className="mediaDialog" ref={ref} aria-label="Saved photos">
        <div className="opButtons">
          <button type="button" onClick={() => ref.current?.close()}>
            <T>{"Close"}</T></button>
          <input
            placeholder="Search photos"
            aria-label="Search photos"
            value={query}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                void load(0);
              }
            }}
            onChange={(e) => search(e.target.value)}
          />
          <button type="button" disabled={pending} onClick={() => load(0)}>
            <T>{"Search"}</T></button>
        </div>
        {pending
          ? "Loading photos…"
          : problem ||
            (!items.length
              ? "No matches. Sync photos in Settings → Media library."
              : "")}
        <div className="pickGrid">
          {items.map((i) => (
            <button
              key={i.id}
              type="button"
              aria-pressed={selected.some((s) => s.id === i.id)}
              onClick={() => {
                if (!multiple) {
                  onChoose([i]);
                  ref.current?.close();
                } else
                  choose(
                    selected.some((s) => s.id === i.id)
                      ? selected.filter((s) => s.id !== i.id)
                      : [...selected, i],
                  );
              }}
            >
              <span>
                <Media src={i.id} alt={i.alt} sizes="120px" />
              </span>
              {i.alt}
            </button>
          ))}
        </div>
        <div className="opButtons">
          <button
            type="button"
            disabled={pending || !page}
            onClick={() => load(page - 1)}
          >
            <T>{"Previous"}</T></button>
          <button
            type="button"
            disabled={pending || !more}
            onClick={() => load(page + 1)}
          >
            <T>{"Next"}</T></button>
          {multiple && (
            <button
              type="button"
              disabled={!selected.length}
              onClick={() => {
                onChoose(selected);
                ref.current?.close();
              }}
            >
              Add selected ({selected.length})
            </button>
          )}
        </div>
      </dialog>
    </>
  );
}

export function PhotoPreview({ src, alt }: { src: string; alt: string }) {
  const modal = useRef<HTMLDialogElement>(null);
  const url = src.startsWith("v") ? socialPortrait(src) : src;
  return (
    <div className="photoPreview selectedPhoto">
      <button
        type="button"
        className="previewThumb"
        aria-label={"Preview " + alt}
        onClick={() => modal.current?.showModal()}
      >
        <Media src={url} alt={alt} sizes="240px" />
      </button>
      <dialog ref={modal} className="mediaDialog" aria-label="Photo preview">
        <button type="button" onClick={() => modal.current?.close()}>
          <T>{"Close"}</T></button>
        <div className="photoLarge">
          <Media src={url} alt={alt} sizes="90vw" />
        </div>
      </dialog>
    </div>
  );
}
export function MediaTools({ available }: { available: boolean }) {
  const router = useRouter();
  const [busy, wait] = useState(false),
    [message, say] = useState(""),
    [cursor, next] = useState<string>();
  async function sync() {
    wait(true);
    say("Syncing photos…");
    try {
      const response = await fetch("/api/media/library", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cursor }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Sync failed.");
      next(data.next);
      say(
        data.imported +
          " new photos saved." +
          (data.next ? " Continue to the next page." : " Sync complete."),
      );
      router.refresh();
    } catch (e) {
      say(e instanceof Error ? e.message : "Sync failed.");
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <button disabled={!available || busy} type="button" onClick={sync}>
        <RefreshCw size={16} />
        {cursor ? "Sync next page" : "Sync from Cloudinary"}
      </button>
      <p role="status">{message}</p>
      <ImageUpload
        library
        available={available}
        onBusy={wait}
        onUploaded={() => {}}
        onBatch={() => {}}
      />
    </>
  );
}
