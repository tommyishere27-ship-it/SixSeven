# Deploying Your Store

A Next.js (App Router) store backed by Neon Postgres + Neon object storage, built
to deploy on Vercel. The app talks to Neon over the HTTPS/WebSocket serverless
driver (port 443), so no raw Postgres (5432) connectivity is needed at runtime.

## 1. Prerequisites

- The Neon project/branch that already holds the schema (Product, CustomerProfile,
  Order, OrderItem, LoginAttempt). Locally this is whatever `DATABASE_URL` points at.
- A Vercel project linked to this repo.

## 2. Environment variables

Set these in the Vercel project (Settings → Environment Variables). They live only
in local `.env`, which is gitignored, so nothing ships automatically.

| Variable | Who sets it | Notes |
|---|---|---|
| `ADMIN_PASSWORD` | **You, by hand** | Gate for `/admin`. If unset, admin is locked out **by design** (fail-closed). |
| `DATABASE_URL` | Neon | **Pooled** endpoint (hostname usually contains `-pooler`). Used by the running app. |
| `DATABASE_URL_UNPOOLED` | Neon | **Direct** endpoint. Used by `prisma migrate` only. |
| `AWS_ENDPOINT_URL_S3`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION` | Neon | Object storage for product image uploads. |

Easiest path: use the **Neon–Vercel integration**, which injects all the Neon-managed
vars automatically. Then add `ADMIN_PASSWORD` yourself — it's the only one Neon
doesn't provide.

> **Use the production branch's values, not your dev `.env`.** Every Neon var above
> is specific to a branch/environment. Pull prod values with `neon deploy` against the
> production branch, or let the Neon–Vercel integration inject them.

### Automatic WhatsApp orders (optional)

Set `WHATSAPP_TOKEN` (a Meta system user token with `whatsapp_business_messaging`) and
`WHATSAPP_PHONE_NUMBER_ID` (the *sending* number's ID, not the store's own number), then
redeploy. Orders are then messaged to `WHATSAPP_NUMBER`. If sending fails, checkout opens
WhatsApp for the customer instead and the reason appears in `/admin/logs`.

Create this template in WhatsApp Manager: name `new_order`, category Utility, language English:

```
New SixSeven order {{1}}.
Items: {{2}}
Total: {{3}}
Customer: {{4}}
WhatsApp: {{5}}
Deliver to: {{6}}
Message the customer to arrange payment and delivery.
```

## 3. Database wiring (the two URLs)

Two connection strings, two jobs — don't swap them:

- **`DATABASE_URL` (pooled)** — the app connects here (`src/lib/db.ts`). Serverless
  functions open many short-lived connections; Neon's pooler multiplexes them so the
  connection limit isn't exhausted.
- **`DATABASE_URL_UNPOOLED` (direct)** — `prisma migrate` connects here (`directUrl`
  in `prisma/schema.prisma`). Migrations run session-level commands the pooler doesn't
  support, so they need a single direct connection.

Both must point at the database that **already has the tables** (the branch you
develop against). Point them at a fresh branch and the app 500s until migrations run
(see below).

## 4. Build command

If deploying against the existing database (tables already there), the default build
is fine — migrations are already marked applied:

```
next build
```

If you want the build to apply migrations (required for a fresh database, safe no-op
on the existing one), set the Vercel **Build Command** to:

```
prisma generate && prisma migrate deploy && next build
```

`prisma migrate deploy` is also available as `npm run db:deploy`.

## 5. First-deploy checklist

1. Env vars set in Vercel (section 2), especially `ADMIN_PASSWORD`.
2. `DATABASE_URL` / `DATABASE_URL_UNPOOLED` point at the database with the tables.
3. Add your own products (or run the seed), set prices, and upload images in `/admin`.
4. Deploy.

## 6. Post-deploy smoke test

- Homepage and a product page load (confirms app + pooled DB).
- `/admin` login works with `ADMIN_PASSWORD` (confirms auth + fail-closed gate).
- Create/edit a product and upload an image (confirms object storage / `AWS_*`).
- Place a test order and view the confirmation (confirms the order path).

## 7. Known limitations (accepted, not blockers)

- **No online payment gateway.** Every order starts `PENDING` (awaiting payment) and
  is marked paid by hand in `/admin`. Wire in your preferred payment provider (Stripe,
  PayHere, etc.) when ready — see the checkout action in `src/lib/order-actions.ts`.
- **No Content-Security-Policy header.** The other hardening headers are set in
  `next.config.ts`; a strict CSP needs per-request nonces for Next's inline scripts
  and the storage host allowlisted for images before it can be turned on safely.
- **Neon free-tier cold start.** The database scales to zero when idle; the first
  request after a quiet spell is ~1s slower (latency, not an error). Fine at launch.
