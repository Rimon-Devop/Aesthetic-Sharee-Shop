"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Figure, Swatch, WeaveRibbon, shade } from "@/components/art/Silk";
import { REEL_META } from "@/lib/content";
import { film, photo } from "@/lib/media";
import { inr } from "@/lib/pricing";
import type { Product } from "@/lib/types";
import { useStore } from "./StoreContext";
import { scrollToStep, useStepPin } from "./Pin";
import { SectionHead } from "./Intro";
import { Arrow, ArrowLeft, Close, Heart, Pause, Play, Sound } from "./Icons";

/**
 * A reel: the real video when there is one (only the active reel plays, the rest show their poster),
 * otherwise a drawn looping "film".
 */
function ReelArt({
  p,
  seed,
  play = false,
  videoRef,
  muted = true,
  onTime,
  onEnded,
}: {
  p: Product;
  seed: number;
  play?: boolean;
  videoRef?: React.RefObject<HTMLVideoElement | null>;
  muted?: boolean;
  onTime?: (pct: number) => void;
  onEnded?: () => void;
}) {
  const clip = film("reels", p.slug);
  if (clip) {
    return (
      <div className="reel-art reel-art--video">
        {play ? (
          <video
            ref={videoRef}
            src={clip.src}
            poster={clip.poster}
            autoPlay
            muted={muted}
            loop={!onEnded}
            playsInline
            preload="metadata"
            onTimeUpdate={(e) => onTime?.((e.currentTarget.currentTime / (e.currentTarget.duration || 10)) * 100)}
            onEnded={onEnded}
          />
        ) : (
          <img src={clip.poster} alt="" loading="lazy" draggable={false} />
        )}
      </div>
    );
  }
  return (
    <div className="reel-art" style={{ ["--bg1" as string]: shade(p.palette.body, -0.75), ["--bg2" as string]: shade(p.palette.border, -0.35) }}>
      <span className="reel-art__glow" />
      <Figure palette={p.palette} seed={seed} pose={(seed % 3) as 0 | 1 | 2} className="reel-art__fig" />
      <span className="reel-art__sparks" />
    </div>
  );
}

/* ── Silk, in motion ───────────────────────────────────────────────────── */

export function Reels() {
  const { bySection } = useStore();
  const reels = [...bySection("reels"), ...bySection("muse").slice(0, 4)];
  const [i, setI] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const section = useRef<HTMLElement>(null);
  useStepPin(section, reels.length, setI, 45);
  const show = (n: number) => {
    const t = Math.max(0, Math.min(reels.length - 1, n));
    if (!scrollToStep(section.current, t, reels.length)) setI(t);
  };

  return (
    <section className="section reels pin is-in" ref={section}>
      <div className="pin__sticky">
      <SectionHead
        eyebrow="The muse reels"
        title="Silk,"
        accent="in motion."
        note="Drapes filmed where they're worn: lamp rooms, temple lanes, a morning by the sea. Tap the centre reel to watch it full screen with sound."
      >
        <div className="arrows">
          <button onClick={() => show(i - 1)} aria-label="Previous reel" disabled={i === 0}>
            <ArrowLeft size={14} />
          </button>
          <button onClick={() => show(i + 1)} aria-label="Next reel" disabled={i === reels.length - 1}>
            <Arrow size={14} />
          </button>
        </div>
      </SectionHead>
      <div className="reels__stage">
        {reels.map((p, n) => {
          const off = n - i;
          const meta = REEL_META[p.slug] ?? { place: p.weave, length: "0:10" };
          return (
            <button
              key={p.id}
              className={`reel ${off === 0 ? "is-on" : ""}`}
              style={{ ["--off" as string]: off, ["--abs" as string]: Math.abs(off), zIndex: 20 - Math.abs(off) }}
              onClick={() => (off === 0 ? setOpen(n) : show(n))}
              aria-label={off === 0 ? `Play ${p.name}` : `Show ${p.name}`}
              tabIndex={Math.abs(off) > 2 ? -1 : 0}
            >
              <ReelArt p={p} seed={n} play={off === 0 && open === null} />
              <span className="reel__top">
                <span>● Reel {String(n + 1).padStart(2, "0")}</span>
                <span>{meta.length}</span>
              </span>
              {off === 0 && (
                <span className="reel__play">
                  <Play size={16} />
                </span>
              )}
              <span className="reel__cap">
                <small>{p.weave}</small>
                <b>{p.name}</b>
                <em>{meta.place}</em>
              </span>
            </button>
          );
        })}
      </div>
      </div>
      {open !== null && <ReelViewer reels={reels} start={open} onClose={() => setOpen(null)} />}
    </section>
  );
}

function ReelViewer({ reels, start, onClose }: { reels: Product[]; start: number; onClose: () => void }) {
  const { add, toggleWish, wish } = useStore();
  const [n, setN] = useState(start);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const p = reels[n];
  const meta = REEL_META[p.slug] ?? { place: p.weave, length: "0:10" };
  const hasVideo = Boolean(film("reels", p.slug));
  const next = useCallback(() => setN((x) => (x + 1) % reels.length), [reels.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setN((x) => (x + 1) % reels.length);
      if (e.key === "ArrowLeft") setN((x) => (x - 1 + reels.length) % reels.length);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose, reels.length]);

  useEffect(() => {
    setProgress(0);
    setPaused(false);
  }, [n]);

  // Real video: pause/play the element. Drawn reel: a timer drives the progress bar.
  useEffect(() => {
    const v = video.current;
    if (hasVideo && v) {
      if (paused) v.pause();
      else v.play().catch(() => {
        // Browsers can block sound until the visitor interacts; fall back to muted.
        setMuted(true);
      });
      return;
    }
    if (paused) return;
    const t = setInterval(() => {
      setProgress((x) => {
        if (x >= 100) {
          next();
          return 0;
        }
        return x + 1.2;
      });
    }, 60);
    return () => clearInterval(t);
  }, [paused, hasVideo, n, next]);

  const prev = reels[(n - 1 + reels.length) % reels.length];
  const after = reels[(n + 1) % reels.length];
  return (
    <div className="viewer" role="dialog" aria-modal="true" aria-label={`${p.name} reel`} onClick={onClose}>
      <button className="viewer__peek viewer__peek--l" onClick={(e) => (e.stopPropagation(), setN((x) => (x - 1 + reels.length) % reels.length))} aria-label={`Previous: ${prev.name}`}>
        <ReelArt p={prev} seed={n - 1} />
        <span>{prev.name}</span>
      </button>
      <div className={`viewer__phone ${paused ? "is-paused" : ""}`} onClick={(e) => (e.stopPropagation(), setPaused((v) => !v))}>
        <div className="viewer__bar">
          <span style={{ width: `${progress}%` }} />
        </div>
        <div className="viewer__head">
          <span className="viewer__avatar">T</span>
          <span>
            <b>thari</b>
            <small>{meta.place}</small>
          </span>
          <span className="viewer__icons">
            {hasVideo && (
              <button onClick={(e) => (e.stopPropagation(), setMuted((m) => !m))} aria-label={muted ? "Turn sound on" : "Mute"} className={muted ? "is-muted" : ""}>
                <Sound size={16} />
              </button>
            )}
            <button onClick={(e) => (e.stopPropagation(), onClose())} aria-label="Close">
              <Close size={16} />
            </button>
          </span>
        </div>
        <ReelArt key={p.id} p={p} seed={n} play videoRef={video} muted={muted} onTime={setProgress} onEnded={next} />
        {paused && (
          <span className="viewer__paused">
            <Play size={22} />
          </span>
        )}
        <div className="viewer__foot" onClick={(e) => e.stopPropagation()}>
          <small>{p.weave}</small>
          <h3>{p.name}</h3>
          <p>{p.description}</p>
          <div className="viewer__buy">
            <b>{inr(p.price)}</b>
            <button className="btn btn--maroon btn--sm" onClick={() => add(p)}>
              Add to bag
            </button>
            <button className={`icon-btn icon-btn--light ${wish.includes(p.id) ? "is-on" : ""}`} onClick={() => toggleWish(p.id)} aria-label="Save">
              <Heart size={14} filled={wish.includes(p.id)} />
            </button>
          </div>
        </div>
      </div>
      <button className="viewer__peek viewer__peek--r" onClick={(e) => (e.stopPropagation(), next())} aria-label={`Next: ${after.name}`}>
        <ReelArt p={after} seed={n + 1} />
        <span>{after.name}</span>
      </button>
    </div>
  );
}

/* ── The Bridal Collection ─────────────────────────────────────────────── */

export function Bridal() {
  const { bySection, add, toggleWish, wish } = useStore();
  const items = bySection("bridal");
  const [i, setI] = useState(0);
  const section = useRef<HTMLElement>(null);
  useStepPin(section, items.length, setI, 45);
  const p = items[i];
  if (!p) return null;
  const show = (n: number) => {
    const t = Math.max(0, Math.min(items.length - 1, n));
    if (!scrollToStep(section.current, t, items.length)) setI(t);
  };
  const go = (d: number) => show(i + d);
  return (
    <section id="bridal" className="section bridal pin is-in" ref={section}>
      <div className="pin__sticky">
      <SectionHead eyebrow="For the muhurtham and every vow after" title="The Bridal" accent="Collection" center />
      <div className="bridal__arc">
        {items.map((q, n) => {
          const off = n - i;
          return (
            <button
              key={q.id}
              className={`arch ${off === 0 ? "is-on" : ""}`}
              style={{ ["--off" as string]: off, ["--abs" as string]: Math.abs(off), zIndex: 20 - Math.abs(off) }}
              onClick={() => show(n)}
              aria-label={q.name}
            >
              {photo("bridal", q.slug) ? (
                <img src={photo("bridal", q.slug)!} alt={`${q.name}, ${q.weave}`} className="arch__img" loading="lazy" draggable={false} />
              ) : (
                <>
                  <span className="arch__bg" style={{ ["--bg1" as string]: shade(q.palette.body, -0.45), ["--bg2" as string]: shade(q.palette.border, 0.15) }} />
                  <Figure palette={q.palette} seed={n + 1} pose={(n % 2) as 0 | 1} className="arch__fig" />
                </>
              )}
            </button>
          );
        })}
      </div>
      <div className="bridal__info" key={p.id}>
        <h3>{p.name}</h3>
        <small>{p.weave}</small>
        <div className="bridal__price">
          <b>{inr(p.price)}</b>
          {p.compareAt && <s>{inr(p.compareAt)}</s>}
        </div>
        <div className="bridal__ctl">
          <button className="icon-btn" onClick={() => go(-1)} aria-label="Previous">
            <ArrowLeft size={14} />
          </button>
          <button className="btn btn--maroon btn--sm" onClick={() => add(p)}>
            Add to cart
          </button>
          <button className={`icon-btn ${wish.includes(p.id) ? "is-on" : ""}`} onClick={() => toggleWish(p.id)} aria-label="Save">
            <Heart size={14} filled={wish.includes(p.id)} />
          </button>
          <button className="icon-btn" onClick={() => go(1)} aria-label="Next">
            <Arrow size={14} />
          </button>
        </div>
        <div className="dots">
          {items.map((_, n) => (
            <span key={n} className={n === i ? "is-on" : ""} />
          ))}
        </div>
      </div>
      </div>
    </section>
  );
}

/* ── Three silks, one weave ────────────────────────────────────────────── */

export function Weave() {
  const { bySection, addMany } = useStore();
  const silks = bySection("weave");
  const [picked, setPicked] = useState<number[]>([]);
  const [hover, setHover] = useState<number | null>(null);
  const chosen = picked.map((id) => silks.find((s) => s.id === id)!).filter(Boolean);
  const preview = hover != null ? silks.find((s) => s.id === hover) : chosen[chosen.length - 1] ?? silks[0];
  const full = chosen.reduce((s, p) => s + p.price, 0);
  const price = chosen.length === 3 ? Math.round(full * 0.9) : full;
  const ribbon = chosen.length ? chosen : silks.slice(0, 1);

  const toggle = (id: number) =>
    setPicked((x) => (x.includes(id) ? x.filter((v) => v !== id) : x.length >= 3 ? [...x.slice(1), id] : [...x, id]));

  return (
    <section id="weave" className="section weave">
      <div className="weave__top">
        <span>Your weave</span>
        <span>Any three silks, 10% off</span>
      </div>
      <SectionHead title="Three silks," accent="one weave." center />
      <div className="weave__ribbon" aria-hidden="true">
        <WeaveRibbon
          key={ribbon.map((r) => r.id).join("-")}
          palettes={ribbon.map((r) => r.palette)}
          images={ribbon.map((r) => photo("weave", r.slug))}
          className="weave__cloth"
        />
        <svg className="weave__thread" viewBox="0 0 1200 120" preserveAspectRatio="none">
          <path d="M0 20 C300 120 700 40 1200 110" />
        </svg>
      </div>
      <div className="weave__bottom">
        <ol className="weave__slots">
          {[0, 1, 2].map((k) => (
            <li key={k} className={chosen[k] ? "is-full" : ""}>
              <span>{["I", "II", "III"][k]}</span>
              {chosen[k] ? (
                <>
                  {chosen[k].name}
                  <button onClick={() => toggle(chosen[k].id)} aria-label={`Remove ${chosen[k].name}`}>
                    ×
                  </button>
                </>
              ) : (
                <em>A thread, waiting</em>
              )}
            </li>
          ))}
        </ol>
        <div className="weave__picker">
          <b className="weave__name">
            {preview?.name} <small>{preview && inr(preview.price)}</small>
          </b>
          <div className="weave__orbs">
            {silks.map((s) => (
              <button
                key={s.id}
                className={`orb ${picked.includes(s.id) ? "is-on" : ""}`}
                onMouseEnter={() => setHover(s.id)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(s.id)}
                onBlur={() => setHover(null)}
                onClick={() => toggle(s.id)}
                aria-pressed={picked.includes(s.id)}
                aria-label={s.name}
              >
                {photo("weave", s.slug) ? <img src={photo("weave", s.slug)!} alt="" draggable={false} /> : <Swatch palette={s.palette} round />}
                {picked.includes(s.id) && <i>{picked.indexOf(s.id) + 1}</i>}
              </button>
            ))}
          </div>
        </div>
        <div className="weave__price">
          <div>
            {chosen.length === 3 && <s>{inr(full)}</s>}
            <b>{inr(price)}</b>
          </div>
          <small>{chosen.length < 3 ? `${3 - chosen.length} more to weave` : "Woven. 10% off applied"}</small>
          <button className="btn btn--gold btn--sm" disabled={chosen.length < 3} onClick={() => (addMany(chosen), setPicked([]))}>
            Add the weave to bag
          </button>
        </div>
      </div>
    </section>
  );
}
