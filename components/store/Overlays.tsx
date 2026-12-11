"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ProductArt, Figure } from "@/components/art/Silk";
import { asset } from "@/lib/asset";
import { SIZES } from "@/lib/content";
import { inr, FREE_SHIPPING_OVER } from "@/lib/pricing";
import { CATEGORY_LABELS } from "@/lib/types";
import { useStore } from "./StoreContext";
import { Thumb } from "./Thumb";
import { hero } from "@/lib/media";
import { IS_STATIC } from "@/lib/env";
import { Arrow, Close, Heart, Minus, Plus } from "./Icons";

/* ── Cart drawer ───────────────────────────────────────────────────────── */

export function CartDrawer() {
  const { lines, cartOpen, setCartOpen, setQty, totals } = useStore();
  const [demoNote, setDemoNote] = useState(false);
  useEffect(() => {
    if (!cartOpen) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setCartOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [cartOpen, setCartOpen]);
  const toDiscount = Math.max(0, 3 - totals.silkQty);
  return (
    <div className={`drawer ${cartOpen ? "is-open" : ""}`} onClick={() => setCartOpen(false)} aria-hidden={!cartOpen}>
      <aside className="drawer__panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Your bag">
        <div className="drawer__head">
          <h3>
            Your bag <span>{lines.reduce((s, l) => s + l.qty, 0)}</span>
          </h3>
          <button className="icon-btn" onClick={() => setCartOpen(false)} aria-label="Close bag">
            <Close size={16} />
          </button>
        </div>
        {lines.length === 0 ? (
          <div className="drawer__empty">
            <p>Your bag is waiting for its first silk.</p>
            <a href="#rack" className="btn btn--maroon btn--sm" onClick={() => setCartOpen(false)}>
              Browse the Rack
            </a>
          </div>
        ) : (
          <>
            <div className={`drawer__nudge ${toDiscount === 0 ? "is-done" : ""}`}>
              {toDiscount === 0 ? "✦ Three silks woven together: 10% off applied" : `Add ${toDiscount} more silk${toDiscount > 1 ? "s" : ""} for 10% off`}
              <span style={{ width: `${(Math.min(totals.silkQty, 3) / 3) * 100}%` }} />
            </div>
            <ul className="drawer__lines">
              {lines.map((l) => (
                <li key={`${l.productId}-${l.size}`}>
                  <span className="drawer__thumb">
                    <Thumb slug={l.slug} palette={l.palette} category={l.category} name={l.name} />
                  </span>
                  <span className="drawer__info">
                    <small>{CATEGORY_LABELS[l.category]}</small>
                    <b>{l.name}</b>
                    {l.size && <em>Size {l.size}</em>}
                    <span className="qty">
                      <button onClick={() => setQty(l.productId, l.size, l.qty - 1)} aria-label="Fewer">
                        <Minus size={12} />
                      </button>
                      {l.qty}
                      <button onClick={() => setQty(l.productId, l.size, l.qty + 1)} aria-label="More">
                        <Plus size={12} />
                      </button>
                    </span>
                  </span>
                  <b className="drawer__price">{inr(l.price * l.qty)}</b>
                </li>
              ))}
            </ul>
            <div className="drawer__sum">
              <div>
                <span>Subtotal</span>
                <span>{inr(totals.subtotal)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="is-green">
                  <span>Three-silk weave (10%)</span>
                  <span>−{inr(totals.discount)}</span>
                </div>
              )}
              <div>
                <span>Shipping</span>
                <span>{totals.shipping ? inr(totals.shipping) : "Free"}</span>
              </div>
              {totals.shipping > 0 && <small>Free shipping over {inr(FREE_SHIPPING_OVER)}</small>}
              <div className="drawer__total">
                <span>Total</span>
                <span>{inr(totals.total)}</span>
              </div>
              {IS_STATIC ? (
                <>
                  <button className="btn btn--maroon btn--block" onClick={() => setDemoNote(true)}>
                    Checkout <span className="btn__dot"><Arrow size={12} /></span>
                  </button>
                  {demoNote && (
                    <p className="drawer__demo" role="status">
                      This is the static preview hosted on GitHub Pages. Checkout, payments and the admin panel run on the full-stack version (see the
                      README).
                    </p>
                  )}
                </>
              ) : (
                <Link href="/checkout" className="btn btn--maroon btn--block" onClick={() => setCartOpen(false)}>
                  Checkout <span className="btn__dot"><Arrow size={12} /></span>
                </Link>
              )}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

/* ── Quick view ────────────────────────────────────────────────────────── */

export function QuickView() {
  const { quick: p, setQuick, add, toggleWish, wish } = useStore();
  const [size, setSize] = useState("36");
  const [qty, setQty] = useState(1);
  useEffect(() => {
    setQty(1);
    if (!p) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setQuick(null);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [p, setQuick]);
  if (!p) return null;
  const sized = p.category.includes("blouse") || p.category === "half-saree";
  const out = p.stock <= 0;
  return (
    <div className="modal" onClick={() => setQuick(null)} role="dialog" aria-modal="true" aria-label={p.name}>
      <div className="modal__card" onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn modal__x" onClick={() => setQuick(null)} aria-label="Close">
          <Close size={16} />
        </button>
        <div className="modal__art">
          {hero(p) ? (
            <img src={hero(p)!.src} alt={p.name} className={`modal__img modal__img--${hero(p)!.fit}`} />
          ) : p.category === "jewellery" || p.category.includes("blouse") ? (
            <ProductArt palette={p.palette} category={p.category} />
          ) : (
            <Figure palette={p.palette} seed={p.id} halfSaree={p.category === "half-saree"} />
          )}
        </div>
        <div className="modal__info">
          <small>
            {p.weave} · {CATEGORY_LABELS[p.category]}
          </small>
          <h3>{p.name}</h3>
          <div className="modal__price">
            <b>{inr(p.price)}</b>
            {p.compareAt && <s>{inr(p.compareAt)}</s>}
          </div>
          <p>{p.description}</p>
          {sized && (
            <div className="sizes">
              <span>Blouse size</span>
              <div>
                {SIZES.map((s) => (
                  <button key={s} className={size === s ? "is-on" : ""} onClick={() => setSize(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="modal__buy">
            <span className="qty qty--lg">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Fewer">
                <Minus size={12} />
              </button>
              {qty}
              <button onClick={() => setQty((q) => Math.min(p.stock || 1, q + 1))} aria-label="More">
                <Plus size={12} />
              </button>
            </span>
            <button
              className="btn btn--maroon"
              disabled={out}
              onClick={() => {
                add(p, { qty, size: sized ? size : undefined });
                setQuick(null);
              }}
            >
              {out ? "Sold out" : "Add to bag"}
            </button>
            <button className={`icon-btn ${wish.includes(p.id) ? "is-on" : ""}`} onClick={() => toggleWish(p.id)} aria-label="Save">
              <Heart size={15} filled={wish.includes(p.id)} />
            </button>
          </div>
          <small className="modal__stock">{out ? "Back on the loom soon" : p.stock < 5 ? `Only ${p.stock} left on the loom` : "Ships in 2–4 days · Silk Mark certified"}</small>
        </div>
      </div>
    </div>
  );
}

export function Toast() {
  const { toast, setCartOpen } = useStore();
  return (
    <div className={`toast ${toast ? "is-on" : ""}`} role="status" aria-live="polite">
      {toast}
      {toast && <button onClick={() => setCartOpen(true)}>View bag</button>}
    </div>
  );
}

/** Adds .is-in to .reveal elements as they scroll into view. */
export function Reveal() {
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("is-in"), io.unobserve(e.target))), { threshold: 0.15 });
    document.querySelectorAll(".reveal, .section").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}

/* ── Footer ────────────────────────────────────────────────────────────── */

export function Footer() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "ok" | "err">("idle");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("busy");
    if (IS_STATIC) {
      setState("ok");
      return;
    }
    const r = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) }).catch(() => null);
    setState(r?.ok ? "ok" : "err");
  };
  return (
    <footer className="footer">
      <div className="footer__card">
        <img src={asset("/media/intro/curtain.webp")} alt="" className="footer__silk" loading="lazy" />
        <div className="footer__grid">
          <div className="footer__brand">
            <h2>
              Woven with heritage.
              <br />
              Draped for today.
            </h2>
            <span className="footer__word">THARI</span>
          </div>
          <div className="footer__cols">
            <div>
              <h4>Shop</h4>
              <a href="#rack">Silk sarees</a>
              <a href="#rack">Half sarees</a>
              <a href="#rack">Full-sleeve blouses</a>
              <a href="#rack">Half-sleeve blouses</a>
            </div>
            <div>
              <h4>Explore</h4>
              <a href="#home">Our story</a>
              <a href="#weave">Craftsmanship</a>
              <a href="#look">The lookbook</a>
              <a href="#bridal">Bridal collection</a>
            </div>
            <div>
              <h4>Support</h4>
              <a href="mailto:hello@thari.example">Contact us</a>
              <a href="#home">Shipping &amp; delivery</a>
              <a href="#home">Returns &amp; exchanges</a>
            </div>
            <div>
              <h4>Legal</h4>
              <a href="#home">Terms &amp; conditions</a>
              <a href="#home">Privacy policy</a>
            </div>
          </div>
          <form className="footer__news" onSubmit={submit}>
            <h4>Stay updated</h4>
            <p>New collections, private previews and styling notes, delivered thoughtfully.</p>
            <div>
              <input type="email" required placeholder="Your email address" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email address" />
              <button disabled={state === "busy"}>{state === "ok" ? "Subscribed ✓" : "Subscribe"}</button>
            </div>
            {state === "err" && <small>That didn't go through. Please try again.</small>}
          </form>
        </div>
        <div className="footer__base">
          <span>© {new Date().getFullYear()} THARI. All rights reserved.</span>
          <a href="#home">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
