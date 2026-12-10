import type { Category } from "./types";

export const SILK_CATEGORIES: Category[] = ["silk-saree", "checked-saree", "zari-brocade", "half-saree"];
export const FREE_SHIPPING_OVER = 10000;
export const SHIPPING_FEE = 250;

export function inr(n: number) {
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

/** "Any three silks, 10% off" + flat shipping under the free threshold. */
export function quote(lines: { price: number; qty: number; category: Category }[]) {
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const silkQty = lines.filter((l) => SILK_CATEGORIES.includes(l.category)).reduce((s, l) => s + l.qty, 0);
  const silkTotal = lines.filter((l) => SILK_CATEGORIES.includes(l.category)).reduce((s, l) => s + l.price * l.qty, 0);
  const discount = silkQty >= 3 ? Math.round(silkTotal * 0.1) : 0;
  const shipping = subtotal === 0 || subtotal - discount >= FREE_SHIPPING_OVER ? 0 : SHIPPING_FEE;
  return { subtotal, discount, shipping, total: subtotal - discount + shipping, silkQty };
}
