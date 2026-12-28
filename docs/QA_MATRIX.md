# Ghar ke Swaad QA matrix

## Automated gates

- API unit and route tests: pricing boundaries, catalogue data, health, validation, protected customer actions, admin boundaries, and superadmin boundaries.
- Web tests: pricing and core customer rendering.
- TypeScript production build for API and web.
- Git whitespace validation.
- Server-rendered answer-engine checks for WebSite search, store entity, navigation, offer catalogue, collection ItemLists, product facts, verified-review provenance, FAQ, crawler discovery files, RSS, sitemap, canonical and robots behavior.

## Customer route sweep

Test homepage, shop, each category, search aliases, combined filters, every product, missing product, About, Contact, Journal, privacy, shipping, terms, cancellation and refunds, login, password recovery, checkout, account, and missing route.

For each route check status, heading, images, broken links, old brand text or OCR, horizontal overflow, keyboard focus, empty/loading/error state, and console errors. Run desktop, tablet, and mobile widths.

## Commerce scenarios

1. Select every available variant and confirm product, bag, checkout, order, and reorder retain the same size and price.
2. Test add, merge, increment, maximum stock, decrement, remove, clear, persistence, and empty checkout.
3. Test ₹998.99, ₹999.00, and ₹999.01 after discount.
4. Attempt simultaneous purchase of the last unit and verify only one reservation succeeds.
5. Cancel a placed order and verify exact SKU stock returns once.
6. Change cart after viewing checkout and confirm the server remains authoritative.
7. Submit malformed email, phone, PIN, quantity, product ID, price manipulation, missing token, wrong role, and cross-account order ID.
8. Complete a pilot COD order through placed, confirmed, packed, shipped, delivered, support, and finance reconciliation.
9. Assign a courier, tracking number, public tracking URL and expected date; verify the customer timeline, link safety, audit entry and CSV export.

## Account and staff scenarios

Test register, login, logout, refresh, expired refresh, forgot password, invalid reset, used reset, password change, profile, preferences, add/edit/delete/default address, checkout address selection, favourites, review eligibility, support ticket, order filter, reorder, and cancellation. For staff, scan the MFA QR, enable with a valid TOTP, reject a wrong or expired code, confirm no session is issued before verification, complete login with a valid code, disable with a valid code, and confirm both changes appear in the audit log.

Submit every public request category, confirm a unique ticket reference, rate limit and honeypot protection, admin queue visibility, status and response handling, and no public exposure of other customers' requests. Confirm products with zero genuine reviews show no review count, review list, AggregateRating, or Review markup.

Verify customer cannot access staff APIs, admin cannot change superadmin-only settings or roles, superadmin cannot change their own role, and protected resources remain scoped to the authenticated user.

## Visual acceptance

Check logo fidelity, brand name, typography, icon consistency, photo relevance, crop, contrast, spacing, card height, price alignment, custom dropdowns, button baseline, focus and hover states, long names, zero and large review counts, empty results, loading skeletons, dialogs, drawers, tables, forms, print view, and 200 percent text zoom.

No source, rendered text, image OCR, metadata, email, SKU prefix, database default, or package scope may contain the retired brand name.
