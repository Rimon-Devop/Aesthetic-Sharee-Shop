import { notFound } from "next/navigation";
import Link from "next/link";
import { getOrder, markOrderPaid } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { inr } from "@/lib/pricing";
import { PageShell } from "@/components/store/PageShell";
import { ClearCart } from "./ClearCart";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your order — THARI" };

export default async function OrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ session_id?: string }> }) {
  const { id } = await params;
  const { session_id } = await searchParams;
  let order = await getOrder(id);
  if (!order) notFound();

  // Confirm with Stripe on return, in case the webhook hasn't arrived yet.
  const s = stripe();
  if (s && order.status === "pending" && session_id && session_id === order.sessionId) {
    const session = await s.checkout.sessions.retrieve(session_id).catch(() => null);
    if (session?.payment_status === "paid") {
      await markOrderPaid(id);
      order = (await getOrder(id))!;
    }
  }
  const paid = order.status !== "pending" && order.status !== "cancelled";

  return (
    <PageShell step="Order">
      {paid && <ClearCart />}
      <div className="confirm">
        <span className={`pill ${paid ? "pill--green" : ""}`}>{paid ? "Payment received" : "Awaiting payment"}</span>
        <h1>{paid ? `Thank you, ${order.customer.name.split(" ")[0]}.` : "Your order is waiting."}</h1>
        <p className="muted">
          {paid
            ? `Order ${order.id} is confirmed. We'll send updates to ${order.customer.email}. Your silks will be folded in muslin and shipped within 2–4 days.`
            : `Order ${order.id} hasn't been paid yet.`}
        </p>
        <ul className="confirm__items">
          {order.items.map((i) => (
            <li key={`${i.productId}-${i.size}`}>
              <span>
                {i.name}
                {i.size ? ` · size ${i.size}` : ""} × {i.qty}
              </span>
              <b>{inr(i.price * i.qty)}</b>
            </li>
          ))}
          {order.discount > 0 && (
            <li className="green">
              <span>Three-silk weave (10%)</span>
              <b>−{inr(order.discount)}</b>
            </li>
          )}
          <li>
            <span>Shipping</span>
            <b>{order.shipping ? inr(order.shipping) : "Free"}</b>
          </li>
          <li className="total">
            <span>Total</span>
            <b>{inr(order.total)}</b>
          </li>
        </ul>
        <p className="muted small">
          Shipping to {order.customer.address}, {order.customer.city} {order.customer.pincode}
        </p>
        <Link href="/" className="btn btn--maroon">
          Continue shopping
        </Link>
      </div>
    </PageShell>
  );
}
