"use client";

import { useEffect, useRef, useState } from "react";
import { Showroom } from "@/components/art/Scenes";
import { asset } from "@/lib/asset";
import { TICKER } from "@/lib/content";
import { Arrow } from "./Icons";

/** Theatre curtain film that rises on the first visit of the session, then fades away. */
export function Loader() {
  const [stage, setStage] = useState<"show" | "fade" | "done">("show");
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("thari.intro") === "1";
      sessionStorage.setItem("thari.intro", "1");
    } catch {}
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen || reduce) return setStage("done");
    document.body.style.overflow = "hidden";
    const v = video.current;
    if (v) {
      v.playbackRate = 1.5;
      v.play().catch(() => setStage("fade"));
    }
    // Safety net if the video can't load or play.
    const t = setTimeout(() => setStage("fade"), 6500);
    return () => {
      clearTimeout(t);
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    if (stage !== "fade") return;
    document.body.style.overflow = "";
    const t = setTimeout(() => setStage("done"), 900);
    return () => clearTimeout(t);
  }, [stage]);

  if (stage === "done") return null;
  return (
    <div className={`loader ${stage === "fade" ? "is-fading" : ""}`} aria-hidden="true">
      <video
        ref={video}
        className="loader__video"
        src={asset("/media/intro/curtain-lift.mp4")}
        poster={asset("/media/intro/curtain-lift-poster.webp")}
        muted
        playsInline
        preload="auto"
        onTimeUpdate={(e) => e.currentTarget.currentTime >= 6.2 && setStage("fade")}
        onEnded={() => setStage("fade")}
        onError={() => setStage("fade")}
      />
      <div className="loader__brand">
        <span className="loader__word">THARI</span>
        <span className="loader__sub">Kanchipuram Silks · Est. 1962</span>
        <span className="loader__bar" />
      </div>
      <button className="loader__skip" onClick={() => setStage("fade")} aria-label="Skip intro">
        Skip
      </button>
    </div>
  );
}

const SLIDES = [
  {
    title: "Woven for the Divine.",
    copy: "THARI brings the temple looms of Kanchipuram home. Kanjivaram silk in heritage colours, woven in real zari and finished by hand.",
    tag: "Kanchipuram · since 1962",
    image: "/media/hero/slide-1.webp",
    alt: "A woman in a maroon Kanjivaram silk saree with a gold zari border, standing in a temple courtyard",
  },
  {
    title: "Made to move with you.",
    copy: "Heavy enough to fall true, soft enough to dance in. Silks for the mandapam, the reception and every day after.",
    tag: "The drape",
    image: "/media/hero/slide-2.webp",
    alt: "A woman in an old-gold Kanjivaram saree walking through a temple courtyard, her pallu lifting behind her",
  },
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
            {s.image ? (
              <div className="hero__photo">
                <img src={asset(s.image)} alt="" className="hero__photo-bg" />
                <img src={asset(s.image)} alt={s.alt} className="hero__photo-main" fetchPriority={n === 0 ? "high" : "auto"} />
              </div>
            ) : (
              <Showroom variant={n as 0 | 1} className="hero__art" />
            )}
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
