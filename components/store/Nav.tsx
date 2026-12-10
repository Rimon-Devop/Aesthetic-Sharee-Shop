"use client";

import { useEffect, useState } from "react";
import { NAV } from "@/lib/content";
import { useStore } from "./StoreContext";
import { Arrow, Bag, Close, Heart, Menu } from "./Icons";

export function Logo({ light = true }: { light?: boolean }) {
  return (
    <a href="#home" className={`logo ${light ? "logo--light" : ""}`} aria-label="THARI home">
      <svg viewBox="0 0 24 14" className="logo__mark" aria-hidden="true">
        <path d="M2 12 L7 4 L12 12 L17 4 L22 12" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="12" cy="3" r="1.4" fill="currentColor" />
      </svg>
      <span className="logo__word">THARI</span>
      <span className="logo__sub">Kanchipuram Silks</span>
    </a>
  );
}

export function Nav() {
  const { count, setCartOpen, wish } = useStore();
  const [active, setActive] = useState("home");
  const [open, setOpen] = useState(false);
  const [bump, setBump] = useState(false);

  useEffect(() => {
    const els = NAV.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!count) return;
    setBump(true);
    const t = setTimeout(() => setBump(false), 450);
    return () => clearTimeout(t);
  }, [count]);

  return (
    <>
      <header className="nav">
        <Logo />
        <nav className="nav__links" aria-label="Sections">
          {NAV.map((n) => (
            <a key={n.id} href={`#${n.id}`} className={active === n.id ? "is-active" : ""}>
              {n.label}
            </a>
          ))}
        </nav>
        <div className="nav__actions">
          <button className="nav__icon" aria-label={`Wishlist, ${wish.length} saved`} onClick={() => document.getElementById("rack")?.scrollIntoView({ behavior: "smooth" })}>
            <Heart size={16} filled={wish.length > 0} />
          </button>
          <button className={`nav__icon ${bump ? "bump" : ""}`} aria-label={`Bag, ${count} items`} onClick={() => setCartOpen(true)}>
            <Bag size={16} />
            {count > 0 && <span className="nav__badge">{count}</span>}
          </button>
          <a href="#rack" className="nav__cta">
            Visit the Store
            <span className="nav__cta-dot">
              <Arrow size={12} />
            </span>
          </a>
          <button className="nav__icon nav__menu" aria-label="Menu" onClick={() => setOpen(true)}>
            <Menu size={18} />
          </button>
        </div>
      </header>

      <div className={`sheet ${open ? "is-open" : ""}`} onClick={() => setOpen(false)}>
        <div className="sheet__panel" onClick={(e) => e.stopPropagation()}>
          <div className="sheet__head">
            <Logo />
            <button className="nav__icon" aria-label="Close menu" onClick={() => setOpen(false)}>
              <Close size={18} />
            </button>
          </div>
          {NAV.map((n, i) => (
            <a key={n.id} href={`#${n.id}`} onClick={() => setOpen(false)} style={{ transitionDelay: `${i * 40}ms` }}>
              <span>0{i + 1}</span>
              {n.label}
            </a>
          ))}
        </div>
      </div>
    </>
  );
}
