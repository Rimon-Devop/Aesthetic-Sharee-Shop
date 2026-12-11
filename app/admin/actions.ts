"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { checkPassword, endSession, isAdmin, startSession } from "@/lib/auth";
import { createProduct, deleteProduct, getProduct, setOrderStatus, updateProduct, type ProductInput } from "@/lib/db";
import type { Category, Motif, OrderStatus, Palette, Section } from "@/lib/types";
import { CATEGORY_LABELS, SECTION_LABELS } from "@/lib/types";

const MOTIFS: Motif[] = ["butta", "check", "stripe", "paisley", "plain", "temple"];
const STATUSES: OrderStatus[] = ["pending", "paid", "shipped", "delivered", "cancelled"];
const JEWELS = ["choker", "jhumka", "bangle", "oddiyanam", "necklace"] as const;
const HEX = /^#[0-9a-f]{6}$/i;

async function guard() {
  if (!(await isAdmin())) redirect("/admin/login");
}

export async function login(_prev: string | null, form: FormData): Promise<string | null> {
  const pw = String(form.get("password") ?? "");
  // A small delay makes guessing slower.
  await new Promise((r) => setTimeout(r, 400));
  if (!checkPassword(pw)) return "That password isn't right.";
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

function parseProduct(form: FormData): { data?: ProductInput; error?: string } {
  const name = String(form.get("name") ?? "").trim();
  const weave = String(form.get("weave") ?? "").trim();
  const category = String(form.get("category")) as Category;
  const price = Math.round(Number(form.get("price")));
  const compareRaw = String(form.get("compareAt") ?? "").trim();
  const compareAt = compareRaw ? Math.round(Number(compareRaw)) : null;
  const stock = Math.round(Number(form.get("stock")));
  const motif = String(form.get("motif")) as Motif;
  const palette: Palette = {
    body: String(form.get("body")),
    border: String(form.get("border")),
    zari: String(form.get("zari")),
    motif,
  };
  const card = String(form.get("card") ?? "");
  if (form.get("useCard") && HEX.test(card)) palette.card = card;
  const jewel = String(form.get("jewel") ?? "");
  if (category === "jewellery" && (JEWELS as readonly string[]).includes(jewel)) palette.jewel = jewel as Palette["jewel"];
  const sections = form.getAll("sections").map(String).filter((s): s is Section => s in SECTION_LABELS);

  if (!name || name.length > 120) return { error: "Give the piece a name (up to 120 characters)." };
  if (!weave) return { error: "Add the weave, e.g. Kanjivaram silk." };
  if (!(category in CATEGORY_LABELS)) return { error: "Pick a category." };
  if (!Number.isFinite(price) || price <= 0) return { error: "Price must be more than zero." };
  if (compareAt !== null && (!Number.isFinite(compareAt) || compareAt <= price)) return { error: "The 'was' price must be higher than the price." };
  if (!Number.isFinite(stock) || stock < 0) return { error: "Stock can't be negative." };
  if (!MOTIFS.includes(motif) || ![palette.body, palette.border, palette.zari].every((c) => HEX.test(c))) return { error: "Check the colours." };

  return {
    data: {
      name,
      weave,
      category,
      description: String(form.get("description") ?? "").trim().slice(0, 600),
      price,
      compareAt,
      stock,
      palette,
      sections,
      active: form.get("active") === "on",
    },
  };
}

export async function saveProduct(id: number | null, _prev: string | null, form: FormData): Promise<string | null> {
  await guard();
  const { data, error } = parseProduct(form);
  if (!data) return error ?? "Something is missing.";
  if (id) {
    if (!await getProduct(id)) return "That piece no longer exists.";
    await updateProduct(id, data);
  } else {
    await createProduct(data);
  }
  revalidatePath("/", "layout");
  redirect("/admin/products?saved=1");
}

export async function removeProduct(id: number) {
  await guard();
  await deleteProduct(id);
  revalidatePath("/", "layout");
  redirect("/admin/products?deleted=1");
}

export async function toggleProduct(id: number) {
  await guard();
  const p = await getProduct(id);
  if (!p) return;
  const { id: _i, slug: _s, createdAt: _c, ...rest } = p;
  await updateProduct(id, { ...rest, active: !p.active });
  revalidatePath("/", "layout");
}

export async function changeOrderStatus(id: string, form: FormData) {
  await guard();
  const status = String(form.get("status")) as OrderStatus;
  if (!STATUSES.includes(status)) return;
  await setOrderStatus(id, status);
  revalidatePath("/admin", "layout");
}
