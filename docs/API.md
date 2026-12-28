# Ghar ke Swaad API

Base path: `/api`  
Authentication: short-lived Bearer access token. The rotating refresh token is an HTTP-only, same-site cookie scoped to `/api/auth`.

All JSON writes are schema validated. Prices, discounts, delivery, stock, roles, order ownership, and review eligibility are authoritative on the server.

## Public and catalogue

- `GET /health`
- `GET /config`
- `GET /storefront-settings`
- `GET /products` with `page`, `limit`, `q`, `category`, `collection`, `flavor`, `minPrice`, `maxPrice`, `size`, `available`, and `sort`
- `GET /products/:slug`
- `GET /products/:slug/reviews`
- `POST /newsletter`
- `POST /orders/track` with `orderNumber` and the 10-digit `phone` given at checkout. No account needed. Rate limited. Returns a reduced view (status, dates, items, total, courier details) with no name, street address, email or staff notes. A wrong number and a wrong phone give the same 404.
- `POST /support-requests` for a public ingredient, privacy, data correction, account deletion, grievance, or general request. A successful request returns a trackable `GKS-...` ticket reference. Bot honeypots and per-IP rate limits apply.

## Authentication

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/mfa/verify` for staff login challenges
- `POST /auth/refresh`
- `POST /auth/logout`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`
- `POST /auth/send-verification`
- `POST /auth/verify-email`
- `GET /auth/me`
- `GET /auth/google` and `GET /auth/google/callback` when Google OAuth is configured

Password reset links are random, hashed at rest, single use, and expire after 30 minutes. Email verification links expire after 24 hours. Refresh-token reuse revokes the refresh-token set.

## Customer account

- `GET|PATCH /account/profile`
- `GET|POST /account/addresses`
- `PATCH|DELETE /account/addresses/:id`
- `POST /account/addresses/:id/default`
- `GET /account/favourites`
- `POST|DELETE /account/favourites/:productId`
- `PATCH /account/notifications`
- `PATCH /account/password`
- `POST /account/mfa/setup` for staff QR and manual key setup
- `POST /account/mfa/enable`
- `POST /account/mfa/disable`
- `GET /account/support-requests`
- `GET /orders/mine`
- `POST /orders/:id/cancel`
- `POST /orders/:id/support`
- `POST /products/:productId/reviews`

## Checkout

- `POST /orders`

The request contains customer email, validated delivery address, and product ID, selected variant title, and quantity for each line. Client prices are ignored. The server reloads product and SKU state, calculates discounts (rounded up to a whole rupee, so a cash total never carries paise) and the ₹999 standard-delivery boundary in integer paise, atomically reserves exact SKU stock, and stores the accepted policy and totals. A failed order write releases every reservation already made. Eligible cancellation restores exact SKU stock.

## Admin

Admin or superadmin:

- `GET /admin/stats`
- `GET /admin/orders`
- `GET /admin/orders.csv` (one row per order: status, customer name, phone, address, items, totals, courier; dates in IST; cells that look like formulas are neutralised)
- `PATCH /admin/orders/:id`
- `GET /admin/support-requests`
- `PATCH /admin/support-requests/:id`
- `PATCH /admin/products/:id`
- `GET /admin/settings`

Superadmin only:

- `POST|DELETE /admin/products/:id`
- `PATCH /admin/settings`
- `GET /admin/users`
- `PATCH /admin/users/:id/role`
- `GET /admin/audit-logs`

Sensitive staff mutations write actor, role, action, target, before or after evidence, IP, user agent, and timestamp to the audit log. Staff authenticator secrets are AES-256-GCM encrypted at rest. A staff account with MFA enabled receives no access or refresh token until a valid six-digit TOTP code completes its short-lived signed challenge.

Order operations updates can include status, courier name, tracking number, an HTTP(S) tracking URL, expected delivery, an internal fulfilment note, and COD state. COD can be marked collected or reconciled only after delivery. Staff can cancel any order that has not been delivered (customers can cancel only before preparation starts); exact-SKU stock is restored once. A status change is a conditional write, so two simultaneous changes cannot both succeed: the loser gets a 409. A cancelled order cannot be reopened and a delivered order cannot be cancelled. Internal notes are never included in customer-visible history.

## Error behavior

- `400`: invalid request or expired reset or verification token
- `401`: authentication required or expired token
- `403`: role or ownership restriction
- `404`: resource not found
- `409`: stock conflict, duplicate request, unsafe deletion, or invalid order transition
- `429`: rate limit exceeded
- `503`: storefront paused

## Review moderation

- `GET /admin/reviews` lists customer reviews, newest first (staff only).
- `DELETE /admin/reviews/:id` removes a review, recalculates the product rating from the remaining reviews and writes a `review.removed` audit entry.

Ratings shown in the shop are calculated only from reviews written by customers with a delivered order. The seed never writes ratings.

## Transactional email

When `RESEND_API_KEY` is set the API sends: order placed (customer and shop alert), order status changes, cancellation (customer and shop alert), support replies, email verification and password reset. Mail is sent in the background, so a mail outage never fails an order or a sign-up. Without the key nothing is sent.

## Security notes (28 Dec 2026)

- An MFA challenge token has its own audience and no role. It is accepted only by `POST /auth/mfa/verify`, never as an access token.
- `POST /account/mfa/setup` and `/enable` return 409 while two-step login is on. To change authenticator, disable with a current code first.
- Google sign-in is refused for staff who have two-step login on. Linking Google to an account whose email was never verified removes that account's password and sessions.
- Development shortcuts (default JWT secrets, reset and verification tokens echoed in responses, default seed staff passwords, non-secure cookie) apply only when `NODE_ENV` is `development` or `test`. Anything else, including an unset `NODE_ENV`, is treated as production.
- One order: at most 25 lines, 40 units in total, no repeated item. `POST /orders` allows 8 requests an hour per connection.
- Rate limits count an IPv6 /64 as one visitor.
- Changing a person's role signs them out of every device.
- `POST /admin/uploads` (admin or superadmin): send the picture bytes as the request body with `Content-Type` `image/jpeg`, `image/png` or `image/webp`, up to 4 MB. The first bytes are checked, so a renamed non-picture is refused. Answers `201 {"url":"/uploads/<random>.<ext>"}`. Files are served from `/uploads` with a one-year cache.
- `POST /orders` accepts an optional `customerNote` (up to 300 characters): what the customer asks of the kitchen. Staff see it on the order card, the packing slip, the new-order email and the Excel export; the customer sees it on the confirmation, in their account and in the order email.
- `POST /orders` accepts an optional `clientRequestId` (UUID). Sending the same id again returns the first order with status 200 and places nothing new. The website makes one id per checkout visit.
- A refresh cookie that was used in the last 20 seconds is still honoured, so two tabs or several requests renewing together are not logged out. An older reused cookie still ends every session.
- Saving a default address through `PATCH /account/profile` also updates the address book default when the customer has a book.
