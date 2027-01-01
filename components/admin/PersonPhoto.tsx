"use client";
import { useState } from "react";
import type { Entry } from "@/lib/cms";
import Link from "@/components/FeedbackLink";
import { ImageUpload, PhotoPreview, type UploadedImage } from "./ImageUpload";
export function PersonPhoto({
  person,
  available,
  onBusy,
}: {
  person: Entry;
  available: boolean;
  onBusy: (busy: boolean) => void;
}) {
  const [current, setCurrent] = useState(person);
  const [image, setImage] = useState<UploadedImage>();
  const [message, setMessage] = useState("");
  async function save() {
    if (!image) return;
    onBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save",
          kind: "people",
          id: current.id,
          version: current.version,
          data: {
            ...current.data,
            image: image.id,
            alt: image.alt,
            focus: undefined,
            portraitZoom: undefined,
          },
        }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Unable to save photo.");
      setCurrent({
        ...current,
        version: result.version,
        data: {
          ...current.data,
          image: image.id,
          alt: image.alt,
          focus: undefined,
          portraitZoom: undefined,
        },
      });
      setImage(undefined);
      setMessage(
        "Photo saved as a person draft. Preview and publish the person to make it public.",
      );
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Unable to save photo.");
    } finally {
      onBusy(false);
    }
  }
  return (
    <details>
      <summary>Change {person.data.title}&apos;s photo</summary>
      {(image?.id ?? current.data.image) && (
        <>
          <PhotoPreview
            src={image?.id ?? current.data.image!}
            alt={current.data.title}
          />
          <button
            type="button"
            onClick={() => {
              if (
                confirm(
                  "Remove this portrait from the draft? The original stays in the library.",
                )
              )
                setImage({ id: "", alt: "" });
            }}
          >
            Remove portrait
          </button>
        </>
      )}
      <ImageUpload
        available={available}
        onBusy={onBusy}
        onUploaded={setImage}
      />
      {image && (
        <button type="button" onClick={save}>
          Save photo draft
        </button>
      )}
      {message && <p role="status">{message}</p>}
      <Link href={"/admin/content/people/" + person.id}>
        Edit name, preview & publish
      </Link>
    </details>
  );
}
