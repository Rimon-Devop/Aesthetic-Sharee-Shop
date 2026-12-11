import { ProductArt } from "@/components/art/Silk";
import { thumb } from "@/lib/media";
import type { Category, Palette } from "@/lib/types";

/** Small product picture: the photo when there is one, otherwise the drawn artwork. */
export function Thumb({
  slug,
  palette,
  category,
  name,
  fallback = "hanging",
}: {
  slug: string;
  palette: Palette;
  category: Category;
  name?: string;
  fallback?: "hanging" | "swatch";
}) {
  const t = thumb({ slug, category });
  if (t)
    return <img src={t.src} alt={name ?? ""} loading="lazy" className={`thumb-img thumb-img--${t.fit}`} />;
  return <ProductArt palette={palette} category={category} variant={category === "jewellery" ? "auto" : fallback} />;
}
