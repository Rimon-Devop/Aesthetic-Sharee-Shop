import { SEED_PRODUCTS } from "./seed";
import { slugify } from "./slug";
import type { Product } from "./types";

/** The seed catalogue as Product objects, for the static (GitHub Pages) build that has no database. */
export function staticProducts(): Product[] {
  return SEED_PRODUCTS.map((p, i) => ({
    id: i + 1,
    slug: slugify(p.name),
    name: p.name,
    weave: p.weave,
    category: p.category,
    description: p.description,
    price: p.price,
    compareAt: p.compareAt ?? null,
    stock: p.stock ?? 8 + ((i * 7) % 15),
    palette: p.palette,
    sections: p.sections,
    active: true,
    createdAt: "2026-01-01 00:00:00",
  }));
}
