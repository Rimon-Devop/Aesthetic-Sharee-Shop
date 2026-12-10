"use client";

import { useActionState, useState } from "react";
import { Figure, ProductArt, Hanging } from "@/components/art/Silk";
import { CATEGORY_LABELS, SECTION_LABELS, type Category, type Motif, type Palette, type Product, type Section } from "@/lib/types";

const MOTIFS: Motif[] = ["butta", "temple", "paisley", "check", "stripe", "plain"];
const JEWELS = ["choker", "jhumka", "bangle", "oddiyanam", "necklace"] as const;

type Action = (prev: string | null, form: FormData) => Promise<string | null>;

export function ProductForm({ product, action, remove }: { product?: Product; action: Action; remove?: () => Promise<void> }) {
  const [error, submit, pending] = useActionState(action, null);
  const [category, setCategory] = useState<Category>(product?.category ?? "silk-saree");
  const [pal, setPal] = useState<Palette>(
    product?.palette ?? { body: "#8a1630", border: "#d8b25a", zari: "#d8b25a", motif: "butta", card: "#c8213a", jewel: "choker" }
  );
  const [useCard, setUseCard] = useState(Boolean(product?.palette.card));
  const set = (k: keyof Palette) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setPal((p) => ({ ...p, [k]: e.target.value }));
  const sections = new Set<Section>(product?.sections ?? ["rail"]);

  return (
    <form action={submit} className="adm-edit">
      <div className="adm-edit__main">
        <section className="adm-card">
          <h2>Details</h2>
          <div className="adm-fields">
            <label className="span2">
              <span>Name</span>
              <input name="name" required maxLength={120} defaultValue={product?.name} placeholder="e.g. Mayil Kanjivaram" />
            </label>
            <label>
              <span>Weave</span>
              <input name="weave" required defaultValue={product?.weave} placeholder="Kanjivaram silk" />
            </label>
            <label>
              <span>Category</span>
              <select name="category" value={category} onChange={(e) => setCategory(e.target.value as Category)}>
                {(Object.keys(CATEGORY_LABELS) as Category[]).map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_LABELS[c]}
                  </option>
                ))}
              </select>
            </label>
            <label className="span2">
              <span>Description</span>
              <textarea name="description" rows={3} maxLength={600} defaultValue={product?.description} />
            </label>
            <label>
              <span>Price (₹)</span>
              <input name="price" type="number" min={1} required defaultValue={product?.price} />
            </label>
            <label>
              <span>Was price (₹, optional)</span>
              <input name="compareAt" type="number" min={1} defaultValue={product?.compareAt ?? ""} />
            </label>
            <label>
              <span>Stock</span>
              <input name="stock" type="number" min={0} required defaultValue={product?.stock ?? 10} />
            </label>
            <label className="adm-check">
              <input type="checkbox" name="active" defaultChecked={product?.active ?? true} />
              <span>Live on the store</span>
            </label>
          </div>
        </section>

        <section className="adm-card">
          <h2>Where it appears</h2>
          <p className="adm-sub">Pick the store sections that show this piece.</p>
          <div className="adm-sections">
            {(Object.keys(SECTION_LABELS) as Section[]).map((s) => (
              <label key={s} className="adm-chip">
                <input type="checkbox" name="sections" value={s} defaultChecked={sections.has(s)} />
                <span>{SECTION_LABELS[s]}</span>
              </label>
            ))}
          </div>
        </section>

        <section className="adm-card">
          <h2>Colours &amp; weave</h2>
          <p className="adm-sub">The store draws each piece from these, so the artwork updates as you change them.</p>
          <div className="adm-fields adm-fields--4">
            {(["body", "border", "zari"] as const).map((k) => (
              <label key={k}>
                <span>{k === "body" ? "Body" : k === "border" ? "Border / pallu" : "Zari thread"}</span>
                <div className="adm-color">
                  <input type="color" name={k} value={pal[k] as string} onChange={set(k)} />
                  <code>{pal[k] as string}</code>
                </div>
              </label>
            ))}
            <label>
              <span>Motif</span>
              <select name="motif" value={pal.motif} onChange={set("motif")}>
                {MOTIFS.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </label>
            <label className="adm-check">
              <input type="checkbox" name="useCard" checked={useCard} onChange={(e) => setUseCard(e.target.checked)} />
              <span>Custom “Pick a Silk” card colour</span>
            </label>
            {useCard && (
              <label>
                <span>Card colour</span>
                <div className="adm-color">
                  <input type="color" name="card" value={pal.card ?? "#c8213a"} onChange={set("card")} />
                  <code>{pal.card}</code>
                </div>
              </label>
            )}
            {category === "jewellery" && (
              <label>
                <span>Jewellery shape</span>
                <select name="jewel" value={pal.jewel ?? "choker"} onChange={set("jewel")}>
                  {JEWELS.map((j) => (
                    <option key={j}>{j}</option>
                  ))}
                </select>
              </label>
            )}
          </div>
        </section>
      </div>

      <aside className="adm-edit__side">
        <div className="adm-card adm-preview">
          <small>Preview</small>
          <div className="adm-preview__art">
            {category === "jewellery" ? (
              <ProductArt palette={pal} category={category} />
            ) : category.includes("blouse") ? (
              <Hanging palette={pal} category={category} />
            ) : (
              <Figure palette={pal} seed={3} halfSaree={category === "half-saree"} />
            )}
          </div>
          {category !== "jewellery" && (
            <div className="adm-preview__row">
              <Hanging palette={pal} category={category} />
              <ProductArt palette={pal} category={category} variant="swatch" />
            </div>
          )}
        </div>
        {error && <p className="adm-error">{error}</p>}
        <button className="adm-btn adm-btn--primary adm-btn--block" disabled={pending}>
          {pending ? "Saving…" : product ? "Save changes" : "Create piece"}
        </button>
        {remove && (
          <button
            type="button"
            className="adm-btn adm-btn--danger adm-btn--block"
            onClick={async () => {
              if (confirm(`Delete “${product?.name}”? Past orders keep their record.`)) await remove();
            }}
          >
            Delete piece
          </button>
        )}
      </aside>
    </form>
  );
}
