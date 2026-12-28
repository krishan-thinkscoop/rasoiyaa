# Ghar ke Swaad

A full-stack Indian homemade-foods storefront built with React, Node/Express and MongoDB. It includes product collections and SKU variants, search, filters, cart, automatic quantity promotions, verified email accounts, expiring password recovery, strict refresh-token rotation, optional Google OAuth 2.0, COD checkout, newsletter signup, and role-aware admin and superadmin consoles. The responsive customer portal provides account metrics, multiple labelled delivery addresses, checkout autofill, favourites, support, order tracking, safe early-stage cancellation, and one-click reordering.

## Local setup

1. Copy `.env.example` to `.env` and replace the JWT secrets.
2. Start MongoDB with `mongod --dbpath ./data/db` (or `docker compose up -d`).
3. Run `npm install`.
4. Run `npm run seed:local` (optional: `npm run dev` also seeds on start). Plain `npm run seed` is for servers and needs real secrets and staff passwords.
5. Run `npm run dev` and open `http://localhost:5173`.

The seed creates the complete catalog, an admin account using `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`, and a superadmin using `SEED_SUPERADMIN_EMAIL` / `SEED_SUPERADMIN_PASSWORD`. On a live site (`NODE_ENV=production`) the seed refuses to create staff accounts while the two seed passwords are unset, because the defaults below are public. The development defaults are:

- Admin: `admin@gharkeswaad.local` / `ChangeMe123!`
- Superadmin: `superadmin@gharkeswaad.local` / `SuperChangeMe123!`

Admin users can manage orders, support and inventory. Superadmins additionally control products, staff roles, storefront messaging and content, contact details, discounts, shipping, COD rules, store availability, and the privileged audit log. The overview dashboard reports revenue, orders, customers, subscribers, inventory, low-stock items, monthly trends, and order status totals. Google sign-in and outbound email appear only when their environment variables are configured.

### What the seed does on each start

The seed runs on every API start and is safe to rerun. It refreshes product copy and photos, but prices, stock and availability are written only when a product is first created, so admin edits and stock reduced by orders survive a restart. Products edited or deleted in the admin panel are left alone. Ratings are never seeded: they come only from real customer reviews. `npm run seed -w @ghar-ke-swaad/api -- --force` wipes and recreates the catalogue; use it only on a throwaway database.

### Customer features worth knowing

- Guests can check an order at `/track-order` with the order number and phone, no account needed.
- A saved bag is refreshed against the live catalogue on load and at checkout, so prices and stock shown are current.
- Sold-out sizes and products stay visible (listed last) and cannot be added to the bag.
- Order emails need `RESEND_API_KEY`; without it no mail is sent and the shop must watch the admin Orders tab.

Operational launch requirements and acceptance evidence are maintained in:

- `docs/REQUIREMENT_COVERAGE.md`
- `docs/OPERATIONS_AND_COMPLIANCE.md`
- `docs/QA_MATRIX.md`

### Staff features worth knowing

- **WhatsApp link.** Admin, Storefront, "WhatsApp number": enter the 10-digit number and a chat link appears in the footer, on the Contact page and on the order confirmation. Leave it blank to hide the link.
- **Customer note.** At checkout a customer can add a short note for the kitchen (less spicy, it is a gift, call before delivery). Staff see it on the order card, the printed packing slip, the new-order email and the order download.
- **Cash to record.** Admin, Orders has a "Cash to record" filter listing delivered orders whose cash has not been recorded yet, with a one-tap "Cash collected" button on each.
- **Tracking link.** Staff can paste a courier link with or without "https://" in front.
- **Speed.** The server sends scripts, styles and product data compressed and tells browsers to keep built files for a year. Each page preloads only the main photo it actually shows.
- **Product photos.** Admin, Products, Add or Edit has "Upload photo" and "Add another photo". Photos are shrunk in the browser (longest side 1200 px) and saved in `apps/api/uploads` (or the folder named in `UPLOAD_DIR`). On a server, point `UPLOAD_DIR` at a folder outside the release so a new release does not delete the photos, and include it in backups. Only staff can upload, and only real JPG, PNG or WebP pictures up to 4 MB are accepted.
- **New order notice.** While the admin panel is open it checks every minute and shows "1 new order has arrived" with a button to load it. Nothing reloads on its own, so text being typed is never lost. Long order lists show 25 cards at a time.
- **Daily to-do.** The Overview starts with what needs doing: orders to handle, cash to record, customer requests waiting and products running low, each with a link.
- **Search.** The search box shows matching products while the customer types.
- **Changing the whole price list.** Edit the base prices in `apps/api/src/seedData.ts`, put the outgoing prices in `OLD_PRICES` in `apps/api/src/applyPrices.ts`, build, then run `node dist/applyPrices.js` in `apps/api` to preview and add `--apply` to write. Prices set by hand in the admin panel are left alone; stock is never touched.
- **Order download.** Admin, Orders, "Download orders (Excel)" gives one row per order with customer name, phone, address, items, totals and courier details. Dates are in India time.
- **Order limits.** One order can hold up to 40 items in total. Bigger orders should be taken by phone.
- **Two-step login for staff.** Admin, Account security. To move to a new phone, turn it off with a current code, then set it up again.
- **Staff land on the admin screen** after logging in. Customers go back to the page they came from.

### Safety switches

Development shortcuts (default secrets, default staff passwords, reset links shown in the API response) work only on a developer machine: `NODE_ENV` is `development` (set by `npm run dev`) or `test`. Seed a local database with `npm run seed:local -w @ghar-ke-swaad/api`. Anything else, including a server that forgot to set `NODE_ENV`, counts as production and must set `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` or it will refuse to start.

## Verification

Run `npm test` for API and component tests and `npm run build` for production type/build checks.

With both local servers running, four browser checks are available (they use the installed Chrome):

- `node scripts/live-customer-qa.cjs` walks the shop as a customer (186 checks).
- `node scripts/local-signed-in-smoke.cjs` logs in with the local test accounts and opens every account and admin tab, on a phone and a desktop size, failing on any crash.
- `node scripts/local-a11y-sweep.cjs` checks labels, headings, tap sizes and sideways scroll at five screen widths.
- `node scripts/local-contrast-sweep.cjs` checks text contrast.

Each prints an empty result when everything passes. `scripts/live-seo-qa.cjs` is meant for the live site: on localhost its canonical and robots checks fail by design.
