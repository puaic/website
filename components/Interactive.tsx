"use client";
import { T, useLanguage } from "@/components/Language";
import { cmsLoader } from "@/lib/cloudinary";
import Image from "next/image";
import Link from "@/components/FeedbackLink";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  Menu,
  X,
  ArrowRight,
  ArrowLeft,
  ImageOff,
  Expand,
} from "lucide-react";
import { topics, type Photo } from "@/lib/content";
import { LanguageSwitch } from "./Language";
import { TopicArtwork } from "./TopicArtwork";
export function Media({
  src,
  alt,
  focus = "50% 50%",
  priority = false,
  sizes,
}: {
  src: string;
  alt: string;
  focus?: string;
  priority?: boolean;
  sizes?: string;
}) {
  const [failed, set] = useState("");
  return failed === src ? (
    <span className="fallback">
      <T>{alt === "PUAIC" ? (
        alt
      ) : (
        <>
          <ImageOff />
          <T>{alt}</T>
        </>
      )}</T>
    </span>
  ) : (
    <Image
      fill
      sizes={
        sizes || (alt === "PUAIC" ? "130px" : "(max-width: 760px) 100vw, 55vw")
      }
      src={src}
      loader={src.startsWith("/api/media/") ? cmsLoader : undefined}
      unoptimized={src.startsWith("https://res.cloudinary.com/")}
      alt={alt}
      style={{ objectPosition: focus }}
      priority={priority}
      onError={() => set(src)}
    />
  );
}
export function Logo() {
  const {t}=useLanguage();
  return (
    <Link href="/" aria-label={t("PUAIC home")} className="logo">
      <Media src="/brand/wordmark.png" alt="PUAIC" priority />
    </Link>
  );
}
const joinItems = ["Membership", "Membership Benefits", "Verify Membership"];
export function Header() {
  const {t}=useLanguage();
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
    const breakpoint = matchMedia("(max-width:980px)");
    breakpoint.addEventListener("change", close);
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    document.addEventListener("pointerdown", out);
    document.addEventListener("focusin", out);
    return () => {
      document.removeEventListener("pointerdown", out);
      document.removeEventListener("focusin", out);
      breakpoint.removeEventListener("change", close);
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  function item(name: string) {
    const url =
      name === "Home"
        ? "/"
        : name === "Verify Membership"
          ? "/verify"
          : name === "Membership Benefits"
            ? "/membership#benefits"
            : "/" + name.toLowerCase();
    return (
      <Link
        key={url}
        href={url}
        prefetch={url === "/about" && path !== url ? true : null}
        aria-current={
          path === url || path.startsWith(url + "/") ? "page" : undefined
        }
        onClick={close}
      >
        <T>{name}</T>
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
        <LanguageSwitch className="mastLanguage" />
        <button
          className="mobile icon"
          aria-label={t(open ? "Close menu" : "Open menu")}
          aria-expanded={open}
          aria-controls="nav"
          ref={toggle}
          onClick={() => menu(!open)}
        >
          <T>{open ? <X /> : <Menu />}</T>
        </button>
        <nav id="nav" aria-label={t("Primary")} className={open ? "open" : ""}>
          {["Home", "About", "People", "Events", "Projects", "Gallery", "Contact"].map(item)}
          <div className="more">
            <button
              aria-expanded={expanded}
              aria-controls="more"
              ref={trigger}
              onClick={() => drop(!expanded)}
              className={
                path === "/verify" || path === "/membership"
                  ? "btn compact active"
                  : "btn compact"
              }
            ><T>
              Join </T><ChevronDown size={15} />
            </button>
            <div id="more" hidden={!expanded}>
              {joinItems.map(item)}
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}
const topicVisuals = [
  { color: "#91e5d7", steps: ["Example data", "Train a model", "Make a prediction"] },
  { color: "#a7b6ff", steps: ["Input", "Network layers", "Result"] },
  { color: "#ffcf9c", steps: ["Camera image", "Find patterns", "Recognize objects"] },
  { color: "#b9e4ff", steps: ["Text", "Understand context", "Useful response"] },
  { color: "#b5edaf", steps: ["Raw data", "Clean and explore", "Make a decision"] },
  { color: "#e2bcff", steps: ["Your prompt", "Generate content", "Review the result"] },
  { color: "#f4dd92", steps: ["Sensors", "Decision", "Movement"] },
];
export function Topics() {
  const [index, set] = useState(0);
  const {color, steps} = topicVisuals[index];
  return (
    <div className="topics">
      <div>
        {topics.map(([name], i) => (
          <button
            key={name}
            aria-pressed={index === i}
            onClick={(e) => {
              set(i);
              if (innerWidth <= 600) {
                const button = e.currentTarget, strip = button.parentElement;
                if (strip) strip.scrollTo({ left: strip.scrollLeft + button.getBoundingClientRect().left - strip.getBoundingClientRect().left - (strip.clientWidth-button.clientWidth)/2, behavior: "instant" });
              }
            }}
          >
            <span aria-hidden="true"><T>{i + 1}</T></span>
            <T>{name}</T>
            <ArrowUpRight size={18} />
          </button>
        ))}
      </div>
      <article aria-live="polite">
        <div className="topicVisual" style={{ "--topic-accent": color } as CSSProperties}>
          <TopicArtwork index={index} />
          <div className="topicSteps">
            {steps.map((step, i) => <span key={step}>{i > 0 && <ArrowRight size={17} aria-hidden />}<T>{step}</T></span>)}
          </div>
        </div>
        <h3><T>{topics[index][1]}</T></h3>
        <p><T>{topics[index][2]}</T></p>
      </article>
    </div>
  );
}
export function Albums({ images }: { images: Photo[] }) {
  const [category, filter] = useState("All");
  const shown = images.filter(
    (p) => category === "All" || p.category === category,
  );
  return (
    <>
      <div className="actions">
        {["All", ...new Set(images.map((p) => p.category))].map((c) => (
          <button
            className="btn secondary"
            key={c}
            aria-pressed={category === c}
            onClick={() => filter(c)}
          >
            <T>{c}</T>
          </button>
        ))}
      </div>
      {[...new Set(shown.map((p) => p.album))].map((album) => (
        <section className="album" key={album + category}>
          <h2><T>{album}</T></h2>
          <Lightbox images={shown.filter((p) => p.album === album)} />
        </section>
      ))}
    </>
  );
}
function Lightbox({ images }: { images: Photo[] }) {
  const {t}=useLanguage();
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
            <Media
              src={p.src}
              alt={p.alt}
              sizes="(max-width: 980px) 45vw, (max-width: 1440px) 30vw, 420px"
            />
            <Expand className="photoExpand" aria-hidden />
          </button>
        ))}
      </div>
      <dialog
        ref={ref}
        aria-label={t("Activity photos")}
        className="atlasViewer"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") cycle(-1);
          if (e.key === "ArrowRight") cycle(1);
        }}
      >
        <button
          className="icon"
          aria-label={t("Close")}
          onClick={() => ref.current?.close()}
        >
          <X />
        </button>
        <div className="enlarge">
          <Media
            key={i}
            sizes="100vw"
            src={images[i].src}
            alt={images[i].alt}
          />
        </div>
        <div className="actions">
          <button
            className="icon"
            aria-label={t("Previous")}
            onClick={() => cycle(-1)}
          >
            <ArrowLeft />
          </button>
          <span aria-live="polite">
            <small>
              <T>{i + 1}</T> / <T>{images.length}</T>
            </small>
            <T>{images[i].caption || images[i].alt}</T>
          </span>
          <button className="icon" aria-label={t("Next")} onClick={() => cycle(1)}>
            <ArrowRight />
          </button>
        </div>
      </dialog>
    </>
  );
}
