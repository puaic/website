"use client";
import { T } from "@/components/Language";
import { useState, useEffect, useRef, createContext, useContext } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Pause,
  Play,
  CalendarDays,
  Activity,
} from "lucide-react";
import { clock, type FeedData, type Active } from "@/lib/spotlight";
import { date } from "@/lib/events";
import { Media } from "./Interactive";
import { Share } from "./EventTools";
import { AppliedStatus } from "./AppliedStatus";
import Link from "@/components/FeedbackLink";
const Context = createContext<{
  data: FeedData;
  index: number;
  select: (n: number) => void;
  preview: boolean;
  previewApplied: boolean;
} | null>(null);
export function SpotlightProvider({
  initial,
  children,
  preview = false,
  previewApplied = false,
}: {
  initial: FeedData;
  children: React.ReactNode;
  preview?: boolean;
  previewApplied?: boolean;
}) {
  const [data, set] = useState(initial),
    [index, select] = useState(0);
  useEffect(() => {
    if (preview) return;
    let active = true,
      pending = false,
      last = performance.now(),
      latest = initial,
      timer: ReturnType<typeof setTimeout>;
    const channel =
      typeof BroadcastChannel !== "undefined"
        ? new BroadcastChannel("puaic-events")
        : null;
    function schedule(d: FeedData) {
      latest = d;
      clearTimeout(timer);
      const delay = Math.min(
        55000,
        ...d.events.flatMap((e) =>
          [e.opens, e.deadline, e.start, e.end]
            .map((t) => Date.parse(t) - d.now + 80)
            .filter((t) => t > 0),
        ),
        ...(d.campaigns || []).map(c => Date.parse(c.end) - d.now + 80).filter(t => t > 0),
      );
      timer = setTimeout(refresh, Math.max(delay, 400));
    }
    async function refresh() {
      if (!active || pending || document.hidden) return;
      pending = true;
      last = performance.now();
      try {
        const r = await fetch("/api/spotlight", {
          cache: "no-store",
          signal: AbortSignal.timeout(10000),
        });
        if (!r.ok) throw Error();
        const json: FeedData = await r.json();
        if (active) {
          json.now += Math.round((performance.now() - last) / 2);
          set(json);
          schedule(json);
        }
      } catch {
        if (active) {
          set({ ...initial, events: [], campaigns: [], offline: true });
          clearTimeout(timer);
          timer = setTimeout(refresh, 55000);
        }
      } finally {
        pending = false;
      }
    }
    function focus() {
      if (document.hidden) clearTimeout(timer);
      else if (!pending) {
        if (performance.now() - last > 1500) void refresh();
        else schedule(latest);
      }
    }
    function restored(e: PageTransitionEvent) {
      if (e.persisted) void refresh();
    }
    schedule(initial);
    document.addEventListener("visibilitychange", focus);
    window.addEventListener("focus", focus);
    window.addEventListener("pageshow", restored);
    channel?.addEventListener("message", refresh);
    return () => {
      active = false;
      clearTimeout(timer);
      channel?.close();
      window.removeEventListener("focus", focus);
      window.removeEventListener("pageshow", restored);
      document.removeEventListener("visibilitychange", focus);
    };
  }, [initial, preview]);
  return (
    <Context.Provider
      value={{
        data,
        index: index % Math.max(data.events.length, 1),
        select,
        preview,
        previewApplied: preview&&previewApplied,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function Indicator() {
  const c = useContext(Context);
  if (!c || !c.data.settings.indicator || c.data.offline) return null;
  const e = c.data.events[c.index];
  if (!e) return null;
  return (
    <a className="heroSignal" href="#spotlight">
      <Activity size={16} />
      <span><T>{e.title}</T></span>
      <ArrowUpRight size={15} />
    </a>
  );
}
const pad = (n: number) => String(n).padStart(2, "0");
export function Dial({
  target,
  now,
  label,
  showClosed = false,
}: {
  target: number;
  now: number;
  label: string;
  showClosed?: boolean;
}) {
  const [time, set] = useState({
    base: now,
    left: Math.ceil((target - now) / 1000),
  });
  useEffect(() => {
    const start = performance.now();
    function tick() {
      if (document.hidden) return;
      const elapsed = performance.now() - start;
      set({
        base: now,
        left: Math.max(0, Math.ceil((target - now - elapsed) / 1000)),
      });
    }
    const t = setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [target, now]);
  const left = time.base === now ? time.left : Math.ceil((target - now) / 1000);
  if (left <= 0) return showClosed ? <p className="membershipClosed"><T>Applications closed</T></p> : null;
  return (
    <div className="spotClock">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle
          cx="50"
          cy="50"
          r="46"
          className="clockTicks"
          strokeDasharray="1.5 3.317"
          strokeWidth="5"
        />
        <circle cx="50" cy="50" r="37" strokeWidth="3" opacity=".2" />
        <circle
          cx="50"
          cy="50"
          r="37"
          pathLength="60"
          className="clockProgress"
          strokeLinecap="round"
          strokeWidth="3"
          strokeDasharray={(left % 60) + " 60"}
          transform="rotate(-90 50 50)"
        />
        <path className="clockHands" d="M50 50V29" transform={`rotate(${(left % 3600) / 10} 50 50)`} strokeWidth="4" strokeLinecap="round" />
        <path className="clockSeconds" d="M50 50V18" transform={`rotate(${(left % 60) * 6} 50 50)`} strokeWidth="2.5" strokeLinecap="round" />
        <circle className="clockCenter" cx="50" cy="50" r="3" strokeWidth="1" />
      </svg>
      <div>
        <small><T>{label}</T></small>
        <div className="digits" role="timer" aria-live="off">
          {[
            Math.floor(left / 86400),
            Math.floor(left / 3600) % 24,
            Math.floor(left / 60) % 60,
            left % 60,
          ].map((n, i) => (
            <div key={i}>
              <b key={n}>{pad(n)}</b>
              <span><T>{["Days", "Hours", "Min", "Sec"][i]}</T></span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
function calendar(e: Active) {
  const utc = (s: string) =>
    new Date(s).toISOString().replace(/[-:]/g, "").replace(".000", "");
  const clean = (s: string) =>
    s
      .replaceAll("\\", "\\\\")
      .replace(/[\r\n]+/g, " ")
      .replace(/[,;]/g, "\\$&");
  const text = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//PUAIC//Events//EN",
    "BEGIN:VEVENT",
    "UID:" + e.slug + "@puaic-website.vercel.app",
    "DTSTAMP:" + utc(e.opens),
    "DTSTART:" + utc(e.start),
    "DTEND:" + utc(e.end),
    "SUMMARY:" + clean(e.title),
    "LOCATION:" + clean(e.venue || ""),
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
  return "data:text/calendar;charset=utf-8," + encodeURIComponent(text);
}
function CampaignProgress({start,end,now}:{start:string;end:string;now:number}){
 const a=Date.parse(start),b=Date.parse(end);
 if(!Number.isFinite(a)||!Number.isFinite(b)||b<=a)return null;
 const elapsed=Math.max(0,Math.min(100,Math.floor((now-a)/(b-a)*100)));
 return <div className="signalSeats campaignProgress"><div><strong><T>Application period</T></strong><span>{elapsed}% <T>Time passed</T></span></div><div className="signalMeter" role="meter" aria-label="Application period elapsed" aria-valuemin={0} aria-valuemax={100} aria-valuenow={elapsed}><i style={{width:elapsed+"%"}}/></div><small><T>Applications close on</T> {date(end)}</small></div>;
}
export function RegistrationSpotlights() {
  const ctx = useContext(Context);
  const base = ctx?.data.now ?? 0;
  const [time, setTime] = useState({ base, now: base });
  const hasCampaigns = !!ctx?.data.campaigns?.length;
  useEffect(() => {
    if (!hasCampaigns) return;
    const start = performance.now();
    const tick = () => setTime({ base, now: base + performance.now() - start });
    const timer = setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [base, hasCampaigns]);
  const now = time.base === base ? time.now : base;
  const campaigns = (ctx?.data.campaigns || []).filter(c => Date.parse(c.end) > now);
  if (!ctx || ctx.data.offline || !campaigns.length) return <Spotlight />;
  const hasEvents = ctx.data.settings.enabled && ctx.data.events.length > 0;
  return (
    <div className={"registrationSpotlights wrap" + (hasEvents ? " registrationsDual" : "")}>
      {hasEvents && <Spotlight />}
      <section className="spotlight campaignSpotlight" aria-label="Membership recruitment">
        {campaigns.map(c => (
          <article className="signalPanel campaignPanel openRibbonCard" key={c.slug}>
            <div className="signalCopy">
              <div className="signalStatus"><i className="pulse" /><div className="openRibbon"><AppliedStatus kind="membership" slug={c.slug} label="Applications open" previewApplied={ctx.previewApplied}/></div></div>
              <h2><T>{c.title}</T></h2>
              <div className="signalFacts">
                <span><CalendarDays /><T>Application deadline</T>: {date(c.end)}</span>
              </div>
              <div className="signalActions">
                {ctx.preview ? <button type="button" className="btn" disabled><T>Apply for membership</T><ArrowRight size={18}/></button> : <Link className="btn" href="/membership#membership-application">
                  <T>Apply for membership</T><ArrowRight size={18} />
                </Link>}
              </div>
            </div>
            {hasEvents ? <div className="instruments"><Dial target={Date.parse(c.end)} now={base} label="Applications close in" /><CampaignProgress start={c.start} end={c.end} now={now}/></div> : <Dial target={Date.parse(c.end)} now={base} label="Applications close in" />}
          </article>
        ))}
      </section>
    </div>
  );
}
export function Spotlight() {
  const ctx = useContext(Context);
  const [stop, pause] = useState(false),
    [hover, hold] = useState(false),
    [focus, engage] = useState(false);
  const touch = useRef<number | null>(null);
  const count = ctx?.data.events.length || 0,
    idx = ctx?.index || 0,
    p = ctx?.data.settings,
    select = ctx?.select;
  useEffect(() => {
    if (
      !p ||
      !select ||
      count < 2 ||
      stop ||
      hover ||
      focus ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const id = setInterval(() => {
      if (!document.hidden) select((idx + 1) % count);
    }, p.interval * 1000);
    return () => clearInterval(id);
  }, [idx, count, stop, hover, focus, p, select]);
  if (!ctx || !p?.enabled || !select) return null;
  if (ctx.data.offline)
    return (
      <div className="wrap spotEmpty"><T>
        Live availability is temporarily unavailable.</T><T>{" "}</T>
        <Link href="/events"><T>View events</T></Link>
      </div>
    );
  const e = ctx.data.events[idx];
  if (!e)
    return p.empty ? (
      <section className="wrap spotEmpty">
        <Activity />
        <div>
          <h2><T>{p.headline}</T></h2>
          <p><T>{p.description}</T></p>
        </div>
        {p.archive && (
          <Link href="/events?view=past"><T>Explore past events ↗</T></Link>
        )}
      </section>
    ) : null;
  const t = clock(e, ctx.data.now, p),
    link = "/events/" + e.slug,
    wait = e.status === "Fully booked" && e.options?.waitlist;
  const step = (n: number) => {
    pause(true);
    select((idx + n + count) % count);
  };
  const unit = e.options?.team ? "team slot" : e.options?.seriesPeriod ? "session seat" : "seat";
  return (
    <section
      id="spotlight"
      aria-label="Featured events"
      aria-roledescription={count > 1 ? "carousel" : undefined}
      className="spotlight wrap"
      onMouseEnter={() => hold(true)}
      onMouseLeave={() => hold(false)}
      onFocus={() => engage(true)}
      onBlur={(ev) => {
        if (!ev.currentTarget.contains(ev.relatedTarget)) engage(false);
      }}
      onKeyDown={(ev) => {
        if (count > 1 && ["ArrowLeft", "ArrowRight"].includes(ev.key)) {
          ev.preventDefault();
          step(ev.key === "ArrowLeft" ? -1 : 1);
        }
      }}
      onTouchStart={(ev) => (touch.current = ev.touches[0].clientX)}
      onTouchEnd={(ev) => {
        if (count > 1 && touch.current !== null) {
          const dx = ev.changedTouches[0].clientX - touch.current;
          if (Math.abs(dx) > 60) step(dx < 0 ? 1 : -1);
          touch.current = null;
        }
      }}
    >
      {count > 1 && <div className="signalHead">
        <span className="eyebrow">
          <Activity size={17} /><T> Event spotlight
        </T></span>
        <div>
          {count > 1 && (
            <>
              <button aria-label="Previous event" onClick={() => step(-1)}>
                <ChevronLeft />
              </button>
              <span>
                {pad(idx + 1)} / {pad(count)}
              </span>
              <button aria-label="Next event" onClick={() => step(1)}>
                <ChevronRight />
              </button>
              <button
                aria-label={stop ? "Resume rotation" : "Pause rotation"}
                onClick={() => pause(!stop)}
              >
                <T>{stop ? <Play /> : <Pause />}</T>
              </button>
            </>
          )}
          <Link href="/events"><T>
            All events </T><ArrowUpRight size={16} />
          </Link>
        </div>
      </div>}
      <article className={"signalPanel" + (t.open ? " openRibbonCard" : "")} key={e.slug}>
        <div className="signalCopy">
          <div className="signalStatus">
            <i className={t.live ? "pulse" : ""} />
            {(t.live || !e.options?.seriesPeriod) && <T>{t.live ? e.options?.seriesPeriod?"Series ongoing":"Happening Now" : e.category}</T>}
            {t.open ? <div className="openRibbon"><AppliedStatus kind="event" slug={e.slug} label={e.status} previewApplied={ctx.previewApplied}/></div> : <span><T>{e.status}</T></span>}
          </div>
          <h2><T>{e.title}</T></h2>
          {!e.options?.seriesPeriod && <p><T>{e.description}</T></p>}
          <div className="signalFacts">
            <span>
              <CalendarDays />
              {e.options?.seriesPeriod || (date(e.start)+" - "+date(e.end))}
            </span>
            {e.venue && !e.options?.seriesPeriod && (
              <span>
                <MapPin />
                <T>{e.venue}</T>
              </span>
            )}
            {e.fee && <span><T>Fee · </T><T>{e.fee}</T></span>}
            {e.eligibility && <span><T>Eligibility · </T><T>{e.eligibility}</T></span>}
          </div>
          <div className="signalActions">
            {ctx.preview && (t.open || wait) && <button type="button" className="btn" disabled><T>{wait ? "Join waitlist" : "Register now"}</T><ArrowRight size={18}/></button>}
            {ctx.preview && <span className="textLink"><T>View event details</T><ArrowUpRight size={16}/></span>}
            {!ctx.preview && (t.open || wait) && (
              <Link href={link + "/register"} className="btn">
                <T>{wait ? "Join waitlist" : "Register now"}</T>
                <ArrowRight size={18} />
              </Link>
            )}
            {!ctx.preview && (
              <Link href={link} className="textLink"><T>
                View event details </T><ArrowUpRight size={16} />
              </Link>
            )}
          </div>
          {!ctx.preview && !e.options?.seriesPeriod && (
            <div className="signalLinks">
              {!e.options?.seriesPeriod&&<a href={calendar(e)} download={e.slug + ".ics"}>
                <CalendarPlus size={16} /><T>
                Add to calendar
              </T></a>}
              <Share url={link} />
            </div>
          )}
        </div>
        <div className="instruments">
          {e.image && (
            <div className="signalPoster">
              <Media key={e.image} src={e.image} alt={e.alt || e.title} />
            </div>
          )}
          {p.timer && (!e.options?.seriesPeriod||t.open||e.status==="Opening soon") && (
            <Dial target={t.target} now={ctx.data.now} label={t.label} />
          )}
          {p.seats !== "hidden" && (
            <div className="signalSeats">
              {e.left !== undefined && e.total !== undefined && (
                <div>
                  <strong>
                    <T>{e.left}</T> <T>{unit}</T>
                    <T>{e.left === 1 ? "" : "s"}</T><T> remaining
                  </T></strong>
                  <span>
                    {e.total - e.left} / <T>{e.total}</T><T> booked
                  </T></span>
                </div>
              )}
              {e.percent !== undefined && (
                <>
                  <div
                    className="signalMeter"
                    role="meter"
                    aria-label="Capacity filled"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={e.percent}
                  >
                    <i style={{ width: e.percent + "%" }} />
                  </div>
                  <small><T>{e.percent}</T><T>% capacity filled</T></small>
                </>
              )}
              {e.options?.unlimited && <strong><T>Unlimited </T><T>{unit}</T><T>s</T></strong>}
              {e.limited && t.open && <strong><T>Limited </T><T>{unit}</T><T>s</T></strong>}
            </div>
          )}
          {t.closing && (
            <p className="signalUrgent"><T>
              Registration closes within </T><T>{p.closing}</T><T> hours
            </T></p>
          )}
        </div>
      </article>
    </section>
  );
}
