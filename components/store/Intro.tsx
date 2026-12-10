"use client";

import { useEffect, useState } from "react";
import { Curtain, Showroom } from "@/components/art/Scenes";
import { TICKER } from "@/lib/content";
import { Arrow } from "./Icons";

/** Silk curtain that lifts on first visit of the session. */
export function Loader() {
  const [stage, setStage] = useState<"show" | "lift" | "done">("show");
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("thari.intro") === "1";
      sessionStorage.setItem("thari.intro", "1");
    } catch {}
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen || reduce) return setStage("done");
    const a = setTimeout(() => setStage("lift"), 1500);
    const b = setTimeout(() => setStage("done"), 2700);
    return () => (clearTimeout(a), clearTimeout(b));
  }, []);
  if (stage === "done") return null;
  return (
    <div className={`loader ${stage === "lift" ? "is-lifting" : ""}`} aria-hidden="true">
      <Curtain className="loader__curtain" />
      <svg className="loader__edge" viewBox="0 0 1200 80" preserveAspectRatio="none">
        <path d="M0 0 H1200 V30 C1050 80 900 10 750 50 C600 90 450 20 300 55 C180 80 80 40 0 60Z" fill="#7c0a14" />
      </svg>
      <div className="loader__brand">
        <span className="loader__word">THARI</span>
        <span className="loader__sub">Kanchipuram Silks · Est. 1962</span>
        <span className="loader__bar" />
      </div>
    </div>
  );
}

const SLIDES = [
  { title: "Woven for the Divine.", copy: "THARI brings the temple looms of Kanchipuram home. Kanjivaram silk in heritage colours, woven in real zari and finished by hand.", tag: "Kanchipuram · since 1962" },
  { title: "Made to move with you.", copy: "Heavy enough to fall true, soft enough to dance in. Silks for the mandapam, the reception and every day after.", tag: "The drape" },
];

export function Hero() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setI((x) => (x + 1) % SLIDES.length), 6000);
    return () => clearInterval(t);
  }, [paused]);
  return (
    <section id="home" className="hero" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="hero__frame">
        {SLIDES.map((s, n) => (
          <div key={n} className={`hero__slide ${n === i ? "is-on" : ""}`} aria-hidden={n !== i}>
            <Showroom variant={n as 0 | 1} className="hero__art" />
          </div>
        ))}
        <div className="hero__copy" key={i}>
          <span className="eyebrow eyebrow--light">{SLIDES[i].tag}</span>
          <h1>{SLIDES[i].title}</h1>
          <p>{SLIDES[i].copy}</p>
          <div className="hero__ctas">
            <a href="#look" className="btn btn--maroon">
              Try the Look <span className="btn__dot"><Arrow size={12} /></span>
            </a>
            <a href="#rack" className="btn btn--light">
              Browse the Rack <Arrow size={14} />
            </a>
          </div>
        </div>
        <div className="hero__dots" role="tablist" aria-label="Hero slides">
          {SLIDES.map((_, n) => (
            <button key={n} role="tab" aria-selected={n === i} aria-label={`Slide ${n + 1}`} className={n === i ? "is-on" : ""} onClick={() => setI(n)} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function Ticker() {
  const row = [...TICKER, ...TICKER];
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker__track">
        {[0, 1].map((k) => (
          <span key={k} className="ticker__run">
            {row.map((t, n) => {
              const [head, ...rest] = t.split(" — ");
              return (
                <span key={n}>
                  <b>{head}</b> {rest.join(" — ")} <i>✦</i>
                </span>
              );
            })}
          </span>
        ))}
      </div>
    </div>
  );
}

export function SectionHead({
  eyebrow,
  title,
  accent,
  note,
  center,
  children,
}: {
  eyebrow?: string;
  title: string;
  accent: string;
  note?: string;
  center?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className={`shead ${center ? "shead--center" : ""}`}>
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2>
          {title} <span className="accent">{accent}</span>
        </h2>
      </div>
      {(note || children) && (
        <div className="shead__note">
          {note && <p>{note}</p>}
          {children}
        </div>
      )}
    </div>
  );
}
