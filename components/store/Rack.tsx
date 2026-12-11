"use client";

import { useEffect, useRef, useState } from "react";
import { Figure, Hanging, shade } from "@/components/art/Silk";
import { film as filmOf, photo } from "@/lib/media";
import { inr } from "@/lib/pricing";
import { CATEGORY_LABELS, type Category } from "@/lib/types";
import { useStore } from "./StoreContext";
import { useTrackPin } from "./Pin";
import { SectionHead } from "./Intro";
import { Arrow, Bag, Plus } from "./Icons";

const RAIL_CATS: Category[] = ["silk-saree", "half-saree", "full-sleeve-blouse", "half-sleeve-blouse", "checked-saree", "zari-brocade"];

/* ── The Rack ──────────────────────────────────────────────────────────── */

export function Rail() {
  const { bySection, setQuick } = useStore();
  const all = bySection("rail");
  const [cat, setCat] = useState<Category | "all">("all");
  const shown = cat === "all" ? all : all.filter((p) => p.category === cat);
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  useTrackPin(section, track, [cat, shown.length]);
  const pick = (c: Category | "all") => {
    setCat(c);
    // Start the new row from its first piece.
    const s = section.current;
    if (s && s.getBoundingClientRect().top < 0) window.scrollTo({ top: s.getBoundingClientRect().top + window.scrollY + 1 });
  };
  return (
    <section id="rack" className="section rail pin is-in" ref={section}>
      <div className="pin__sticky">
      <SectionHead eyebrow="The collection" title="Every silk," accent="on the rail." center />
      <div className="chips" role="tablist" aria-label="Filter the rack">
        <button role="tab" aria-selected={cat === "all"} className={cat === "all" ? "is-on" : ""} onClick={() => pick("all")}>
          All pieces <span>{all.length}</span>
        </button>
        {RAIL_CATS.map((c) => {
          const n = all.filter((p) => p.category === c).length;
          if (!n) return null;
          return (
            <button key={c} role="tab" aria-selected={cat === c} className={cat === c ? "is-on" : ""} onClick={() => pick(c)}>
              {CATEGORY_LABELS[c]} <span>{n}</span>
            </button>
          );
        })}
      </div>
      <div className="rail__wrap">
        <div className="rail__bar" />
        <div className="rail__items" key={cat} ref={track}>
          {shown.map((p, i) => (
            <button
              key={p.id}
              className={`hanger ${photo("rack", p.slug) ? "hanger--photo" : ""}`}
              style={{ ["--d" as string]: `${i * 45}ms` }}
              onClick={() => setQuick(p)}
              aria-label={`${p.name}, ${inr(p.price)}`}
            >
              {photo("rack", p.slug) ? (
                <img src={photo("rack", p.slug)!} alt="" loading="lazy" draggable={false} />
              ) : (
                <Hanging palette={p.palette} category={p.category} />
              )}
              <span className="hanger__tag">
                <b>{p.name}</b>
                {inr(p.price)}
              </span>
            </button>
          ))}
        </div>
      </div>
      <p className="rail__hint">Scroll to walk the rail. Tap a piece to take it off.</p>
      </div>
    </section>
  );
}

/* ── The Muse ──────────────────────────────────────────────────────────── */

export function Muse() {
  const { bySection, add, count, setCartOpen } = useStore();
  const items = bySection("muse").slice(0, 10);
  const track = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  // Cards slide past on an arc: the further from centre, the lower and more tilted.
  useTrackPin(section, track, [items.length], () => {
    const t = track.current;
    if (!t) return;
    const mid = window.innerWidth / 2;
    t.querySelectorAll<HTMLElement>(".muse__card").forEach((c) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty("--k", ((r.left + r.width / 2 - mid) / window.innerWidth).toFixed(3));
    });
  });

  return (
    <section id="muse" className="section muse pin is-in" ref={section}>
      <div className="pin__sticky">
      <SectionHead
        eyebrow="The muse arc"
        title="Draped in devotion."
        accent="Worn in light."
        note="Ten silks, ten muses: Banarasi, Paithani, Kanjivaram and more, shown as they're meant to be worn. Pause on a drape and add it to your cart."
      >
        <span className="drag-hint">↓ Scroll to explore</span>
      </SectionHead>
      <div className="muse__track" ref={track}>
        {items.map((p, i) => (
          <article
            key={p.id}
            className="muse__card"
            style={{ ["--bg1" as string]: shade(p.palette.body, -0.7), ["--bg2" as string]: shade(p.palette.body, -0.25) }}
          >
            <span className="muse__num">{String(i + 1).padStart(2, "0")}</span>
            {photo("muse", p.slug) ? (
              <img src={photo("muse", p.slug)!} alt={`${p.name}, ${p.weave}`} className="muse__img" loading="lazy" draggable={false} />
            ) : (
              <Figure palette={p.palette} seed={i + 4} pose={(i % 3) as 0 | 1 | 2} className="muse__fig" />
            )}
            <div className="muse__copy">
              <small>{p.weave}</small>
              <h3>{p.name}</h3>
              <p>{p.description}</p>
              <div className="muse__buy">
                <b>{inr(p.price)}</b>
                <button onClick={() => add(p)}>
                  Add to cart <Plus size={12} />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      <div className="muse__ribbon" aria-hidden="true">
        <div>
          {Array.from({ length: 4 }, (_, k) => (
            <span key={k}>
              Ten silks. <em>Ten muses.</em> <i>✦</i> Every thread <em>an offering.</em> <i>✦</i> Woven by hand. <em>Worn in devotion.</em> <i>✦</i>{" "}
            </span>
          ))}
        </div>
      </div>
      <div className="center-ctas">
        <button className="btn btn--maroon" onClick={() => setCartOpen(true)}>
          View cart · {count} <span className="btn__dot"><Bag size={12} /></span>
        </button>
        <a className="btn btn--ghost" href="#rack">
          Shop the Rack <Arrow size={14} />
        </a>
      </div>
      </div>
    </section>
  );
}

/* ── Feel the drape (the "muse film") ──────────────────────────────────── */

export function FeelDrape() {
  const { bySection, addMany } = useStore();
  const muse = bySection("muse");
  const film = muse.slice(0, 3);
  const side = muse.slice(3, 9);
  const [playing, setPlaying] = useState(true);
  const video = useRef<HTMLVideoElement>(null);
  const clip = filmOf("film", "feel-the-drape");
  const lead = film[0];

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (playing) v.play().catch(() => setPlaying(false));
    else v.pause();
  }, [playing]);

  if (!lead) return null;
  const tile = (p: (typeof side)[number], i: number, r: number) => (
    <span key={p.id} className="drape__tile" style={{ ["--r" as string]: `${r}deg` }}>
      {photo("muse", p.slug) ? <img src={photo("muse", p.slug)!} alt={p.name} loading="lazy" /> : <Figure palette={p.palette} seed={i} />}
    </span>
  );
  return (
    <section className="section drape">
      <div className="drape__side">{side.slice(0, 3).map((p, i) => tile(p, i, (i - 1) * 3))}</div>
      <div className="drape__main">
        <SectionHead eyebrow="The muse film" title="Feel" accent="the drape" center />
        <button className={`drape__film ${playing ? "is-playing" : ""} ${clip ? "drape__film--video" : ""}`} onClick={() => setPlaying((v) => !v)} aria-label={playing ? "Pause film" : "Play film"}>
          {clip ? (
            <video ref={video} src={clip.src} poster={clip.poster} muted loop playsInline autoPlay preload="metadata" className="drape__video" />
          ) : (
            <>
              <span className="drape__folds" />
              <Figure palette={lead.palette} seed={5} className="drape__fig" />
              <span className="drape__light" />
            </>
          )}
          {!playing && (
            <span className="drape__play" aria-hidden="true">
              ▶
            </span>
          )}
          <span className="drape__cap">
            <small>Now showing</small>
            {film.map((f) => f.name).join(" · ")}
          </span>
        </button>
        <p className="drape__copy">Silk folds, falls and catches the light. Take home the three silks from the film together.</p>
        <button className="btn btn--maroon" onClick={() => addMany(film)}>
          Purchase the Collection <span className="btn__dot"><Arrow size={12} /></span>
        </button>
      </div>
      <div className="drape__side">{side.slice(3, 6).map((p, i) => tile(p, i + 2, (1 - i) * 3))}</div>
    </section>
  );
}
