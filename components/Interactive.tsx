"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  Menu,
  X,
  ArrowRight,
  ArrowLeft,
  UserRound,
  ImageOff,
} from "lucide-react";
import { topics, type Photo } from "@/lib/content";
export function Media({
  src,
  alt,
  focus = "50% 50%",
  priority = false,
}: {
  src: string;
  alt: string;
  focus?: string;
  priority?: boolean;
}) {
  const [failed, set] = useState(false);
  return failed ? (
    <span className="fallback">
      {alt === "PUAIC" ? (
        alt
      ) : (
        <>
          <ImageOff />
          {alt}
        </>
      )}
    </span>
  ) : (
    <Image
      fill
      sizes={alt === "PUAIC" ? "130px" : "(max-width: 760px) 100vw, 55vw"}
      src={src}
      alt={alt}
      style={{ objectPosition: focus }}
      priority={priority}
      onError={() => set(true)}
    />
  );
}
export function Logo() {
  return (
    <Link href="/" aria-label="PUAIC home" className="logo">
      <Media src="/brand/wordmark.png" alt="PUAIC" priority />
    </Link>
  );
}
const more = ["Research", "Gallery", "News", "History", "Membership"];
export function Header() {
  const path = usePathname();
  const [open, menu] = useState(false),
    [expanded, drop] = useState(false),
    [solid, background] = useState(false);
  const header = useRef<HTMLElement>(null),
    trigger = useRef<HTMLButtonElement>(null),
    toggle = useRef<HTMLButtonElement>(null);
  function close() {
    menu(false);
    drop(false);
  }
  useEffect(() => {
    function out(e: Event) {
      if (!header.current?.contains(e.target as Node)) close();
      else if (!(e.target as Element).closest(".more")) drop(false);
    }
    function scroll() {
      background(window.scrollY > 25);
    }
    scroll();
    window.addEventListener("scroll", scroll);
    document.addEventListener("pointerdown", out);
    document.addEventListener("focusin", out);
    return () => {
      document.removeEventListener("pointerdown", out);
      document.removeEventListener("focusin", out);
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  function item(name: string) {
    const url = name === "Home" ? "/" : "/" + name.toLowerCase();
    return (
      <Link
        key={url}
        href={url}
        aria-current={
          path === url || path.startsWith(url + "/") ? "page" : undefined
        }
        onClick={close}
      >
        {name}
      </Link>
    );
  }
  return (
    <header
      ref={header}
      className={solid || open ? "solid" : ""}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          if (expanded) {
            drop(false);
            trigger.current?.focus();
          } else if (open) {
            close();
            toggle.current?.focus();
          }
        }
      }}
    >
      <div className="wrap mast">
        <div onClickCapture={close}>
          <Logo />
        </div>
        <button
          className="mobile icon"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="nav"
          ref={toggle}
          onClick={() => menu(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav id="nav" aria-label="Primary" className={open ? "open" : ""}>
          {["Home", "About", "People", "Events", "Projects"].map(item)}
          <div className="more">
            <button
              aria-expanded={expanded}
              aria-controls="more"
              ref={trigger}
              onClick={() => drop(!expanded)}
              className={
                more.some((n) => path === "/" + n.toLowerCase()) ? "active" : ""
              }
            >
              More <ChevronDown size={15} />
            </button>
            <div id="more" hidden={!expanded}>
              {more.map(item)}
            </div>
          </div>
          {item("Contact")}
          <Link className="btn compact" href="/membership" onClick={close}>
            Get involved <ArrowUpRight size={18} />
          </Link>
        </nav>
      </div>
    </header>
  );
}
export function Topics() {
  const [index, set] = useState(0);
  return (
    <div className="topics">
      <div>
        {topics.map(([name], i) => (
          <button key={name} aria-pressed={index === i} onClick={() => set(i)}>
            <span>0{i + 1}</span>
            {name}
            <ArrowUpRight size={18} />
          </button>
        ))}
      </div>
      <article aria-live="polite" key={index}>
        <svg viewBox="0 0 480 190" aria-hidden>
          {Array.from({ length: 30 }, (_, i) => (
            <path
              key={i}
              d={Array.from({ length: 121 }, (_, j) => {
                const x = j / 120,
                  y =
                    92 +
                    (i - 15) * 3.1 +
                    Math.sin(6 * x + index + i * 0.075) *
                      Math.cos(x * (index + 2) * 2.6 + i * 0.054) *
                      66 *
                      Math.sin(x * Math.PI);
                return (j ? "L" : "M") + j * 4 + " " + y.toFixed(2);
              }).join(" ")}
              fill="none"
              stroke={i % 5 === 0 ? "#85e6ff" : "#506aff"}
              strokeWidth=".95"
            />
          ))}
        </svg>
        <h3>{topics[index][1]}</h3>
        <p>{topics[index][2]}</p>
      </article>
    </div>
  );
}
export function Portrait({
  src,
  name,
  focus,
}: {
  src?: string;
  name?: string;
  focus?: string;
}) {
  return (
    <div className="portrait">
      {src && name ? (
        <Media src={src} alt={name} focus={focus} />
      ) : (
        <UserRound aria-hidden />
      )}
    </div>
  );
}
export function Lightbox({ images }: { images: Photo[] }) {
  const [i, set] = useState(0),
    ref = useRef<HTMLDialogElement>(null);
  const cycle = (d: number) => set((i + d + images.length) % images.length);
  return (
    <>
      <div className="photos">
        {images.map((p, j) => (
          <button
            key={p.src}
            onClick={() => {
              set(j);
              ref.current?.showModal();
            }}
          >
            <Media src={p.src} alt={p.alt} />
          </button>
        ))}
      </div>
      <dialog
        ref={ref}
        aria-label="Activity photos"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") cycle(-1);
          if (e.key === "ArrowRight") cycle(1);
        }}
      >
        <button
          className="icon"
          aria-label="Close"
          onClick={() => ref.current?.close()}
        >
          <X />
        </button>
        <div className="enlarge">
          <Media key={i} src={images[i].src} alt={images[i].alt} />
        </div>
        <div className="actions">
          <button
            className="icon"
            aria-label="Previous"
            onClick={() => cycle(-1)}
          >
            <ArrowLeft />
          </button>
          <span aria-live="polite">{images[i].caption}</span>
          <button className="icon" aria-label="Next" onClick={() => cycle(1)}>
            <ArrowRight />
          </button>
        </div>
      </dialog>
    </>
  );
}
