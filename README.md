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
- SQLite database through `@libsql/client`: a local file in development, Turso in production, seeded with 56 pieces on first run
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

## Photos and videos

Real photography lives in `public/media/<section>/<product-slug>.webp` (videos as `.mp4` with a `-poster.webp`).
`lib/media-index.json` lists what exists; after adding or removing files run `node scripts/gen-media-index.mjs`.
Any product without a photo falls back to the drawn SVG artwork, so pieces added in the admin panel always show something.
`media-manifest.json` maps every production ID (e.g. `MOODS-03`) to its section and file.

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

## Deploying the full store on Vercel

The store reads and writes a database (products, orders, newsletter). Locally it uses a SQLite file in `data/`.
Vercel's servers can't keep files, so on Vercel the same database runs on **Turso** (hosted SQLite). No code changes are needed, only environment variables.

1. On [vercel.com](https://vercel.com), choose **Add New → Project** and import this GitHub repo. Leave the framework as Next.js.
2. In the project, open **Storage** (or the Marketplace), add **Turso Cloud** and connect it to the project. It adds the database URL and token as environment variables.
   The app reads `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`. If the integration uses different names, add these two yourself with the same values.
3. In **Settings → Environment Variables**, add:
   - `ADMIN_PASSWORD`: the admin panel password
   - `SESSION_SECRET`: a long random string
   - `NEXT_PUBLIC_SITE_URL`: your Vercel address, e.g. `https://aesthetic-sharee-shop.vercel.app`
   - Optional: `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` for real Stripe test payments (without them, checkout uses demo payments)
4. Redeploy. On the first visit the database creates its tables and fills in the 56 pieces.

Every push to `main` redeploys automatically.

Other hosts with a persistent disk (Render, Railway, Fly.io) can keep using the local file: set `DATABASE_PATH` to a file on that disk.
