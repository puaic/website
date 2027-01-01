"use client";
import Image from "next/image";
import { useId, useState, type PointerEvent } from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { approvedPortrait, cmsLoader, portraitLoader } from "@/lib/cloudinary";
import type { Content } from "@/lib/cms";
import type { Profile } from "@/lib/people";
import { ProfileCard } from "../Directory";

const bound = (n: number) => Math.min(100, Math.max(0, Math.round(n)));

export function PortraitFocus({
  person,
  change,
}: {
  person: Profile;
  change: (part: Partial<Content>) => void;
}) {
  const help = useId();
  const [failed, setFailed] = useState("");
  const src = person.portrait;
  const [ratio, setRatio] = useState(0.8);
  const [x, y] = (person.imagePosition || "50% 35%")
    .split(" ")
    .map((n) => parseInt(n, 10));
  const zoom = person.portraitZoom ?? 100;
  function point(a: number, b: number) {
    // An exact-fit portrait has no room to pan until it is enlarged.
    change({
      focus: bound(a) + "% " + bound(b) + "%",
      ...(person.portraitZoom === undefined && Math.abs(ratio - 0.8) < 0.01
        ? { portraitZoom: 110 }
        : {}),
    });
  }
  function pick(e: PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    point(
      ((e.clientX - rect.left) * 100) / rect.width,
      ((e.clientY - rect.top) * 100) / rect.height,
    );
  }
  const width = (Math.min(1, 0.8 / ratio) * 10000) / zoom;
  const height = (Math.min(1, ratio / 0.8) * 10000) / zoom;
  return (
    <div className="portraitEditor">
      {src && src !== failed && (
        <div className="focusControls">
          <strong>Portrait focus</strong>
          <p id={help}>
            Tap or drag to set the focus. Use arrow keys for fine adjustments.{" "}
            {Math.abs(ratio - 0.8) < 0.01
              ? "First adjustment zooms to 110% to allow movement."
              : "Zoom in for a tighter crop."}
          </p>
          <div
            className="focusSurface"
            style={{ aspectRatio: ratio, width: `min(100%, ${ratio * 260}px)` }}
            tabIndex={0}
            role="group"
            aria-label="Portrait focus point"
            aria-describedby={help}
            onPointerDown={(e) => {
              if (
                !e.isPrimary ||
                e.button !== 0 ||
                e.currentTarget.closest("fieldset:disabled")
              )
                return;
              e.currentTarget.focus({ preventScroll: true });
              e.currentTarget.setPointerCapture(e.pointerId);
              pick(e);
            }}
            onPointerMove={(e) => {
              if (e.isPrimary && e.currentTarget.hasPointerCapture(e.pointerId))
                pick(e);
            }}
            onKeyDown={(e) => {
              if (e.currentTarget.closest("fieldset:disabled")) return;
              const step = e.shiftKey ? 5 : 1;
              const dx =
                e.key === "ArrowLeft"
                  ? -step
                  : e.key === "ArrowRight"
                    ? step
                    : 0;
              const dy =
                e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
              if (dx || dy) {
                e.preventDefault();
                point(x + dx, y + dy);
              }
            }}
          >
            <Image
              src={src}
              width={480}
              height={600}
              sizes="300px"
              alt={person.fullName || "Selected portrait"}
              draggable={false}
              loader={
                approvedPortrait(src)
                  ? portraitLoader
                  : src.startsWith("/api/media/")
                    ? cmsLoader
                    : undefined
              }
              onLoad={(e) =>
                setRatio(
                  e.currentTarget.naturalWidth / e.currentTarget.naturalHeight,
                )
              }
              onError={() => setFailed(src)}
            />
            <span
              className="focusCrop"
              aria-hidden="true"
              style={{
                width: width + "%",
                height: height + "%",
                left: ((100 - width) * x) / 100 + "%",
                top: ((100 - height) * y) / 100 + "%",
              }}
            />
            <span
              className="focusPin"
              aria-hidden="true"
              style={{ left: x + "%", top: y + "%" }}
            />
          </div>
          <output className="focusReadout">
            Focus {x}% across · {y}% down
          </output>
          <div className="focusZoom">
            <button
              type="button"
              aria-label="Zoom out"
              disabled={zoom <= 100}
              onClick={() => change({ portraitZoom: zoom - 10 })}
            >
              <Minus size={16} />
            </button>
            <span>{zoom}%</span>
            <button
              type="button"
              aria-label="Zoom in"
              disabled={zoom >= 250}
              onClick={() => change({ portraitZoom: zoom + 10 })}
            >
              <Plus size={16} />
            </button>
            <button
              type="button"
              onClick={() => change({ focus: "50% 35%", portraitZoom: 100 })}
            >
              <RotateCcw size={15} /> Reset
            </button>
          </div>
        </div>
      )}
      {src && src === failed && (
        <p role="alert">Photo unavailable. Choose another portrait.</p>
      )}
      <div className="profileSample">
        <strong>Member card preview</strong>
        <div inert>
          <ProfileCard person={person} />
        </div>
      </div>
    </div>
  );
}
