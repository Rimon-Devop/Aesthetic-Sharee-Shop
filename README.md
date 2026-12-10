# THARI — Kanchipuram Silks

A full-stack e-commerce store for handwoven silk sarees, built with **Next.js 16 (App Router)**, **React 19** and **TypeScript**.
It has an animated storefront, a cart and checkout, Stripe payments and an admin panel for products and orders.

## Features

**Storefront** (works on desktop and mobile)
- Silk-curtain intro that lifts on first visit, a floating nav that highlights the current section, and a scrolling ticker
- **Hero** showroom slider
- **Six Moods**: six sarees shown in arched frames
- **Try the Look**: a carousel of styled looks with an "In this look" panel and *Add full look to bag*
- **Pick a Silk**: colour cards that tilt in 3D as the pointer moves
- **The Rack**: sarees on hangers with category filters; pick one to open a quick view with blouse sizes
- **The Muse**: a draggable gallery of cards laid out on an arc
- **Feel the drape**: a looping fabric "film"
- **Silk, in motion**: a 3D reel carousel and a full-screen story viewer
- **The Bridal Collection**: a fan of arched cards
- **Three silks, one weave**: pick three silks to weave a flowing ribbon, with 10% off
- Cart drawer, wishlist, toasts and the "any three silks, 10% off" rule

**Backend**
- SQLite database (Node's built-in `node:sqlite`, so no native packages), seeded with 56 pieces on first run
- Server-side pricing: totals, discounts and stock are always recalculated from the database
- **Stripe Checkout** (test mode), with a webhook and a check on return. With no Stripe key, it uses a built-in **demo payment** flow instead.
- Order confirmation page; stock goes down when an order is paid

**Admin panel** (`/admin`)
- Password login with a signed, httpOnly session cookie
- Overview: revenue, average order, orders to ship, low stock and best sellers
- Products: search, filter, show/hide, create, edit and delete, with a live artwork preview
- Orders: filter by status, see order details and update the status (pending → paid → shipped → delivered)

All product artwork is drawn with SVG from each product's colours (body, border, zari, motif).
New products added in the admin panel get artwork automatically.
To use real photography later, swap the components in `components/art/`.

## Getting started

Requires **Node.js 22.13+**.

```bash
npm install
cp .env.example .env.local   # optional: set ADMIN_PASSWORD, SESSION_SECRET, Stripe keys
npm run dev
```

- Store: http://localhost:3000
- Admin: http://localhost:3000/admin (dev password `thari-admin` unless `ADMIN_PASSWORD` is set)

`npm run db:reset` wipes the local database. It is re-seeded on the next request.

### Stripe (optional)

1. Add your test secret key to `.env.local` as `STRIPE_SECRET_KEY=sk_test_...`.
2. For webhooks, run `stripe listen --forward-to localhost:3000/api/webhooks/stripe` and set `STRIPE_WEBHOOK_SECRET`.
3. Pay with the test card `4242 4242 4242 4242`.

## Project structure

```
app/
  page.tsx                 storefront
  checkout/, pay/, order/  checkout, demo payment, confirmation
  admin/                   login, overview, products, orders, server actions
  api/                     checkout, newsletter, Stripe webhook, demo payment
components/
  art/                     SVG artwork (figures, hangers, swatches, curtain, showroom, ribbon)
  store/                   storefront sections, cart context, overlays
  admin/                   product form, admin nav
lib/
  db.ts                    SQLite schema, seed and queries
  seed.ts                  product catalogue
  pricing.ts               discount and shipping rules
  auth.ts                  admin session
  stripe.ts                Stripe client
```

## Live preview on GitHub Pages

GitHub Pages can only host static files, so a GitHub Actions workflow (`.github/workflows/pages.yml`) builds a static copy of the storefront on every push to `main`.
Every section, the cart and the wishlist work there. Checkout, payments and the admin panel need the full-stack deploy below.

To build the static copy yourself: `PAGES_BASE_PATH=/Aesthetic-Sharee-Shop npm run build:pages` (output in `out/`).

## Deploying the full store

The database is a SQLite file, so deploy somewhere with a persistent disk (Render, Railway or Fly.io, for example).
Set `DATABASE_PATH` to a file on that disk, and set `ADMIN_PASSWORD`, `SESSION_SECRET` and `NEXT_PUBLIC_SITE_URL`.
Serverless hosts such as Vercel don't keep files between requests. To deploy there, swap `lib/db.ts` for a hosted database like Turso or Postgres.
