import { NextResponse } from "next/server";
import { addSubscriber } from "@/lib/db";

export async function POST(req: Request) {
  const { email } = (await req.json().catch(() => ({}))) as { email?: string };
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
    return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  }
  await addSubscriber(email.trim().toLowerCase());
  return NextResponse.json({ ok: true });
}
