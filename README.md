# Yarn Stories

Handmade crochet shop: keychains, plushies, accessories, home and car decor, and custom orders.

Live site: [yarn-stories.vercel.app](https://yarn-stories.vercel.app)

## Stack

- **Next.js** (App Router) + React 19 + Tailwind CSS 4
- **Neon Postgres** for accounts, addresses, wishlist, and orders
- **Vercel** for hosting
- Optional **Cloudflare R2** for product images and reels
- Checkout: UPI QR / WhatsApp, plus optional Stripe and PayPal

## Getting started

```bash
npm install
# create .env.local with at least DATABASE_URL and SESSION_SECRET
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment

Minimum for local auth and orders:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon pooled connection string |
| `SESSION_SECRET` | Cookie signing secret (required in production) |
| `DB_SCHEMA` | Optional schema name (default `public`) |
| `NEXT_PUBLIC_SITE_URL` | Public site URL (defaults to the Vercel URL) |

Media (optional; falls back to `/public` when unset):

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_MEDIA_BASE_URL` | Public R2 (or CDN) base for `/yarn` and `/reels` |
| `R2_ENDPOINT`, `R2_BUCKET`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_PUBLIC_BASE_URL` | Used by `npm run upload:media` |

Checkout extras:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_UPI_ID` | Override the shop UPI ID |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` / Stripe secret | Card payments |
| `NEXT_PUBLIC_PAYPAL_CLIENT_ID` / PayPal secrets | PayPal |

## Useful paths

| Path | Role |
| --- | --- |
| `src/data/products.ts` | Catalogue and discount percentages |
| `src/lib/brand.ts` | Brand name, shipping rules, UPI, site URL |
| `src/lib/server/db.ts` | Postgres access (users, wishlist, orders) |
| `src/lib/server/pricing.ts` | Server-side order totals (client prices ignored) |
| `src/app/api/orders/route.ts` | Creates/updates pending checkout orders |
| `scripts/upload-media.mjs` | Upload `public/yarn` and `public/reels` to R2 |

## Orders and pricing

1. Checkout posts cart lines + shipping to `POST /api/orders`.
2. The API prices from the server catalogue (`priceOrder`) and saves a **Pending** order keyed by a stable `clientRef` (going back in checkout updates the same order).
3. Customers pay via UPI QR, WhatsApp, or configured Stripe/PayPal.

Discounts live in `discountPercent` in `src/data/products.ts`. The listed `price` is what customers pay; `originalPrice` is derived so the badge matches the percentage (capped at 70%).

Delivery: free at or above ₹1599, otherwise ₹79 (`src/lib/brand.ts`).

## Scripts

```bash
npm run dev           # local server
npm run build         # production build
npm run lint          # ESLint
npm run upload:media  # push images/reels to R2 (needs R2_* in .env.local)
```

## Deploy

Push to `main` on the linked GitHub repo; Vercel builds and deploys. The project is already linked (`.vercel/`). Set the same env vars in the Vercel project settings as in `.env.local`.
