import Link from "next/link";
import { listProducts } from "@/lib/db";
import { inr } from "@/lib/pricing";
import { CATEGORY_LABELS, type Category } from "@/lib/types";
import { ProductArt } from "@/components/art/Silk";
import { toggleProduct } from "../../actions";

export default async function Products({ searchParams }: { searchParams: Promise<{ saved?: string; deleted?: string; cat?: string; q?: string }> }) {
  const sp = await searchParams;
  const all = await listProducts({ includeInactive: true });
  const q = (sp.q ?? "").toLowerCase();
  const items = all.filter((p) => (!sp.cat || p.category === sp.cat) && (!q || p.name.toLowerCase().includes(q) || p.weave.toLowerCase().includes(q)));
  return (
    <>
      <header className="adm-head">
        <div>
          <h1>Pieces</h1>
          <p>
            {all.length} pieces · {all.filter((p) => p.active).length} live on the store
          </p>
        </div>
        <Link href="/admin/products/new" className="adm-btn adm-btn--primary">
          + New piece
        </Link>
      </header>
      {sp.saved && <p className="adm-flash">Saved. The store is updated.</p>}
      {sp.deleted && <p className="adm-flash">Piece deleted.</p>}
      <form className="adm-filters">
        <input name="q" placeholder="Search by name or weave" defaultValue={sp.q} />
        <select name="cat" defaultValue={sp.cat ?? ""}>
          <option value="">All categories</option>
          {(Object.keys(CATEGORY_LABELS) as Category[]).map((c) => (
            <option key={c} value={c}>
              {CATEGORY_LABELS[c]}
            </option>
          ))}
        </select>
        <button className="adm-btn">Filter</button>
      </form>
      <div className="adm-card adm-card--flush">
        <table className="adm-table adm-table--rows">
          <thead>
            <tr>
              <th>Piece</th>
              <th>Category</th>
              <th className="num">Price</th>
              <th className="num">Stock</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id} className={p.active ? "" : "is-dim"}>
                <td>
                  <div className="adm-piece">
                    <span className="adm-thumb">
                      <ProductArt palette={p.palette} category={p.category} variant={p.category === "jewellery" ? "auto" : "swatch"} />
                    </span>
                    <span>
                      <b>{p.name}</b>
                      <small>{p.weave}</small>
                    </span>
                  </div>
                </td>
                <td>{CATEGORY_LABELS[p.category]}</td>
                <td className="num">
                  {inr(p.price)}
                  {p.compareAt && <s>{inr(p.compareAt)}</s>}
                </td>
                <td className="num">
                  <span className={`adm-stock ${p.stock === 0 ? "is-out" : p.stock <= 3 ? "is-low" : ""}`}>{p.stock}</span>
                </td>
                <td>
                  <form action={toggleProduct.bind(null, p.id)}>
                    <button className={`adm-toggle ${p.active ? "is-on" : ""}`} aria-label={p.active ? "Hide from store" : "Show on store"}>
                      <i />
                      {p.active ? "Live" : "Hidden"}
                    </button>
                  </form>
                </td>
                <td className="num">
                  <Link href={`/admin/products/${p.id}`} className="adm-link">
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && <p className="adm-empty">No pieces match.</p>}
      </div>
    </>
  );
}
