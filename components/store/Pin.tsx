"use client";

import { useEffect, useRef } from "react";

/*
 * Scroll-driven sections. A pinned section is a tall wrapper with a sticky, screen-high
 * stage inside. While the stage is pinned, scrolling down moves the section's products:
 *  - useTrackPin: slides a row of products sideways (Pick a Silk, The Rack, The Muse)
 *  - useStepPin:  steps through items one by one (Try the Look, Reels, Bridal)
 * With "reduce motion" switched on, nothing is pinned and the rows scroll by hand instead.
 */

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function progressOf(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  const total = r.height - window.innerHeight;
  return total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
}

function useScrollLoop(run: () => void, deps: unknown[]) {
  const fn = useRef(run);
  fn.current = run;
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = 0;
      fn.current();
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    tick();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/**
 * Slides `track` sideways as the page scrolls through `section`.
 * `onFrame` runs every frame with the progress (0–1), e.g. to curve cards into an arc.
 */
export function useTrackPin(
  section: React.RefObject<HTMLElement | null>,
  track: React.RefObject<HTMLElement | null>,
  deps: unknown[] = [],
  onFrame?: (p: number) => void
) {
  const distance = useRef(0);

  // Size the wrapper so one pixel of scrolling moves the row by one pixel.
  useEffect(() => {
    const s = section.current,
      t = track.current;
    if (!s || !t) return;
    const measure = () => {
      if (reduced()) {
        s.style.height = "";
        s.classList.remove("is-pinned");
        return;
      }
      const viewport = t.parentElement?.clientWidth ?? window.innerWidth;
      distance.current = Math.max(0, t.scrollWidth - viewport);
      s.classList.toggle("is-pinned", distance.current > 0);
      s.style.height = distance.current > 0 ? `${window.innerHeight + distance.current * 1.1}px` : "";
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(t);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useScrollLoop(() => {
    const s = section.current,
      t = track.current;
    if (!s || !t) return;
    if (reduced() || !distance.current) {
      t.style.transform = "";
      onFrame?.(0);
      return;
    }
    const p = progressOf(s);
    t.style.transform = `translate3d(${-p * distance.current}px,0,0)`;
    onFrame?.(p);
  }, deps);
}

/** Steps through `steps` items as the page scrolls through `section`, calling `onStep(index)`. */
export function useStepPin(section: React.RefObject<HTMLElement | null>, steps: number, onStep: (i: number) => void, perStep = 55) {
  const last = useRef(-1);
  useEffect(() => {
    const s = section.current;
    if (!s) return;
    const size = () => {
      const on = !reduced() && steps > 1;
      s.classList.toggle("is-pinned", on);
      s.style.height = on ? `${100 + (steps - 1) * perStep}svh` : "";
    };
    size();
    window.addEventListener("resize", size);
    return () => window.removeEventListener("resize", size);
  }, [section, steps, perStep]);

  useScrollLoop(() => {
    const s = section.current;
    if (!s || reduced() || steps < 2) return;
    const i = Math.min(steps - 1, Math.round(progressOf(s) * (steps - 1)));
    if (i !== last.current) {
      last.current = i;
      onStep(i);
    }
  }, [steps]);
}

/** Scrolls the page to the point where a stepped section shows item `i` (used by the arrows). */
export function scrollToStep(section: HTMLElement | null, i: number, steps: number) {
  if (!section || steps < 2 || reduced()) return false;
  const top = section.getBoundingClientRect().top + window.scrollY;
  const total = section.offsetHeight - window.innerHeight;
  window.scrollTo({ top: top + (total * i) / (steps - 1) + 1, behavior: "smooth" });
  return true;
}
