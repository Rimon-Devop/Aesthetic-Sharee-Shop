"use client";

import { useState } from "react";

export function DemoPay({ id }: { id: string }) {
  const [busy, setBusy] = useState(false);
  const pay = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const r = await fetch(`/api/orders/${id}/demo-pay`, { method: "POST" });
    if (r.ok) window.location.href = `/order/${id}`;
    else setBusy(false);
  };
  return (
    <form className="card-form" onSubmit={pay}>
      <label>
        <span>Card number</span>
        <input defaultValue="4242 4242 4242 4242" readOnly />
      </label>
      <div>
        <label>
          <span>Expiry</span>
          <input defaultValue="12 / 34" readOnly />
        </label>
        <label>
          <span>CVC</span>
          <input defaultValue="123" readOnly />
        </label>
      </div>
      <button className="btn btn--maroon btn--block" disabled={busy}>
        {busy ? "Processing…" : "Complete demo payment"}
      </button>
    </form>
  );
}
