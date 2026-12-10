import { NextResponse } from "next/server";
import { getOrder, markOrderPaid } from "@/lib/db";

// Simulated payment used when no Stripe key is configured.
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = getOrder(id);
  if (!order || order.provider !== "demo") return NextResponse.json({ error: "Order not found" }, { status: 404 });
  markOrderPaid(id);
  return NextResponse.json({ ok: true });
}
