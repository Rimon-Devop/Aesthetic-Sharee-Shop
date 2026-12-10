import "server-only";
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { SEED_PRODUCTS } from "./seed";
import type { Order, OrderItem, OrderStatus, Customer, Product, Section, Category, Palette } from "./types";

const DB_PATH = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "thari.db");

declare global {
  // eslint-disable-next-line no-var
  var __thariDb: DatabaseSync | undefined;
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function open(): DatabaseSync {
  if (global.__thariDb) return global.__thariDb;
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      weave TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      price INTEGER NOT NULL,
      compare_at INTEGER,
      stock INTEGER NOT NULL DEFAULT 10,
      palette TEXT NOT NULL,
      sections TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1,
      sort INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      items TEXT NOT NULL,
      customer TEXT NOT NULL,
      subtotal INTEGER NOT NULL,
      discount INTEGER NOT NULL DEFAULT 0,
      shipping INTEGER NOT NULL DEFAULT 0,
      total INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      provider TEXT NOT NULL,
      session_id TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS subscribers (
      email TEXT PRIMARY KEY,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
  const { n } = db.prepare("SELECT COUNT(*) AS n FROM products").get() as { n: number };
  if (n === 0) seed(db);
  global.__thariDb = db;
  return db;
}

function seed(db: DatabaseSync) {
  const ins = db.prepare(
    `INSERT INTO products (slug,name,weave,category,description,price,compare_at,stock,palette,sections,sort)
     VALUES (?,?,?,?,?,?,?,?,?,?,?)`
  );
  db.exec("BEGIN");
  SEED_PRODUCTS.forEach((p, i) => {
    ins.run(
      slugify(p.name),
      p.name,
      p.weave,
      p.category,
      p.description,
      p.price,
      p.compareAt ?? null,
      p.stock ?? 8 + ((i * 7) % 15),
      JSON.stringify(p.palette),
      JSON.stringify(p.sections),
      i
    );
  });
  db.exec("COMMIT");
}

type Row = Record<string, unknown>;

function toProduct(r: Row): Product {
  return {
    id: Number(r.id),
    slug: String(r.slug),
    name: String(r.name),
    weave: String(r.weave),
    category: r.category as Category,
    description: String(r.description),
    price: Number(r.price),
    compareAt: r.compare_at == null ? null : Number(r.compare_at),
    stock: Number(r.stock),
    palette: JSON.parse(String(r.palette)) as Palette,
    sections: JSON.parse(String(r.sections)) as Section[],
    active: Number(r.active) === 1,
    createdAt: String(r.created_at),
  };
}

function toOrder(r: Row): Order {
  return {
    id: String(r.id),
    items: JSON.parse(String(r.items)) as OrderItem[],
    customer: JSON.parse(String(r.customer)) as Customer,
    subtotal: Number(r.subtotal),
    discount: Number(r.discount),
    shipping: Number(r.shipping),
    total: Number(r.total),
    status: r.status as OrderStatus,
    provider: r.provider as Order["provider"],
    sessionId: (r.session_id as string) ?? null,
    createdAt: String(r.created_at),
  };
}

// ── Products ────────────────────────────────────────────────────────────

export function listProducts(opts: { includeInactive?: boolean } = {}): Product[] {
  const rows = open()
    .prepare(`SELECT * FROM products ${opts.includeInactive ? "" : "WHERE active = 1"} ORDER BY sort, id`)
    .all() as Row[];
  return rows.map(toProduct);
}

export function getProduct(id: number): Product | null {
  const r = open().prepare("SELECT * FROM products WHERE id = ?").get(id) as Row | undefined;
  return r ? toProduct(r) : null;
}

export function getProductsByIds(ids: number[]): Product[] {
  if (!ids.length) return [];
  const q = `SELECT * FROM products WHERE id IN (${ids.map(() => "?").join(",")})`;
  return (open().prepare(q).all(...ids) as Row[]).map(toProduct);
}

export interface ProductInput {
  name: string;
  weave: string;
  category: Category;
  description: string;
  price: number;
  compareAt: number | null;
  stock: number;
  palette: Palette;
  sections: Section[];
  active: boolean;
}

export function createProduct(p: ProductInput): number {
  const db = open();
  let slug = slugify(p.name) || "piece";
  const exists = db.prepare("SELECT 1 FROM products WHERE slug = ?");
  if (exists.get(slug)) slug = `${slug}-${crypto.randomBytes(2).toString("hex")}`;
  const { m } = db.prepare("SELECT COALESCE(MAX(sort),0) AS m FROM products").get() as { m: number };
  const res = db
    .prepare(
      `INSERT INTO products (slug,name,weave,category,description,price,compare_at,stock,palette,sections,active,sort)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`
    )
    .run(slug, p.name, p.weave, p.category, p.description, p.price, p.compareAt, p.stock, JSON.stringify(p.palette), JSON.stringify(p.sections), p.active ? 1 : 0, m + 1);
  return Number(res.lastInsertRowid);
}

export function updateProduct(id: number, p: ProductInput) {
  open()
    .prepare(
      `UPDATE products SET name=?, weave=?, category=?, description=?, price=?, compare_at=?, stock=?, palette=?, sections=?, active=? WHERE id=?`
    )
    .run(p.name, p.weave, p.category, p.description, p.price, p.compareAt, p.stock, JSON.stringify(p.palette), JSON.stringify(p.sections), p.active ? 1 : 0, id);
}

export function deleteProduct(id: number) {
  open().prepare("DELETE FROM products WHERE id = ?").run(id);
}

// ── Orders ──────────────────────────────────────────────────────────────

export function createOrder(o: Omit<Order, "id" | "createdAt" | "status" | "sessionId">): Order {
  const id = "TH-" + crypto.randomBytes(4).toString("hex").toUpperCase();
  open()
    .prepare(
      `INSERT INTO orders (id,items,customer,subtotal,discount,shipping,total,status,provider) VALUES (?,?,?,?,?,?,?,'pending',?)`
    )
    .run(id, JSON.stringify(o.items), JSON.stringify(o.customer), o.subtotal, o.discount, o.shipping, o.total, o.provider);
  return getOrder(id)!;
}

export function getOrder(id: string): Order | null {
  const r = open().prepare("SELECT * FROM orders WHERE id = ?").get(id) as Row | undefined;
  return r ? toOrder(r) : null;
}

export function listOrders(): Order[] {
  return (open().prepare("SELECT * FROM orders ORDER BY created_at DESC").all() as Row[]).map(toOrder);
}

export function setOrderSession(id: string, sessionId: string) {
  open().prepare("UPDATE orders SET session_id = ? WHERE id = ?").run(sessionId, id);
}

/** Marks an order paid once and takes the pieces out of stock. Safe to call twice. */
export function markOrderPaid(id: string) {
  const db = open();
  const o = getOrder(id);
  if (!o || o.status !== "pending") return;
  db.exec("BEGIN");
  db.prepare("UPDATE orders SET status = 'paid' WHERE id = ?").run(id);
  const dec = db.prepare("UPDATE products SET stock = MAX(stock - ?, 0) WHERE id = ?");
  for (const it of o.items) dec.run(it.qty, it.productId);
  db.exec("COMMIT");
}

export function setOrderStatus(id: string, status: OrderStatus) {
  open().prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, id);
}

// ── Newsletter ──────────────────────────────────────────────────────────

export function addSubscriber(email: string) {
  open().prepare("INSERT OR IGNORE INTO subscribers (email) VALUES (?)").run(email);
}

export function countSubscribers(): number {
  return (open().prepare("SELECT COUNT(*) AS n FROM subscribers").get() as { n: number }).n;
}
