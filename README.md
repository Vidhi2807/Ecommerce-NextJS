# Veloce Market — Full-Stack E-Commerce Web Application

A complete, production-ready full-stack e-commerce platform built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **MongoDB Atlas (Mongoose)**, **Auth.js (NextAuth v5)**, **Zustand**, **React Hook Form**, and **Zod**.

The application provides two visually distinct, database-backed interfaces:
1. **Customer Storefront** (`/`): Modern editorial storefront for browsing, filtering, cart & wishlist management, Cash on Delivery (COD) checkout, order tracking, returns, and verified buyer reviews.
2. **Admin Operations Dashboard** (`/admin`): Dark-sidebar management console with real-time MongoDB aggregations for revenue, order pipeline metrics, product CRUD, and strict order workflow controls.

---

## Customer Features

- **Home Page (Static / ISR 60s)**: Hero showcase, popular categories, featured products, best-selling products, and new arrivals.
- **Product Catalog (`/products`, ISR 60s)**: Live MongoDB search, category, subcategory, brand, and price range filters, sorting (newest, price low-to-high, price high-to-low, rating, best selling), URL query parameter synchronization, and server-side pagination.
- **Categories (`/categories` & `/categories/[category]`, ISR 60s)**: Nested category and subcategory browsing with live product counts.
- **Product Details (`/products/[id]`, SSG + ISR 60s)**: Multi-image gallery, variant selector, stock availability indicator (Add to Cart disabled when stock is `0`), quantity controls, wishlist toggle, related products, and verified purchase reviews.
- **Shopping Cart (`/cart`, CSR)**: Persistent local cart via Zustand + `localStorage` for guests, live navbar badge, subtotal, shipping fee calculation (free shipping >= ₹999, otherwise ₹79), quantity adjustments, and clear cart.
- **Wishlist (`/wishlist`)**: Save/remove products from cards or detail pages; synced with MongoDB for authenticated users.
- **Authentication (`/login`, `/register`)**: Auth.js v5 with bcrypt-hashed Credentials and Google OAuth. Self-registration strictly assigns `USER` role.
- **Checkout (`/checkout`, Dynamic)**: Authentication required, React Hook Form + Zod shipping validation, Cash on Delivery (COD) only, server-side price calculation, atomic stock decrement, and order success confirmation (`/order-success/[id]`).
- **My Orders & Order Details (`/orders`, `/orders/[id]`, Dynamic)**: Status filters, complete status timeline (`statusHistory`), self-service cancellation (when `PENDING` or `CONFIRMED` with required reason), and return requests (when `DELIVERED` within 7 days with required reason).
- **Verified Reviews**: Restricted to users with a `DELIVERED` order containing the product; one review per user per product; supports edit/delete and automatically recalculates product average rating.

---

## Admin Features

- **Protected `/admin` Route Group**: Verified via Next.js middleware and server-side `requireAdmin()` checks against MongoDB.
- **Operational Dashboard (`/admin`, Dynamic)**:
  - Order metrics: Total, Pending, Confirmed, Shipped, Delivered, Cancelled, Rejected, and Pending Return Requests.
  - Catalog metrics: Total Products, Total Customers, Low-Stock Products (`<= 10`) alert list.
  - Revenue metrics via `RevenueEntry` aggregation: Today, Yesterday, This Week, Last Week, and All-Time Net Revenue.
- **Product Management (`/admin/products`, `/admin/products/new`, `/admin/products/[id]/edit`)**:
  - React Hook Form + Zod validated product creation and editing (name, description, price, stock, category, subcategory, brand, images, variants, active/featured flags).
  - Smart deletion: hard-deletes unused products and soft-deletes (`isActive: false`) products referenced by existing orders.
  - Triggers `revalidatePath` on storefront routes after mutations.
- **Order Management (`/admin/orders`, `/admin/orders/[id]`)**:
  - Defaults to `PENDING` orders, with search by order number or customer email, status filter tabs, and pagination.
  - Displays only valid next status transitions from `src/lib/order-status.ts` and requires reasons for rejections and return decisions.

---

## Technology Stack

- **Framework**: Next.js 15 (App Router, Server Components, Server Actions, Route Handlers)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS v4
- **Database**: MongoDB Atlas + Mongoose ODM
- **Authentication**: Auth.js (NextAuth v5) with Credentials + Google OAuth + `bcryptjs`
- **Client State**: Zustand with `persist` middleware (`localStorage`)
- **Forms & Validation**: React Hook Form + `@hookform/resolvers` + Zod

---

## Project Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your credentials (never commit `.env.local`):

```env
MONGODB_URI="mongodb+srv://<username>:<password>@<cluster>.mongodb.net/ecommerce?retryWrites=true&w=majority"
AUTH_SECRET="your-generated-secret"
AUTH_URL="http://localhost:3000"

AUTH_GOOGLE_ID="your-google-oauth-client-id"
AUTH_GOOGLE_SECRET="your-google-oauth-client-secret"

SEED_ADMIN_NAME="Store Admin"
SEED_ADMIN_EMAIL="admin@velocemarket.com"
SEED_ADMIN_PASSWORD="YourStrongAdminPassword123!"

NEXT_PUBLIC_APP_NAME="Veloce Market"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

Generate `AUTH_SECRET` using:
```bash
npx auth secret
```

### 3. Database & Seed Script

Run the idempotent seed script to import `scripts/product.json` into MongoDB and create the initial admin account using your `.env.local` `SEED_ADMIN_*` variables:

```bash
npm run seed
```

Running `npm run seed` multiple times safely skips existing products and the existing admin user without overwriting data.

### 4. Start Development Server

```bash
npm run dev
```

Open `http://localhost:3000` for the Customer Storefront, or sign in with your seeded admin account and visit `http://localhost:3000/admin`.

---

## Order Status Transition Table

All transitions are enforced by the shared state machine in `src/lib/order-status.ts` on both frontend UI and backend Server Actions:

| Current Status | Allowed Next Status | Permitted Actor | Reason Required | Stock & Revenue Side Effects |
| --- | --- | --- | --- | --- |
| `PENDING` | `CONFIRMED` | Admin | No | — |
| `PENDING` | `REJECTED` | Admin | Yes | Restores stock atomically |
| `PENDING` | `CANCELLED` | User / Admin | Yes | Restores stock atomically |
| `CONFIRMED` | `SHIPPED` | Admin | No | — |
| `CONFIRMED` | `REJECTED` | Admin | Yes | Restores stock atomically |
| `CONFIRMED` | `CANCELLED` | User / Admin | Yes | Restores stock atomically |
| `SHIPPED` | `DELIVERED` | Admin | No | Sets `deliveredAt`; creates `SALE` `RevenueEntry` |
| `DELIVERED` | `RETURN_REQUESTED` | User (within 7 days) | Yes | — |
| `RETURN_REQUESTED` | `RETURNED` | Admin | Yes | Restores stock atomically; creates negative `REFUND` `RevenueEntry` |
| `RETURN_REQUESTED` | `RETURN_REJECTED` | Admin | Yes | — |

---

## Revenue Calculation Rules

- Revenue is aggregated directly from the `RevenueEntry` collection in MongoDB (`src/lib/services/admin.service.ts`).
- Only `DELIVERED` orders generate a positive `SALE` entry (`+order.total`).
- Only approved returns (`RETURNED`) generate a negative `REFUND` entry (`-order.total`).
- `PENDING`, `CONFIRMED`, `SHIPPED`, `CANCELLED`, `REJECTED`, `RETURN_REQUESTED`, and `RETURN_REJECTED` orders never contribute to sales revenue.
- A unique compound index `{ order: 1, type: 1 }` prevents duplicate revenue entries.

---

## Zustand State Management & Cart Synchronization

- **Guest Cart (`src/lib/stores/cart.store.ts`)**: Persisted in `localStorage` under `veloce-cart-storage` so guest carts survive page refreshes.
- **Login Synchronization (`src/components/providers/AppProviders.tsx`)**: Upon login, `CartAndWishlistSyncManager` sends the guest cart to `syncCartAfterLoginAction`, which merges guest items with the user's MongoDB `Cart`, combines duplicate `(productId, variant)` entries, removes deleted/inactive products, clamps quantities to live stock, saves to MongoDB, and updates Zustand.
- **Authenticated Mutations (`src/hooks/useCartActions.ts`)**: Every add/update/remove/clear action saves the updated cart to MongoDB while logged in.
- **Logout**: Clears the local Zustand cart and wishlist state while keeping the MongoDB cart intact for the user's next login.
- **Checkout**: Server action `placeOrderAction` reads the cart strictly from MongoDB, computes totals on the server, creates the order, clears the MongoDB cart, and the client clears Zustand.

---

## Deployment (Vercel + MongoDB Atlas)

1. Whitelist Vercel / `0.0.0.0/0` in MongoDB Atlas Network Access (or configure VPC peering).
2. Add all variables from `.env.example` in Vercel Project Settings -> Environment Variables (update `AUTH_URL` and `NEXT_PUBLIC_APP_URL` to your production Vercel domain, and add the Google OAuth callback URL `https://<your-domain>/api/auth/callback/google` in Google Cloud Console).
3. Deploy via Vercel CLI or GitHub integration.
