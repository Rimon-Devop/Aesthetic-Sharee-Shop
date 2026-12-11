import { NextResponse } from "next/server";
import { createOrder, getProductsByIds, setOrderSession } from "@/lib/db";
import { quote } from "@/lib/pricing";
import { siteUrl, stripe } from "@/lib/stripe";
import type { Customer, OrderItem } from "@/lib/types";

interface Body {
  items?: { productId: number; qty: number; size?: string }[];
  customer?: Partial<Customer>;
}

const FIELDS: (keyof Customer)[] = ["name", "email", "phone", "address", "city", "pincode"];

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as Body;
  const items = (body.items ?? []).filter((i) => Number.isInteger(i.productId) && Number.isInteger(i.qty) && i.qty > 0 && i.qty <= 10);
  if (!items.length) return NextResponse.json({ error: "Your bag is empty." }, { status: 400 });

  // Customer details
  const c = body.customer ?? {};
  const customer = Object.fromEntries(FIELDS.map((f) => [f, String(c[f] ?? "").trim().slice(0, 300)])) as unknown as Customer;
  const missing = FIELDS.filter((f) => !customer[f]);
  if (missing.length) return NextResponse.json({ error: `Please fill in: ${missing.join(", ")}.` }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  if (!/^\d{6}$/.test(customer.pincode)) return NextResponse.json({ error: "PIN code should be 6 digits." }, { status: 400 });

  // Prices always come from the database, never from the browser.
  const products = new Map((await getProductsByIds([...new Set(items.map((i) => i.productId))])).map((p) => [p.id, p]));
  const lines: (OrderItem & { category: import("@/lib/types").Category })[] = [];
  for (const i of items) {
    const p = products.get(i.productId);
    if (!p || !p.active) return NextResponse.json({ error: "One of the pieces in your bag is no longer available." }, { status: 409 });
    const wanted = items.filter((x) => x.productId === p.id).reduce((s, x) => s + x.qty, 0);
    if (wanted > p.stock) return NextResponse.json({ error: `Only ${p.stock} left of ${p.name}.` }, { status: 409 });
    lines.push({ productId: p.id, name: p.name, price: p.price, qty: i.qty, size: i.size?.slice(0, 4), category: p.category });
  }
  const q = quote(lines);
  const s = stripe();
  const order = await createOrder({
    items: lines.map(({ category: _c, ...l }) => l),
    customer,
    subtotal: q.subtotal,
    discount: q.discount,
    shipping: q.shipping,
    total: q.total,
    provider: s ? "stripe" : "demo",
  });

  const base = siteUrl(req);
  if (!s) return NextResponse.json({ url: `/pay/${order.id}` });

  try {
    const discounts = q.discount
      ? [{ coupon: (await s.coupons.create({ amount_off: q.discount * 100, currency: "inr", duration: "once", name: "Three-silk weave 10%" })).id }]
      : undefined;
    const session = await s.checkout.sessions.create({
      mode: "payment",
      customer_email: customer.email,
      line_items: lines.map((l) => ({
        quantity: l.qty,
        price_data: { currency: "inr", unit_amount: l.price * 100, product_data: { name: l.size ? `${l.name} (size ${l.size})` : l.name } },
      })),
      discounts,
      shipping_options: [{ shipping_rate_data: { display_name: q.shipping ? "Standard shipping" : "Free shipping", type: "fixed_amount", fixed_amount: { amount: q.shipping * 100, currency: "inr" } } }],
      metadata: { orderId: order.id },
      success_url: `${base}/order/${order.id}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/checkout?cancelled=1`,
    });
    await setOrderSession(order.id, session.id);
    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error("Stripe error", e);
    return NextResponse.json({ error: "Payment could not be started. Please try again." }, { status: 502 });
  }
}
