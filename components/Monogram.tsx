"use client";
import Image from "next/image";
import { useState } from "react";
import { initials, type Person } from "@/lib/people";
import {
  portraitLoader,
  cmsLoader,
  approvedPortrait,
  isLocalPortrait,
} from "@/lib/cloudinary";
export function Monogram({
  person: p,
  large = false,
  thumbnail = false,
}: {
  person: Person;
  large?: boolean;
  thumbnail?: boolean;
}) {
  const [failed, set] = useState("");
  const src = p.portrait;
  const cloud = src && approvedPortrait(src);
  const visible = src && failed !== src && (cloud || isLocalPortrait(src));
  const hue = Array.from(p.id).reduce((v, c) => v + c.charCodeAt(0), 0) % 5;
  return (
    <div className={"monogram tone" + hue + (visible ? " portrait" : "")}>
      {visible ? (
        <Image
          src={src}
          loader={
            cloud
              ? portraitLoader
              : src.startsWith("/api/media/")
                ? cmsLoader
                : undefined
          }
          alt={large ? p.fullName : ""}
          fill
          style={{
            objectPosition: p.imagePosition || "50% 35%",
            ...(p.portraitZoom && p.portraitZoom > 100
              ? {
                  transformOrigin: p.imagePosition || "50% 35%",
                  transform: `scale(${p.portraitZoom / 100})`,
                }
              : {}),
          }}
          sizes={
            thumbnail
              ? "44px"
              : large
                ? "(max-width: 760px) min(55vw, 180px), min(24vw, 290px)"
                : "auto, (max-width: 520px) calc(27vw - 12px), 185px"
          }
          loading={large ? "eager" : "lazy"}
          fetchPriority={large ? "high" : undefined}
          onError={() => set(src)}
        />
      ) : (
        <span
          aria-hidden
          style={{
            fontSize: initials(p.fullName).length > 2 ? "27cqw" : undefined,
          }}
        >
          {initials(p.fullName)}
        </span>
      )}
    </div>
  );
}
