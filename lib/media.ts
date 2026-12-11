import index from "./media-index.json";
import { asset } from "./asset";
import type { Category } from "./types";

/*
 * Photos and videos live in public/media/<section>/<slug>.webp|.mp4, named after the product slug.
 * lib/media-index.json lists what exists (regenerate with `node scripts/gen-media-index.mjs`).
 * Anything without a file falls back to the drawn SVG artwork, so products added in the admin
 * panel always show something.
 */

export type MediaSection = keyof typeof index;

const has = (section: string, slug: string) => ((index as Record<string, string[]>)[section] ?? []).includes(slug);

// Jewellery files use shorter names than their product slugs.
const ALIAS: Record<string, string> = {
  "emerald-jhumkas-with-pearl-fringe": "emerald-jhumkas",
  "elephant-motif-oddiyanam": "elephant-oddiyanam",
  "cobalt-and-gold-bangle-stack": "cobalt-bangle-stack",
};

/** URL of a section photo, or null when there isn't one. */
export function photo(section: MediaSection, slug: string): string | null {
  const s = ALIAS[slug] ?? slug;
  return has(section, s) ? asset(`/media/${section}/${s}.webp`) : null;
}

/** A section video and its poster frame, or null. */
export function film(section: "reels" | "film", slug: string): { src: string; poster: string } | null {
  return has(section, slug) ? { src: asset(`/media/${section}/${slug}.mp4`), poster: asset(`/media/${section}/${slug}-poster.webp`) } : null;
}

/** Best small product picture for cart, checkout and admin lists: the hanger shot first. */
export function thumb(p: { slug: string; category: Category }): { src: string; fit: "contain" | "cover" } | null {
  const rack = photo("rack", p.slug);
  if (rack) return { src: rack, fit: "contain" };
  const j = photo("jewellery", p.slug);
  if (j) return { src: j, fit: "cover" };
  for (const s of ["pick", "moods"] as const) {
    const u = photo(s, p.slug);
    if (u) return { src: u, fit: "contain" };
  }
  for (const s of ["muse", "bridal"] as const) {
    const u = photo(s, p.slug);
    if (u) return { src: u, fit: "cover" };
  }
  return null;
}

/** Large picture for the quick-view window: a full-length shot where there is one. */
export function hero(p: { slug: string; category: Category }): { src: string; fit: "contain" | "cover" } | null {
  for (const s of ["moods", "pick", "rack"] as const) {
    const u = photo(s, p.slug);
    if (u) return { src: u, fit: "contain" };
  }
  const j = photo("jewellery", p.slug);
  if (j) return { src: j, fit: "cover" };
  for (const s of ["bridal", "muse"] as const) {
    const u = photo(s, p.slug);
    if (u) return { src: u, fit: "cover" };
  }
  return null;
}
