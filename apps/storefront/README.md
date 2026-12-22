# Yarn Stories

Storefront for a handmade crochet shop.

**Live demo: [yarn-stories.vercel.app](https://yarn-stories.vercel.app)**

[![Tour of Yarn Stories](docs/screenshots/tour.gif)](https://yarn-stories.vercel.app)

| Desktop | Mobile |
| --- | --- |
| ![Desktop](docs/screenshots/desktop.png) | <img src="docs/screenshots/mobile.png" width="220" alt="Mobile"> |

**Stack:** Next.js · React 19 · Tailwind CSS 4 · Zustand · Neon Postgres

## What it does

- Catalogue with categories, search and wishlist
- Cart kept in the browser; order totals are priced on the server
- UPI QR and WhatsApp checkout
- Accounts with signed httpOnly session cookies

## Details

Handmade crochet shop for keychains, plushies, accessories, home and car decor, and custom orders.

- **Live:** [yarn-stories.vercel.app](https://yarn-stories.vercel.app)
- **Instagram:** [@yarn_.stories](https://www.instagram.com/yarn_.stories)
- **Repo package name:** `yarn-stories` (folder may still be named `zenxacart`)

## What this app does

- Browse a curated product catalogue with categories, search, and wishlist
- Add items to a client-side cart (Zustand, persisted in the browser)
- Check out as a guest or signed-in user: shipping form → server-priced pending order → UPI QR / WhatsApp (Stripe/PayPal hooks exist but card charge APIs are currently disabled)
- Create an account to save addresses, wishlist, and order history
- Serve product and home share images, sitemap, and robots for SEO
- Optionally load product media from Cloudflare R2 instead of `public/`

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js App Router (see `AGENTS.md` — this Next version may differ from older docs) |
| UI | React 19, Tailwind CSS 4, Framer Motion, Embla carousel |
| State | Zustand (cart / auth / catalog UI) |
| Database | Neon Postgres via `pg` (`src/lib/server/db.ts`); Prisma is present for generate/postinstall |
| Auth | Email + salted scrypt password; HMAC-signed httpOnly cookie (`yarn_stories_session`, 7 days) |
| Hosting | Vercel |
| Media | Local `public/` or Cloudflare R2 |
| Payments | UPI QR + WhatsApp first; Stripe/PayPal UI optional |

## Getting started

```bash
npm install
```

Create `.env.local` in the project root (never commit it — `.env*` is gitignored):

```bash
DATABASE_URL=postgresql://…          # Neon pooled connection string
SESSION_SECRET=<a-long-random-string>  # required in production
# optional:
# DB_SCHEMA=public
# NEXT_PUBLIC_SITE_URL=http://localhost:3000
# CORS_ALLOWED_ORIGINS=https://ksyarntales.com,https://www.ksyarntales.com  # defaults to SITE_URL and its www host
# NEXT_PUBLIC_MEDIA_BASE_URL=https://…/yarn-stories
# NEXT_PUBLIC_UPI_ID=…
```

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Tables are created automatically on first DB use (`CREATE TABLE IF NOT EXISTS` in `src/lib/server/db.ts`). No manual migration step is required for the app’s own schema.

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Local development server |
| `npm run build` | Production build |
| `npm start` | Run the production build |
| `npm run lint` | ESLint |
| `npm run upload:media` | Upload `public/yarn` and `public/reels` to R2 |

## Environment variables

### Required for accounts and orders

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Neon **pooled** Postgres URL |
| `SESSION_SECRET` | Production | Signs session cookies. Dev falls back to an insecure default if unset |
| `DB_SCHEMA` | No | Schema name (default `public`). Useful for isolated local/test schemas |
| `STOREFRONT_DATABASE_URL` | No | Pooled connection string for the `ks_storefront` role. Used instead of `DATABASE_URL` when set |
| `DB_AUTO_CREATE` | No | Set to `1` only for a throwaway local schema: creates the tables on first request. In production the tables come from the `packages/db` migrations and the app role cannot run DDL |
| `NEXT_PUBLIC_SITE_URL` | No | Canonical site URL for sitemap, OG, and absolute links (defaults to the Vercel URL) |

### Media (Cloudflare R2)

If `NEXT_PUBLIC_MEDIA_BASE_URL` is unset, images and reels are served from `/public`.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_MEDIA_BASE_URL` | Public base ending at the `yarn-stories` prefix (printed by the upload script) |
| `R2_ENDPOINT` | S3-compatible API endpoint |
| `R2_BUCKET` | Bucket name |
| `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY` | Upload credentials |
| `R2_PUBLIC_BASE_URL` | Public CDN/base URL of the bucket |

Upload flow:

```bash
npm run upload:media
# then set NEXT_PUBLIC_MEDIA_BASE_URL to the printed value in .env.local and Vercel
```

`next.config.ts` allows `next/image` for that media host and sets CSP `img-src` / `media-src` accordingly.

### Checkout / brand

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_UPI_ID` | Override the shop UPI ID shown in the QR (default is in `src/lib/brand.ts`) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe UI (server create-intent currently returns 503) |
| `NEXT_PUBLIC_PAYPAL_CLIENT_ID` | PayPal UI |

### CJ Dropshipping (optional / experimental)

Used by `src/lib/cj/*` and `/api/cj/*` for an alternate catalogue/fulfillment path. Not required for the handmade catalogue.

| Variable | Purpose |
| --- | --- |
| `CJ_API_KEY` | CJ API key |
| `CJ_ACCESS_TOKEN` / `CJ_REFRESH_TOKEN` | Auth tokens |
| `CJ_API_BASE_URL` | API base (has a default) |
| `CJ_PRICE_MARKUP_PERCENT` | Markup (default `35`) |
| `CJ_DEFAULT_COUNTRY_CODE` / `CJ_FROM_COUNTRY_CODE` | Shipping countries |
| `CJ_DEFAULT_LOGISTIC_NAME` | Logistics name |
| `CJ_IS_SANDBOX` | Set `1` for sandbox |
| `CJ_WEBHOOK_SECRET` | Webhook verification |

## App routes

| Route | Description |
| --- | --- |
| `/` | Home: hero, categories, featured products, reels, trust strip |
| `/shop` | Full catalogue with filters |
| `/products/[slug]` | Product detail (`name-slug-<cuid>`; cuid is the stable id) |
| `/checkout` | Shipping → payment (UPI / WhatsApp / optional gateways) |
| `/login` | Sign in / register |
| `/account` | Profile, addresses, wishlist, orders |

Legacy `/product/:oldId` URLs redirect permanently to the cuid-based paths (`src/data/legacy-ids.ts`).

## API overview

Auth and CORS for `/api/*` are handled in `src/proxy.ts` (origin checks, credentials, no-store).

| Endpoint | Role |
| --- | --- |
| `POST /api/auth/register` | Create account |
| `POST /api/auth/login` | Sign in |
| `POST /api/auth/logout` | Clear session (bumps `session_version`) |
| `GET /api/auth/me` | Current user |
| `GET/PATCH /api/account/profile` | Profile |
| `GET/POST /api/account/addresses` | List / add addresses |
| `PATCH/DELETE /api/account/addresses/[id]` | Update / remove address |
| `GET/POST/DELETE /api/account/wishlist` | Wishlist |
| `GET /api/account/orders` | Order history for the signed-in user |
| `GET /api/account/stats` | Account summary stats |
| `POST /api/orders` | Create or update a **Pending** checkout order (guest or user) |
| `GET /api/categories` | Categories |
| `POST /api/checkout/stripe/create-intent` | Disabled (503) until totals are server-priced |
| `POST /api/checkout/paypal/*` | PayPal create/capture helpers |
| `/api/cj/*` | CJ products, orders, webhook |

Rate limiting lives in `src/lib/server/rate-limit.ts` (e.g. orders endpoint).

## Orders and pricing

### Checkout flow

1. Cart items live in the browser (Zustand + `localStorage`).
2. On “Continue to Payment”, checkout sends `{ clientRef, items: [{ cuid, quantity }], shipping }` to `POST /api/orders`.
3. The server ignores client prices. `priceOrder` in `src/lib/server/pricing.ts` resolves each `cuid` against `src/data/products.ts`, builds line items, subtotal, and delivery fee.
4. `saveOrder` in `src/lib/server/db.ts` upserts by `client_ref` while status is `Pending`, so going back and forth in checkout does not create duplicates.
5. The UI shows the server `orderNumber` and `total`, then payment options.

Guests can place orders (`user_id` may be null). Signed-in users are attached when a session exists.

### Discounts

Edit `discountPercent` in `src/data/products.ts`:

- The catalogue `price` on each product is **what the customer pays**.
- `originalPrice` is derived so the strike-through / “-%” badge matches the percentage.
- Discounts are capped at `MAX_DISCOUNT_PERCENT` (70).

Placeholder list prices are noted in that file — replace them with the owner’s real prices when ready.

### Delivery

Configured in `src/lib/brand.ts`:

- Free shipping at or above **₹1599**
- Otherwise flat **₹79**

## Database model (app-managed)

Created on demand under `DB_SCHEMA` (default `public`):

| Table | Contents |
| --- | --- |
| `users` | id, name, email, password_hash, session_version |
| `addresses` | Saved shipping addresses per user |
| `wishlist_items` | `(user_id, product_cuid)` |
| `orders` | order_number, status, totals, optional `user_id`, unique `client_ref`, `customer` / `lines` JSON, subtotal, delivery_fee |

Order statuses: `Pending` → `Processing` → `Shipped` → `Delivered` (or `Cancelled`).

## Project map

```
src/
  app/                 # pages, layouts, API routes, sitemap, robots, OG
  components/          # UI: header, cart, product cards, hero, checkout bits
  data/                # products, reels, legacy id map
  hooks/               # auth, cart, catalog helpers
  lib/
    brand.ts           # name, UPI, shipping, site URL, formatting
    media.ts           # media() helper for R2 or public/
    product-url.ts     # slug + cuid helpers
    server/
      db.ts            # Postgres pool + schema + CRUD
      pricing.ts       # server order pricing
      session.ts       # cookie auth
      rate-limit.ts
      input.ts         # request parsing helpers
    cj/                # optional CJ Dropshipping client
  stores/              # zustand: cart, auth, catalog
  proxy.ts             # API CORS / origin gate
public/
  yarn/                # product images
  reels/               # short videos
  og/                  # share images
scripts/
  upload-media.mjs     # R2 uploader
```

## Security notes

- Passwords: salted scrypt (`hashPassword` / `verifyPassword` in `db.ts`)
- Sessions: httpOnly, `SameSite=lax`, secure in production; logout increments `session_version` so old cookies fail
- Security headers and CSP in `next.config.ts` (frame deny, nosniff, HSTS, etc.)
- API origin checks in `src/proxy.ts`
- Order totals are computed on the server from the catalogue — do not trust browser prices
- Stripe PaymentIntent creation is intentionally turned off until it uses the same server pricing path

## Deploy (Vercel)

1. Repo is linked to the Vercel project `yarn-stories` (local link lives in `.vercel/`, gitignored).
2. Set the same env vars in the Vercel project as in `.env.local` (`DATABASE_URL`, `SESSION_SECRET`, media/UPI as needed).
3. Push to `main` to trigger a production deploy (Git integration), or run `npx vercel deploy --prod` when the Vercel CLI can reach the API.

```bash
git push origin HEAD:main
```

After changing media hosts, confirm `NEXT_PUBLIC_MEDIA_BASE_URL` is set on Vercel and that the host is allowed in `next.config.ts` (driven by that env var).

## Brand and copy

Edit `src/lib/brand.ts` for shop name, tagline, Instagram, email, WhatsApp number, UPI default, shipping thresholds, and site description used in metadata.
