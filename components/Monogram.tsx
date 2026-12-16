"use client";
import Image from "next/image";
import { useState } from "react";
import { initials, type Person } from "@/lib/people";
export function Monogram({
  person: p,
  large = false,
}: {
  person: Person;
  large?: boolean;
}) {
  const [failed, set] = useState("");
  const hue = Array.from(p.id).reduce((v, c) => v + c.charCodeAt(0), 0) % 5;
  return (
    <div className={"monogram tone" + hue}>
      {p.portrait && failed !== p.portrait ? (
        <Image
          src={p.portrait}
          alt={p.fullName}
          fill
          style={{ objectPosition: p.imagePosition || "50% 35%" }}
          sizes={
            large
              ? "(max-width:760px) 50vw, 320px"
              : "(max-width:600px) 35vw, 210px"
          }
          priority={large}
          onError={() => set(p.portrait || "")}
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
