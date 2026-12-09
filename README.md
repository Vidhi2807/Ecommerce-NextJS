# LUXORA — Full-Stack Editorial E-Commerce Application

**Discover Your Everyday Luxury.**

LUXORA is a complete, production-ready full-stack e-commerce web application built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **MongoDB Atlas (Mongoose)**, **Auth.js (NextAuth v5)**, **Zustand**, **React Hook Form**, and **Zod**.

It pairs a warm editorial customer storefront (`#F7F5F0` / `#FFFFFF` / `#171717` / `#FF623D`) with a separate dark-charcoal Admin Studio (`/admin`), both backed by the same MongoDB database.

---

## Customer Features

- **Home (`/`, ISR 60s)**: Editorial split hero, 6 curated departments, Trending Now, asymmetric New Arrivals spotlight, manifesto banner, Best Sellers, and newsletter dispatch.
- **Shop & Search (`/products`, `/shop`, `/search`, ISR 60s)**: Live MongoDB search, category, subcategory, brand, price range, and New Arrival filtering, sorting (featured, newest, price, popularity, rating), URL query persistence, and server-side pagination.
- **Categories (`/categories` & `/categories/[category]`, ISR 60s)**: Nested category and subcategory browsing.
- **Product Details (`/products/[id]`, SSG + ISR 60s)**: Zoomable `next/image` gallery, variant/color swatches, stock availability, specifications, related products, and verified-buyer reviews.
- **Cart & Wishlist (`/cart`, `/wishlist`, Slide-over Cart Drawer)**: Zustand `persist` (`localStorage`) for guests, automatic cart & wishlist merge into MongoDB on login, DB persistence for authenticated mutations, and local state clear on logout.
- **Checkout & Orders (`/checkout`, `/order-success/[id]`, `/orders`, `/orders/[id]`, `/profile`)**: Protected routes; Cash on Delivery (COD) only; server-side price & stock validation; atomic stock decrement; 9-status order workflow; self-service cancellation (`PENDING`/`CONFIRMED`) and 7-day return requests (`DELIVERED`).
- **Information Pages**: `/about`, `/contact`, `/terms`.

## Admin Studio Features (`/admin`)

- **Protected Admin Layout**: Verified via `middleware.ts` and server-side `requireAdmin()` checks against MongoDB.
- **Dashboard (`/admin`)**: Net revenue metrics (today, yesterday, this week, last week, all-time), 6-month `RevenueEntry` bar chart, order pipeline breakdown, top-selling products, low-stock alerts, and recent orders.
- **Products (`/admin/products`, `/admin/products/new`, `/admin/products/[id]/edit`)**: Full CRUD with React Hook Form + Zod, inline stock/active/featured/new-arrival controls, and order-safe soft deletion.
- **Orders (`/admin/orders`, `/admin/orders/[id]`)**: Defaults to `PENDING` orders, customer/order search, status filter tabs, and strict server-validated status transitions.
- **Customers & Reviews (`/admin/customers`, `/admin/reviews`, `/admin/settings`)**: Registered customer directory with order history, review moderation with automatic rating recalculation, and platform status overview.

---

## Custom Brand Assets

- `public/images/luxora-logo.svg` — Full LUXORA geometric `L` + sparkle monogram & wordmark lockup.
- `public/images/luxora-icon.svg` — Compact geometric `L` + sparkle icon mark.
- `src/app/icon.svg` — Browser favicon.

---

## Setup & Seeding

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Configure `.env.local`** (copy from `.env.example` and fill in your credentials):
   - `MONGODB_URI` — MongoDB Atlas connection string (targeting the `luxora` database).
   - `AUTH_SECRET` — Generate with `npx auth secret` or `openssl rand -base64 32`.
   - `AUTH_URL` — `http://localhost:3002` locally (or your `https://<project>.vercel.app` domain in Vercel).
   - `AUTH_GOOGLE_ID` & `AUTH_GOOGLE_SECRET` — Optional Google OAuth credentials.
   - `SEED_ADMIN_NAME`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` — Initial admin account credentials for seeding.
   - `NEXT_PUBLIC_APP_NAME` — `LUXORA`
   - `NEXT_PUBLIC_APP_URL` — `http://localhost:3002` locally (or your Vercel production URL).
3. **Seed MongoDB** (idempotent — inserts 6 categories, 36 LUXORA products, initial admin account, and sample verified order/reviews):
   ```bash
   npm run seed
   ```
4. **Run locally** (`http://localhost:3002`):
   ```bash
   npm run dev
   ```

---

## Vercel Deployment Checklist

1. Import the Git repository in Vercel (do **not** commit `.env.local`).
2. Add the required environment variables in **Vercel → Project Settings → Environment Variables** (`MONGODB_URI`, `AUTH_SECRET`, `AUTH_URL`, `NEXT_PUBLIC_APP_NAME`, `NEXT_PUBLIC_APP_URL`, and optional `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET`).
3. Ensure MongoDB Atlas **Network Access** permits serverless connections (`0.0.0.0/0`).
4. Run `npm run seed` once against the target database before first launch if seeding a fresh cluster.
