import Link from "next/link";
import { countSubscribers, listOrders, listProducts } from "@/lib/db";
import { inr } from "@/lib/pricing";
import { ProductArt } from "@/components/art/Silk";
import { StatusBadge } from "@/components/admin/StatusBadge";

export default async function Dashboard() {
  const orders = await listOrders();
  const products = await listProducts({ includeInactive: true });
  const paid = orders.filter((o) => ["paid", "shipped", "delivered"].includes(o.status));
  const revenue = paid.reduce((s, o) => s + o.total, 0);
  const toShip = orders.filter((o) => o.status === "paid").length;
  const low = products.filter((p) => p.active && p.stock <= 3).sort((a, b) => a.stock - b.stock);

  const sold = new Map<number, { name: string; qty: number; revenue: number }>();
  for (const o of paid)
    for (const i of o.items) {
      const v = sold.get(i.productId) ?? { name: i.name, qty: 0, revenue: 0 };
      v.qty += i.qty;
      v.revenue += i.qty * i.price;
      sold.set(i.productId, v);
    }
  const top = [...sold.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5);

  const stats = [
    { label: "Revenue", value: inr(revenue), note: `${paid.length} paid orders` },
    { label: "Average order", value: paid.length ? inr(revenue / paid.length) : "—", note: "Paid orders only" },
    { label: "To ship", value: String(toShip), note: "Paid, not yet shipped" },
    { label: "Pieces live", value: String(products.filter((p) => p.active).length), note: `${await countSubscribers()} newsletter subscribers` },
  ];

  return (
    <>
      <header className="adm-head">
        <div>
          <h1>Overview</h1>
          <p>How the store is doing today.</p>
        </div>
        <Link href="/admin/products/new" className="adm-btn adm-btn--primary">
          + New piece
        </Link>
      </header>
      <div className="adm-stats">
        {stats.map((s) => (
          <div key={s.label} className="adm-card">
            <small>{s.label}</small>
            <b>{s.value}</b>
            <span>{s.note}</span>
          </div>
        ))}
      </div>
      <div className="adm-grid">
        <section className="adm-card">
          <div className="adm-card__head">
            <h2>Recent orders</h2>
            <Link href="/admin/orders">All orders →</Link>
          </div>
          {orders.length === 0 ? (
            <p className="adm-empty">No orders yet. Place one from the store to see it here.</p>
          ) : (
            <table className="adm-table">
              <tbody>
                {orders.slice(0, 6).map((o) => (
                  <tr key={o.id}>
                    <td>
                      <b>{o.id}</b>
                      <small>{o.customer.name}</small>
                    </td>
                    <td>
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="num">{inr(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
        <section className="adm-card">
          <div className="adm-card__head">
            <h2>Low stock</h2>
            <Link href="/admin/products">Pieces →</Link>
          </div>
          {low.length === 0 ? (
            <p className="adm-empty">Everything is well stocked.</p>
          ) : (
            <ul className="adm-list">
              {low.slice(0, 6).map((p) => (
                <li key={p.id}>
                  <span className="adm-thumb">
                    <ProductArt palette={p.palette} category={p.category} variant={p.category === "jewellery" ? "auto" : "swatch"} />
                  </span>
                  <Link href={`/admin/products/${p.id}`}>{p.name}</Link>
                  <span className={`adm-stock ${p.stock === 0 ? "is-out" : ""}`}>{p.stock === 0 ? "Sold out" : `${p.stock} left`}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="adm-card">
          <div className="adm-card__head">
            <h2>Best sellers</h2>
          </div>
          {top.length === 0 ? (
            <p className="adm-empty">Sales will show up here.</p>
          ) : (
            <ul className="adm-bars">
              {top.map((t) => (
                <li key={t.name}>
                  <span>
                    {t.name} <small>× {t.qty}</small>
                  </span>
                  <i style={{ width: `${(t.revenue / top[0].revenue) * 100}%` }} />
                  <b>{inr(t.revenue)}</b>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
