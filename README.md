# Your Store — Next.js E-commerce Template

A complete, production-ready online store built with **Next.js 15 (App Router)**,
**React 19**, **TypeScript**, **Tailwind CSS v4**, **Prisma**, and **Neon**
(Postgres + Managed Auth + object storage). Deploys to **Vercel**.

> This is a template. Replace the placeholder branding, copy, and sample products
> with your own. Everything is driven by environment variables and a database — no
> hardcoded accounts or keys.

---

## Features

- **Storefront** — home page, shop with category / size / colour filters and sorting,
  product pages with image gallery, colour swatches, per-size stock, and a size chart.
- **Cart & checkout** — client cart (persists in `localStorage`), checkout gated behind
  a customer account, atomic per-size stock decrement on order.
- **Customer accounts** — email + password sign-up / sign-in and password reset
  (Neon Managed Auth), plus a saved delivery-details profile.
- **Admin dashboard** (`/admin`) — products CRUD with image upload, orders with status,
  first-party analytics, audit logs, and newsletter subscribers (with CSV export).
- **Newsletter signup**, cookie consent, and placeholder policy pages (Shipping,
  Privacy, Terms, Contact) ready to fill in.

## Tech stack

| Layer | Tech |
|---|---|
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS v4 (`@theme` in `src/app/globals.css`) |
| Database | Neon Postgres via Prisma (serverless driver) |
| Auth | Neon Managed Auth (Better Auth) — email/password + email OTP |
| Storage | Neon object storage (S3-compatible) for product images |
| Hosting | Vercel (recommended) |

---

## Prerequisites

- **Node.js 20+** and npm
- A free **[Neon](https://neon.com)** account, and the Neon CLI: `npm i -g neon`
- (To deploy) a **Vercel** account

---

## Setup (local)

```bash
# 1. Install dependencies
npm install

# 2. Create a Neon project and provision auth + storage
neon init          # creates/links a Neon project
neon deploy        # provisions Managed Auth + the "assets" storage bucket (see neon.ts)

# 3. Configure environment
cp .env.example .env
#    Fill in .env — most values come from Neon:
#      DATABASE_URL / DATABASE_URL_UNPOOLED  → neon connection strings
#      NEON_AUTH_BASE_URL                    → `neon neon-auth status`
#      AWS_* (object storage)                → injected by `neon deploy`
#      NEON_AUTH_COOKIE_SECRET               → openssl rand -base64 32
#      ADMIN_PASSWORD                        → pick your own

# 4. Create the database schema
npx prisma migrate deploy

# 5. (Optional) Seed sample products
npm run seed

# 6. Run it
npm run dev        # http://localhost:3000
```

Admin dashboard: **http://localhost:3000/admin** — log in with your `ADMIN_PASSWORD`.

> **Note:** if sign-in redirects fail with an "invalid domain" error, add your origin to
> Neon Auth's allowlist: `neon neon-auth domain add http://localhost:3000` (and your
> production URL before launch).

---

## Customize

| What | Where |
|---|---|
| **Store name** | Search `src` for `SixSeven` / `SIXSEVEN` (header, footer, admin, page titles, policies). |
| **Hero / homepage copy** | `src/app/(store)/page.tsx` |
| **Hero / category images** | `PHOTOS` in `src/app/(store)/page.tsx` (placeholders from Unsplash; use your own files in `public/`). |
| **Colours & fonts** | `@theme` block in `src/app/globals.css` and fonts in `src/app/layout.tsx` |
| **Currency** | Edit `CURRENCY` / `LOCALE` in `src/lib/money.ts`, or set `NEXT_PUBLIC_CURRENCY` / `NEXT_PUBLIC_CURRENCY_LOCALE` in `.env`. Applies everywhere (storefront, cart, checkout, admin). |
| **Policy pages** | `src/app/(store)/{contact,privacy,terms,shipping-returns}` — fill in the `[bracketed]` placeholders. |
| **Categories** | Nav lists in `src/components/site-header.tsx` and `site-footer.tsx`. |
| **Sample products** | `prisma/seed.ts` (or just add products in `/admin`). |

---

## Deploy

See **[DEPLOY.md](./DEPLOY.md)** for the full Vercel + Neon guide. In short: use the
Neon–Vercel integration to inject the Neon env vars, add `ADMIN_PASSWORD` and
`NEON_AUTH_COOKIE_SECRET` yourself, set the build command to
`prisma generate && prisma migrate deploy && next build`, and deploy.

---

## Project structure

```
src/
  app/
    (store)/        storefront routes (home, shop, product, cart, checkout, account, policies)
    admin/          admin dashboard (products, orders, analytics, logs, subscribers)
    api/            track (analytics), upload (images), auth (Neon Auth proxy)
  components/       UI components (header, footer, cart, product form, etc.)
  lib/              data access, auth, server actions, products, stock
prisma/
  schema.prisma     database schema
  migrations/        migration history
  seed.ts            sample product seed
neon.ts             Neon services (auth + storage bucket)
```

---

## Known limitations

- **No online payment gateway.** Orders are recorded as `PENDING` and marked paid
  manually in `/admin`. Wire in Stripe / PayHere / etc. in `src/lib/order-actions.ts`.
- **Stock is tracked per size, not per colour.** Upgrade to a variant table if you
  need per-colour inventory.
- **Policy pages ship as templates** with `[bracketed]` placeholders — fill them in
  before launch.
- **Neon free tier scales to zero**, so the first request after an idle spell is ~1s
  slower (latency, not an error).

---

## License

You bought this template — build whatever you like with it. No warranty.
