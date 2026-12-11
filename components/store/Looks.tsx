"use client";

import { useMemo, useRef, useState } from "react";
import { Figure } from "@/components/art/Silk";
import { photo } from "@/lib/media";
import { slugify } from "@/lib/slug";
import { Thumb } from "./Thumb";
import { LOOKS } from "@/lib/content";
import { inr } from "@/lib/pricing";
import type { Product } from "@/lib/types";
import { CATEGORY_LABELS } from "@/lib/types";
import { useStore } from "./StoreContext";
import { scrollToStep, useStepPin, useTrackPin } from "./Pin";
import { SectionHead } from "./Intro";
import { Arrow, ArrowLeft, Bag, Heart, Plus } from "./Icons";

/* ── Six Moods ─────────────────────────────────────────────────────────── */

export function Moods() {
  const { bySection, setQuick } = useStore();
  const moods = bySection("moods").slice(0, 6);
  return (
    <section className="section moods" aria-labelledby="moods-h">
      <SectionHead
        eyebrow="The Thari archive"
        title="Six Moods."
        accent="Timeless Drapes"
        note="Woven by hand, worn for a lifetime. Six silk stories, from quiet mornings to festive evenings."
      />
      <div className="moods__row">
        {moods.map((p, i) => (
          <button key={p.id} className="mood reveal" style={{ ["--d" as string]: `${i * 70}ms` }} onClick={() => setQuick(p)}>
            <span className="mood__arch">
              {photo("moods", p.slug) ? (
                <img src={photo("moods", p.slug)!} alt={`${p.name}, ${p.weave}`} className="mood__img" loading="lazy" />
              ) : (
                <Figure palette={p.palette} seed={i} pose={(i % 2) as 0 | 1} className="mood__fig" />
              )}
            </span>
            <span className="mood__label">{p.weave}</span>
            <span className="mood__name">{p.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

/* ── Try the Look ──────────────────────────────────────────────────────── */

export function TryLook() {
  const { bySlug, addMany, add, toggleWish, wish, setQuick } = useStore();
  const looks = useMemo(
    () =>
      LOOKS.map((l) => ({ ...l, items: l.pieces.map(bySlug).filter(Boolean) as Product[] })).filter((l) => l.items[0]?.category !== "jewellery" && l.items.length),
    [bySlug]
  );
  const [i, setI] = useState(0);
  const section = useRef<HTMLElement>(null);
  useStepPin(section, looks.length, setI);
  const look = looks[i];
  if (!look) return null;
  const total = look.items.reduce((s, p) => s + p.price, 0);
  const saree = look.items[0];
  const blouse = look.items.find((p) => p.category.includes("blouse"));
  const show = (n: number) => {
    const t = Math.max(0, Math.min(looks.length - 1, n));
    if (!scrollToStep(section.current, t, looks.length)) setI(t);
  };
  const go = (d: number) => show(i + d);

  return (
    <section id="look" className="section look pin is-in" ref={section}>
      <div className="pin__sticky look__inner">
      <div className="look__stage">
        <SectionHead eyebrow="Styled head to toe" title="Try the" accent="Look." note={`${looks.length} looks, styled head to toe. Tap a look to see the pieces.`} />
        <div className="look__figs">
          {looks.map((l, n) => {
            const off = n - i;
            const s = l.items[0];
            const b = l.items.find((p) => p.category.includes("blouse"));
            return (
              <button
                key={l.name}
                className={`look__fig ${off === 0 ? "is-on" : ""}`}
                style={{ ["--off" as string]: off, ["--abs" as string]: Math.abs(off) }}
                onClick={() => show(n)}
                aria-label={`Look: ${l.name}`}
                aria-pressed={off === 0}
              >
                {photo("looks", slugify(l.name)) ? (
                  <img src={photo("looks", slugify(l.name))!} alt={`${l.name} look`} className="look__img" loading="lazy" />
                ) : (
                  <Figure palette={s.palette} blouse={b?.palette.body} seed={n + 1} pose={(n % 3) as 0 | 1 | 2} />
                )}
              </button>
            );
          })}
        </div>
        <div className="look__nav">
          <button onClick={() => go(-1)} aria-label="Previous look" disabled={i === 0}>
            <ArrowLeft size={16} />
          </button>
          <div>
            <strong>{look.name}</strong>
            <span>
              {i + 1} of {looks.length} · {look.note}
            </span>
          </div>
          <button onClick={() => go(1)} aria-label="Next look" disabled={i === looks.length - 1}>
            <Arrow size={16} />
          </button>
        </div>
      </div>

      <aside className="look__panel" aria-label="In this look">
        <span className="look__panel-h">In this look</span>
        <ul>
          {look.items.map((p) => (
            <li key={p.id}>
              <span className="look__thumb" role="button" tabIndex={0} onClick={() => setQuick(p)} onKeyDown={(e) => e.key === "Enter" && setQuick(p)} aria-label={`View ${p.name}`}>
                <Thumb slug={p.slug} palette={p.palette} category={p.category} fallback={p.category.includes("blouse") ? "hanging" : "swatch"} />
              </span>
              <span className="look__info">
                <small>THARI · {CATEGORY_LABELS[p.category]}</small>
                <b>{p.name}</b>
                <em>{inr(p.price)}</em>
              </span>
              <button className={`icon-btn ${wish.includes(p.id) ? "is-on" : ""}`} aria-label="Save" onClick={() => toggleWish(p.id)}>
                <Heart size={14} filled={wish.includes(p.id)} />
              </button>
              <button className="icon-btn" aria-label={`Add ${p.name}`} onClick={() => add(p, { size: p.category.includes("blouse") ? "36" : undefined })}>
                <Plus size={14} />
              </button>
            </li>
          ))}
        </ul>
        <div className="look__total">
          <div>
            <small>Complete the look</small>
            <span>
              {look.items.length} pieces · {saree.weave}
              {blouse ? " + blouse" : ""}
            </span>
          </div>
          <b>{inr(total)}</b>
        </div>
        <button className="btn btn--maroon btn--block" onClick={() => addMany(look.items)}>
          Add full look to bag <span className="btn__dot"><Bag size={12} /></span>
        </button>
      </aside>
      </div>
    </section>
  );
}

/* ── Pick a Silk ───────────────────────────────────────────────────────── */

export function PickSilk() {
  const { bySection, add, toggleWish, wish, setQuick } = useStore();
  const items = bySection("pick");
  const track = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  // Cards ride a gentle wave as they slide past, like the original.
  useTrackPin(section, track, [items.length], () => {
    const t = track.current;
    if (!t) return;
    const mid = window.innerWidth / 2;
    t.querySelectorAll<HTMLElement>(".pcard").forEach((c) => {
      const r = c.getBoundingClientRect();
      const d = (r.left + r.width / 2 - mid) / window.innerWidth;
      c.style.setProperty("--wy", `${(Math.sin(d * Math.PI * 2.2) * 18).toFixed(1)}px`);
      c.style.setProperty("--wr", `${(d * 7).toFixed(2)}deg`);
    });
  });

  const tilt = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--rx", `${-y * 14}deg`);
    el.style.setProperty("--ry", `${x * 18}deg`);
    el.style.setProperty("--gx", `${(x + 0.5) * 100}%`);
    el.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
  };
  const reset = (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };

  return (
    <section id="pick" className="section pick pin is-in" ref={section}>
      <div className="pin__sticky">
      <SectionHead title="Pick a" accent="Silk">
        <p>
          Tilt a card, press it, poke the silk. Hit <span className="inline-plus">+</span> to drop a saree into your bag.
        </p>
        <span className="drag-hint">↓ Scroll to browse</span>
      </SectionHead>
      <div className="pick__track" ref={track}>
        {items.map((p, i) => (
          <article
            key={p.id}
            className="pcard"
            style={{ ["--card" as string]: p.palette.card ?? p.palette.body, ["--tilt" as string]: `${(i % 2 ? 1 : -1) * (2 + (i % 3))}deg` }}
            onPointerMove={tilt}
            onPointerLeave={reset}
          >
            <h3 className="pcard__name">{p.name}</h3>
            <button className="pcard__art" onClick={() => setQuick(p)} aria-label={`View ${p.name}`}>
              {photo("pick", p.slug) ? (
                <img src={photo("pick", p.slug)!} alt={p.name} loading="lazy" draggable={false} />
              ) : (
                <Figure palette={p.palette} seed={i + 2} pose={(i % 3) as 0 | 1 | 2} />
              )}
            </button>
            <span className="pcard__price">{inr(p.price)}</span>
            <button className={`pcard__wish ${wish.includes(p.id) ? "is-on" : ""}`} aria-label="Save" onClick={() => toggleWish(p.id)}>
              <Heart size={13} filled={wish.includes(p.id)} />
            </button>
            <button className="pcard__add" aria-label={`Add ${p.name} to bag`} onClick={() => add(p)}>
              <Plus size={16} />
            </button>
            <span className="pcard__glare" />
          </article>
        ))}
      </div>
      </div>
    </section>
  );
}
