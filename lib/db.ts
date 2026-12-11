import "server-only";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createClient, type Client, type InStatement, type Row } from "@libsql/client";
import { SEED_PRODUCTS } from "./seed";
import { slugify } from "./slug";
import type { Order, OrderItem, OrderStatus, Customer, Product, Section, Category, Palette } from "./types";

export { slugify };

/*
 * One code path for both setups:
 * - Local development: a SQLite file at data/thari.db (or DATABASE_PATH).
 * - Vercel (or any serverless host): a Turso database, set by TURSO_DATABASE_URL + TURSO_AUTH_TOKEN.
 */
const REMOTE_URL = process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL;
const LOCAL_PATH = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "thari.db");

declare global {
  // eslint-disable-next-line no-var
  var __thariDb: Promise<Client> | undefined;
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS products (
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
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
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
  )`,
  `CREATE TABLE IF NOT EXISTS subscribers (
    email TEXT PRIMARY KEY,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
];

async function connect(): Promise<Client> {
  let client: Client;
  if (REMOTE_URL) {
    client = createClient({ url: REMOTE_URL, authToken: process.env.TURSO_AUTH_TOKEN || process.env.DATABASE_AUTH_TOKEN });
  } else {
    fs.mkdirSync(path.dirname(LOCAL_PATH), { recursive: true });
    client = createClient({ url: `file:${LOCAL_PATH}` });
  }
  await client.batch(SCHEMA, "write");
  const { rows } = await client.execute("SELECT COUNT(*) AS n FROM products");
  if (Number(rows[0].n) === 0) await seed(client);
  return client;
}

function db(): Promise<Client> {
  if (!global.__thariDb) {
    global.__thariDb = connect().catch((e) => {
      global.__thariDb = undefined; // retry on the next request
      throw e;
    });
  }
  return global.__thariDb;
}

async function seed(client: Client) {
  const stmts: InStatement[] = SEED_PRODUCTS.map((p, i) => ({
    sql: `INSERT OR IGNORE INTO products (slug,name,weave,category,description,price,compare_at,stock,palette,sections,sort)
          VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
    args: [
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
      i,
    ],
  }));
  await client.batch(stmts, "write");
}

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
    sessionId: r.session_id == null ? null : String(r.session_id),
    createdAt: String(r.created_at),
  };
}

// ── Products ────────────────────────────────────────────────────────────

export async function listProducts(opts: { includeInactive?: boolean } = {}): Promise<Product[]> {
  const { rows } = await (await db()).execute(`SELECT * FROM products ${opts.includeInactive ? "" : "WHERE active = 1"} ORDER BY sort, id`);
  return rows.map(toProduct);
}

export async function getProduct(id: number): Promise<Product | null> {
  const { rows } = await (await db()).execute({ sql: "SELECT * FROM products WHERE id = ?", args: [id] });
  return rows[0] ? toProduct(rows[0]) : null;
}

export async function getProductsByIds(ids: number[]): Promise<Product[]> {
  if (!ids.length) return [];
  const { rows } = await (await db()).execute({ sql: `SELECT * FROM products WHERE id IN (${ids.map(() => "?").join(",")})`, args: ids });
  return rows.map(toProduct);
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

export async function createProduct(p: ProductInput): Promise<number> {
  const c = await db();
  let slug = slugify(p.name) || "piece";
  const exists = await c.execute({ sql: "SELECT 1 FROM products WHERE slug = ?", args: [slug] });
  if (exists.rows.length) slug = `${slug}-${crypto.randomBytes(2).toString("hex")}`;
  const { rows } = await c.execute("SELECT COALESCE(MAX(sort),0) AS m FROM products");
  const res = await c.execute({
    sql: `INSERT INTO products (slug,name,weave,category,description,price,compare_at,stock,palette,sections,active,sort)
          VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
    args: [slug, p.name, p.weave, p.category, p.description, p.price, p.compareAt, p.stock, JSON.stringify(p.palette), JSON.stringify(p.sections), p.active ? 1 : 0, Number(rows[0].m) + 1],
  });
  return Number(res.lastInsertRowid);
}

export async function updateProduct(id: number, p: ProductInput) {
  await (await db()).execute({
    sql: `UPDATE products SET name=?, weave=?, category=?, description=?, price=?, compare_at=?, stock=?, palette=?, sections=?, active=? WHERE id=?`,
    args: [p.name, p.weave, p.category, p.description, p.price, p.compareAt, p.stock, JSON.stringify(p.palette), JSON.stringify(p.sections), p.active ? 1 : 0, id],
  });
}

export async function deleteProduct(id: number) {
  await (await db()).execute({ sql: "DELETE FROM products WHERE id = ?", args: [id] });
}

// ── Orders ──────────────────────────────────────────────────────────────

export async function createOrder(o: Omit<Order, "id" | "createdAt" | "status" | "sessionId">): Promise<Order> {
  const id = "TH-" + crypto.randomBytes(4).toString("hex").toUpperCase();
  await (await db()).execute({
    sql: `INSERT INTO orders (id,items,customer,subtotal,discount,shipping,total,status,provider) VALUES (?,?,?,?,?,?,?,'pending',?)`,
    args: [id, JSON.stringify(o.items), JSON.stringify(o.customer), o.subtotal, o.discount, o.shipping, o.total, o.provider],
  });
  return (await getOrder(id))!;
}

export async function getOrder(id: string): Promise<Order | null> {
  const { rows } = await (await db()).execute({ sql: "SELECT * FROM orders WHERE id = ?", args: [id] });
  return rows[0] ? toOrder(rows[0]) : null;
}

export async function listOrders(): Promise<Order[]> {
  const { rows } = await (await db()).execute("SELECT * FROM orders ORDER BY created_at DESC");
  return rows.map(toOrder);
}

export async function setOrderSession(id: string, sessionId: string) {
  await (await db()).execute({ sql: "UPDATE orders SET session_id = ? WHERE id = ?", args: [sessionId, id] });
}

/** Marks an order paid once and takes the pieces out of stock. Safe to call twice. */
export async function markOrderPaid(id: string) {
  const o = await getOrder(id);
  if (!o || o.status !== "pending") return;
  const tx = await (await db()).transaction("write");
  try {
    // Only the call that flips the status takes the stock, so a webhook and a redirect can't both count it.
    const flipped = await tx.execute({ sql: "UPDATE orders SET status = 'paid' WHERE id = ? AND status = 'pending'", args: [id] });
    if (flipped.rowsAffected === 0) {
      await tx.rollback();
      return;
    }
    for (const it of o.items) {
      await tx.execute({ sql: "UPDATE products SET stock = MAX(stock - ?, 0) WHERE id = ?", args: [it.qty, it.productId] });
    }
    await tx.commit();
  } finally {
    tx.close();
  }
}

export async function setOrderStatus(id: string, status: OrderStatus) {
  await (await db()).execute({ sql: "UPDATE orders SET status = ? WHERE id = ?", args: [status, id] });
}

// ── Newsletter ──────────────────────────────────────────────────────────

export async function addSubscriber(email: string) {
  await (await db()).execute({ sql: "INSERT OR IGNORE INTO subscribers (email) VALUES (?)", args: [email] });
}

export async function countSubscribers(): Promise<number> {
  const { rows } = await (await db()).execute("SELECT COUNT(*) AS n FROM subscribers");
  return Number(rows[0].n);
}
