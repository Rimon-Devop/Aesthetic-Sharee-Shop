"use client";

import { useState } from "react";
import Link from "next/link";
import { ProductArt } from "@/components/art/Silk";
import { useStore } from "@/components/store/StoreContext";
import { inr } from "@/lib/pricing";

const FIELDS = [
  { k: "name", label: "Full name", auto: "name", span: 2 },
  { k: "email", label: "Email", auto: "email", type: "email" },
  { k: "phone", label: "Phone", auto: "tel", type: "tel" },
  { k: "address", label: "Address", auto: "street-address", span: 2 },
  { k: "city", label: "City", auto: "address-level2" },
  { k: "pincode", label: "PIN code", auto: "postal-code", inputMode: "numeric" as const },
];

export function CheckoutForm({ cancelled }: { cancelled: boolean }) {
  const { lines, totals, setQty } = useStore();
  const [form, setForm] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(cancelled ? "Payment was cancelled. Your bag is still here." : "");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: lines.map((l) => ({ productId: l.productId, qty: l.qty, size: l.size })), customer: form }),
    }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    if (!res?.ok || !data.url) {
      setError(data.error ?? "Something went wrong. Please try again.");
      setBusy(false);
      return;
    }
    window.location.href = data.url;
  };

  if (!lines.length)
    return (
      <div className="empty">
        <h1>Your bag is empty.</h1>
        <p>Every silk on the rail is waiting.</p>
        <Link href="/#rack" className="btn btn--maroon">
          Browse the Rack
        </Link>
      </div>
    );

  return (
    <form className="checkout" onSubmit={submit}>
      <section className="checkout__form">
        <h1>Delivery details</h1>
        <p className="muted">We ship across India in 2–4 days. Every saree comes with its Silk Mark tag.</p>
        <div className="fields">
          {FIELDS.map((f) => (
            <label key={f.k} className={f.span ? "span2" : ""}>
              <span>{f.label}</span>
              <input
                required
                name={f.k}
                type={f.type ?? "text"}
                autoComplete={f.auto}
                inputMode={f.inputMode}
                value={form[f.k] ?? ""}
                onChange={(e) => setForm((v) => ({ ...v, [f.k]: e.target.value }))}
              />
            </label>
          ))}
        </div>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button className="btn btn--maroon btn--block" disabled={busy}>
          {busy ? "Starting payment…" : `Pay ${inr(totals.total)}`}
        </button>
        <small className="muted">Payments are handled by Stripe. We never see your card details.</small>
      </section>
      <aside className="checkout__sum">
        <h2>Your bag</h2>
        <ul>
          {lines.map((l) => (
            <li key={`${l.productId}-${l.size}`}>
              <span className="checkout__thumb">
                <ProductArt palette={l.palette} category={l.category} variant={l.category === "jewellery" ? "auto" : "hanging"} />
              </span>
              <span>
                <b>{l.name}</b>
                <small>
                  Qty {l.qty}
                  {l.size ? ` · Size ${l.size}` : ""} ·{" "}
                  <button type="button" onClick={() => setQty(l.productId, l.size, 0)}>
                    Remove
                  </button>
                </small>
              </span>
              <b>{inr(l.price * l.qty)}</b>
            </li>
          ))}
        </ul>
        <dl>
          <dt>Subtotal</dt>
          <dd>{inr(totals.subtotal)}</dd>
          {totals.discount > 0 && (
            <>
              <dt className="green">Three-silk weave (10%)</dt>
              <dd className="green">−{inr(totals.discount)}</dd>
            </>
          )}
          <dt>Shipping</dt>
          <dd>{totals.shipping ? inr(totals.shipping) : "Free"}</dd>
          <dt className="total">Total</dt>
          <dd className="total">{inr(totals.total)}</dd>
        </dl>
      </aside>
    </form>
  );
}
