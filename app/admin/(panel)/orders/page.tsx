import { listOrders } from "@/lib/db";
import { inr } from "@/lib/pricing";
import type { OrderStatus } from "@/lib/types";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { changeOrderStatus } from "../../actions";

const STATUSES: OrderStatus[] = ["pending", "paid", "shipped", "delivered", "cancelled"];

export default async function Orders({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const all = await listOrders();
  const orders = status ? all.filter((o) => o.status === status) : all;
  return (
    <>
      <header className="adm-head">
        <div>
          <h1>Orders</h1>
          <p>{all.length} orders in total</p>
        </div>
      </header>
      <nav className="adm-tabs">
        <a href="/admin/orders" className={!status ? "is-on" : ""}>
          All <span>{all.length}</span>
        </a>
        {STATUSES.map((s) => (
          <a key={s} href={`/admin/orders?status=${s}`} className={status === s ? "is-on" : ""}>
            {s} <span>{all.filter((o) => o.status === s).length}</span>
          </a>
        ))}
      </nav>
      {orders.length === 0 ? (
        <div className="adm-card">
          <p className="adm-empty">No orders here yet.</p>
        </div>
      ) : (
        <div className="adm-orders">
          {orders.map((o) => (
            <details key={o.id} className="adm-card adm-order">
              <summary>
                <span>
                  <b>{o.id}</b>
                  <small>{new Date(o.createdAt.replace(" ", "T") + "Z").toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</small>
                </span>
                <span>
                  {o.customer.name}
                  <small>{o.customer.city}</small>
                </span>
                <span className="adm-order__n">{o.items.reduce((s, i) => s + i.qty, 0)} pcs</span>
                <StatusBadge status={o.status} />
                <b className="num">{inr(o.total)}</b>
              </summary>
              <div className="adm-order__body">
                <div>
                  <h3>Items</h3>
                  <ul>
                    {o.items.map((i) => (
                      <li key={`${i.productId}-${i.size}`}>
                        <span>
                          {i.name}
                          {i.size ? ` · size ${i.size}` : ""} × {i.qty}
                        </span>
                        <span>{inr(i.price * i.qty)}</span>
                      </li>
                    ))}
                    {o.discount > 0 && (
                      <li>
                        <span>Three-silk discount</span>
                        <span>−{inr(o.discount)}</span>
                      </li>
                    )}
                    <li>
                      <span>Shipping</span>
                      <span>{o.shipping ? inr(o.shipping) : "Free"}</span>
                    </li>
                  </ul>
                </div>
                <div>
                  <h3>Customer</h3>
                  <p>
                    {o.customer.name}
                    <br />
                    {o.customer.email} · {o.customer.phone}
                    <br />
                    {o.customer.address}, {o.customer.city} {o.customer.pincode}
                  </p>
                  <p className="adm-sub">Paid with {o.provider === "stripe" ? "Stripe" : "demo payment"}</p>
                </div>
                <form key={o.status} action={changeOrderStatus.bind(null, o.id)} className="adm-status">
                  <h3>Status</h3>
                  <select name="status" defaultValue={o.status}>
                    {STATUSES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                  <button className="adm-btn adm-btn--primary">Update</button>
                </form>
              </div>
            </details>
          ))}
        </div>
      )}
    </>
  );
}
