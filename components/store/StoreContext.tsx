"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CartLine, Product, Section } from "@/lib/types";
import { quote } from "@/lib/pricing";

interface Store {
  products: Product[];
  bySection: (s: Section) => Product[];
  bySlug: (slug: string) => Product | undefined;
  lines: CartLine[];
  count: number;
  totals: ReturnType<typeof quote>;
  add: (p: Product, opts?: { qty?: number; size?: string; silent?: boolean }) => void;
  addMany: (ps: Product[]) => void;
  setQty: (productId: number, size: string | undefined, qty: number) => void;
  clear: () => void;
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  quick: Product | null;
  setQuick: (p: Product | null) => void;
  wish: number[];
  toggleWish: (id: number) => void;
  toast: string | null;
  notify: (msg: string) => void;
}

const Ctx = createContext<Store | null>(null);
const KEY = "thari.cart.v1";
const WKEY = "thari.wish.v1";

function read<T>(k: string, fallback: T): T {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ products, children }: { products: Product[]; children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [wish, setWish] = useState<number[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [quick, setQuick] = useState<Product | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Keep only lines whose product still exists, with the current price.
    const ids = new Map(products.map((p) => [p.id, p]));
    const saved = read<CartLine[]>(KEY, []).flatMap((l) => {
      const p = ids.get(l.productId);
      return p ? [{ ...l, price: p.price, name: p.name, palette: p.palette, category: p.category }] : [];
    });
    setLines(saved);
    setWish(read<number[]>(WKEY, []));
    setReady(true);
  }, [products]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
      localStorage.setItem(WKEY, JSON.stringify(wish));
    } catch {}
  }, [lines, wish, ready]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout((notify as unknown as { t?: number }).t);
    (notify as unknown as { t?: number }).t = window.setTimeout(() => setToast(null), 2400);
  }, []);

  const add = useCallback<Store["add"]>(
    (p, opts = {}) => {
      const qty = opts.qty ?? 1;
      setLines((prev) => {
        const i = prev.findIndex((l) => l.productId === p.id && l.size === opts.size);
        if (i >= 0) {
          const next = [...prev];
          next[i] = { ...next[i], qty: next[i].qty + qty };
          return next;
        }
        return [
          ...prev,
          { productId: p.id, slug: p.slug, name: p.name, price: p.price, qty, size: opts.size, palette: p.palette, category: p.category },
        ];
      });
      if (!opts.silent) notify(`${p.name} added to your bag`);
    },
    [notify]
  );

  const value = useMemo<Store>(() => {
    const bySection = (s: Section) => products.filter((p) => p.sections.includes(s));
    return {
      products,
      bySection,
      bySlug: (slug) => products.find((p) => p.slug === slug),
      lines,
      count: lines.reduce((s, l) => s + l.qty, 0),
      totals: quote(lines),
      add,
      addMany: (ps) => {
        ps.forEach((p) => add(p, { silent: true }));
        notify(`${ps.length} pieces added to your bag`);
      },
      setQty: (id, size, qty) =>
        setLines((prev) =>
          qty <= 0 ? prev.filter((l) => !(l.productId === id && l.size === size)) : prev.map((l) => (l.productId === id && l.size === size ? { ...l, qty } : l))
        ),
      clear: () => setLines([]),
      cartOpen,
      setCartOpen,
      quick,
      setQuick,
      wish,
      toggleWish: (id) => setWish((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id])),
      toast,
      notify,
    };
  }, [products, lines, add, notify, cartOpen, quick, wish, toast]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore outside StoreProvider");
  return v;
}
