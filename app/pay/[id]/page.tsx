import { notFound, redirect } from "next/navigation";
import { getOrder } from "@/lib/db";
import { PageShell } from "@/components/store/PageShell";
import { inr } from "@/lib/pricing";
import { DemoPay } from "./DemoPay";

export const dynamic = "force-dynamic";
export const metadata = { title: "Payment — THARI" };

export default async function Pay({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getOrder(id);
  if (!order || order.provider !== "demo") notFound();
  if (order.status !== "pending") redirect(`/order/${id}`);
  return (
    <PageShell step="Payment">
      <div className="pay">
        <span className="pill">Demo payment · no real card is charged</span>
        <h1>Pay {inr(order.total)}</h1>
        <p className="muted">
          Order {order.id} · {order.items.reduce((s, i) => s + i.qty, 0)} pieces. Add a Stripe test key in <code>.env</code> to use real Stripe
          Checkout instead.
        </p>
        <DemoPay id={order.id} />
      </div>
    </PageShell>
  );
}
