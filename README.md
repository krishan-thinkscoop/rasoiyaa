# Rasoiyaa

A full-stack Indian homemade-foods storefront built with React, Node/Express and MongoDB. It includes product collections and variants, search, cart, promotions, account authentication, rotating refresh tokens, optional Google OAuth 2.0, COD checkout, newsletter signup, and role-aware admin and superadmin consoles. The responsive customer portal provides account metrics, saved profile and delivery details, checkout autofill, order tracking and breakdowns, safe early-stage cancellation, and one-click reordering.

## Local setup

1. Copy `.env.example` to `.env` and replace the JWT secrets.
2. Start MongoDB with `mongod --dbpath ./data/db` (or `docker compose up -d`).
3. Run `npm install`.
4. Run `npm run seed`.
5. Run `npm run dev` and open `http://localhost:5173`.

The seed creates the complete catalog, an admin account using `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`, and a superadmin using `SEED_SUPERADMIN_EMAIL` / `SEED_SUPERADMIN_PASSWORD`. The development defaults are:

- Admin: `admin@rasoiyaa.local` / `ChangeMe123!`
- Superadmin: `superadmin@rasoiyaa.local` / `SuperChangeMe123!`

Admin users can manage orders and inventory. Superadmins additionally control products, staff roles, storefront messaging and content, contact details, discounts, shipping, COD rules, and store availability. The overview dashboard reports revenue, orders, customers, subscribers, inventory, low-stock items, monthly trends, and order status totals. Google sign-in appears only when the Google OAuth environment variables are configured.

## Verification

Run `npm test` for API and component tests and `npm run build` for production type/build checks.
