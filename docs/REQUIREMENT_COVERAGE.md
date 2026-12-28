# Ghar ke Swaad requirement coverage

Source: `GKS_Commerce_Feature_Checklist.xlsx` and `GKS_Commerce_Requirements_and_Delivery_Plan.md`, dated 14 December 2026.

The source defines 560 requirements, including launch, growth, and conditional items. It explicitly permits launch requirements to be met by application behavior, partner integration, or a documented manual workflow. Growth items are backlog unless separately enabled. Conditional items apply only when the parent feature or operating model is enabled.

## Scope decisions

- Enabled: responsive web store, password accounts, optional Google OAuth configuration, customer portal, COD checkout, Chandigarh Tricity delivery, single-brand catalogue, staff admin and superadmin.
- Disabled or out of scope at launch: online gateway payments, owned rider fleet, marketplace sellers, cold chain, map-pin delivery, subscriptions, gift cards, loyalty, referral, customer mobile apps, business billing, variable-weight sale, and third-party live courier integration.
- Manual controlled workflows: production batches, supplier lots, packing, courier booking, COD reconciliation, claims, recall, refunds, compliance renewals, backups, incident response, and accounting exports. See `docs/OPERATIONS_AND_COMPLIANCE.md`.

## Module coverage

| Module | Launch coverage | Evidence or decision |
|---|---|---|
| 1. Storefront and navigation | Implemented | Responsive customer routes, categories, bestsellers, selected delivery PIN, bag count and total, persistent bag, top-of-page reset on every route change, favicon, empty/error/maintenance states, About, Contact, FAQ, policies |
| 2. Registration and login | Implemented for password flow | Register, login, refresh rotation, logout, rate limiting, forgot/reset, single-use expiry, password controls; OTP is not enabled; Google is conditional configuration |
| 3. Profile and addresses | Implemented | Profile, preferences, multiple labelled addresses, edit/delete/default, recipient and PIN validation; public privacy access, correction and account deletion requests receive a trackable ticket reference |
| 4. Search and discovery | Implemented | Name, ingredient and spelling aliases; category, flavour, price, size and availability filters; removable applied-filter chips; newest, popularity, price and title sorting; no-results recovery |
| 5. Food details | Implemented with pack verification | Every catalogue item has a distinct food-only card photograph and an additional original kitchen gallery photograph, plus accessible full-screen zoom, ingredients, allergens, vegetarian mark, quantity, storage, shelf life, preparation, manufacturer, FSSAI declaration, shipping and return notes; the final legal label remains authoritative |
| 6. Variants and pricing | Implemented | Separate SKU per pack, live variant price, stock, quantity, weight, compare-at price and selection persistence |
| 7. Cart | Implemented | Add, merge exact SKU, quantity, change variant inside the bag, remove, visible total, guest persistence, authenticated cross-device merge and sync, server revalidation, empty checkout block |
| 8. Promotions | Implemented automatic quantity promotion | Clearly disclosed 2-item and 3-item savings; coupon, loyalty, referral, gift-card and credit programs are not enabled at launch |
| 9. Checkout and totals | Implemented | Address, persisted PIN and serviceability check, configurable delivery estimate and exclusions, review, server totals, ₹100 below ₹999, free at ₹999 and above, post-discount threshold, remaining amount and policy snapshot |
| 10. Payments | COD launch scope | COD only by explicit project direction; gateway and payment webhooks are not enabled |
| 11. Order history | Implemented | Unique number, immutable line snapshot, totals, recipient, history, status filter, details, receipt print, reorder and cancellation |
| 12. Delivery tracking | Implemented core plus manual booking | Staff can record courier, tracking ID/link, expected delivery and status events; customers see the live history and parcel link. Carrier booking remains manual until an API partner is selected |
| 13. Cancellation and refunds | Hybrid | Eligible full cancellation and support tickets implemented; item-level resolution, evidence, COD payout and refund controls follow the runbook |
| 14. Support, reviews and notifications | Implemented core | Order-linked and public formal requests, ticket references, visible staff responses, channels and hours, preferences, FAQ, and genuine verified-purchase reviews only; empty or seeded review claims are not shown, and external messaging is not enabled |
| 15. Catalogue administration | Implemented core | Create, edit, archive by availability, SKU variants, pricing, stock, primary and gallery images, collections, flavour moods, selling points, food fields, homepage, delivery and policy settings; scheduling and bulk tools are growth |
| 16. Inventory | Implemented core plus runbook | Per-SKU stock, atomic reservation, oversell prevention, cancellation release and low-stock stats; batch and receipt registers use the runbook |
| 17. Production and quality | Documented workflow | Supplier, recipe, batch, quality, release, quarantine, recall and label controls are defined in the runbook |
| 18. Processing and packing | Implemented core plus runbook | Admin order operations include status history, fulfilment notes, courier handover and delivery data; detailed picking, expiry, packing and manifest controls remain in the runbook |
| 19. Courier | Hybrid | Customer PIN checks, blocked destinations, delivery estimates and order enforcement are configurable; carrier selection, booking, live SLA lookup, exceptions, claims and reconciliation remain manual until a carrier is selected |
| 20. Owned rider fleet | Not applicable | No owned fleet or local live rider model is enabled |
| 21. Admin controls | Implemented | Separate accounts, admin and superadmin boundaries, product, order, support, users, settings, global store switch and analytics; staff TOTP MFA with encrypted secrets, QR setup, short-lived login challenges and audit records |
| 22. Finance and reporting | Implemented core plus runbook | Revenue, status, monthly, customer, inventory and support stats, COD reconciliation state and downloadable order CSV are in admin; tax and accounting reconciliation follows the runbook |
| 23. Legal and compliance | Implemented plus runbook | Terms, privacy, shipping, cancellation/refund, business and food declarations, consent, a public grievance and privacy request route with ticket evidence, and renewal/version workflow |
| 24. Security | Implemented core | Helmet, CORS, payload limits, JWT access/refresh rotation, HTTP-only cookie, password hashing, RBAC, Zod validation, rate limits, server-authoritative prices and stock, vault deployment model |
| 25. Engineering and reliability | Implemented plus runbook | Authoritative backend, concurrency-safe SKU reservation, environment config, builds/tests and release, backup, recovery, outage procedures |
| 26. Accessibility and acceptance | QA controlled | Semantic forms, labels, alerts, focus styling, touch targets, responsive checks, calculations, boundary tests, role checks and live route sweep |
| 27. Growth and gifting | Backlog | Growth scope is intentionally not launch-blocking; bulk enquiry can use Contact |
| 28. Governance and launch | Controlled | This coverage matrix, QA matrix, operations runbook, seed process, environment template and release gates define ownership and acceptance |

## Definition of done

A launch capability is complete only when its application test or documented workflow exists, the responsible role is clear, customer-facing wording is accurate, and the relevant QA gate passes. A disabled conditional feature is not represented as available. A growth item remains visible in the source checklist but is not a launch blocker.
