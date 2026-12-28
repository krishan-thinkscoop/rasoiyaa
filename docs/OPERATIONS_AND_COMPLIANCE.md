# Ghar ke Swaad operations and compliance runbook

Version: 1.0  
Effective date: 14 December 2026  
Owner: Superadmin

This runbook covers launch requirements that are safer and more appropriate as controlled staff workflows than as customer-facing software. Every completed action must be linked to the order number, SKU, batch, support ticket, or dated register entry.

## Daily opening control

1. Superadmin confirms the storefront, Cash on Delivery, and delivery service switches.
2. Operations checks available stock by SKU against the physical count and separates reserved, quarantined, expired, damaged, and saleable units.
3. Quality checks product expiry, promised remaining shelf life, packaging condition, allergen segregation, and storage temperature where applicable.
4. Operations records courier availability, pickup cutoff, holidays, remote-area exceptions, and temporary notices.
5. Any unsafe SKU, suspect batch, missed pickup, or unavailable service is paused before orders are accepted.

## Supplier, raw material, recipe, and batch register

For every receipt record supplier, invoice, material, quantity, unit, supplier lot, received date, expiry date, storage condition, and acceptance or rejection reason. For every production batch record product and SKU, recipe version, ingredient lots, planned output, actual output, wastage, production date, packing date, expiry or best-before date, allergen and hygiene checks, quality approver, packaging material lot, and release status.

Only released batches may become saleable. Use earliest-expiry-first allocation when shelf life remains sufficient for preparation, expected transit, delay allowance, and promised usable life. Returned food never re-enters saleable stock.

## Order acceptance and stock

The application validates current SKU price and stock and reserves exact SKU quantity when an order is accepted. Cancellation restores that SKU quantity. Operations reviews new COD orders for complete address, serviceable PIN code, reachable phone number, suspicious repetition, stock, preparation capacity, and safe transit.

If an accepted item is unavailable, do not silently substitute it. Contact the customer, record consent for an agreed alternative, or cancel the affected item or order. Record the initiating party and reason.

## Picking, packing, and dispatch

1. Print or open the order picking list.
2. Verify SKU, variant, quantity, batch, expiry eligibility, and package integrity.
3. Use food-safe packing, tamper evidence, and leakage protection appropriate to the product.
4. Record packed weight, dimensions, packaging method, checker, and any high-risk packing evidence.
5. Include the correct invoice or receipt and product care information.
6. Record parcel contents when an order has more than one parcel.
7. Create the carrier label, verify recipient details, and record carrier, tracking number, safe public tracking URL and expected delivery in Order operations. Record pickup date and manifest in the controlled dispatch register.
8. Confirm physical handover count. A created label is not a courier collection.

Internal carrier cost or packing corrections never change the delivery fee already accepted by the customer.

## Delivery exceptions

Map carrier events to confirmed, packed, shipped, out for delivery, delivered, failed attempt, return to origin, lost, damaged, and cancelled. For missed pickup, use the approved backup carrier only after checking safe transit. For failed delivery, record the carrier reason, contact attempt, reattempt decision, and customer update. For marked-delivered disputes, obtain carrier proof and open a support ticket. Treat return to origin and customer refund as separate decisions.

## Complaints, replacements, and COD refunds

Customer complaints remain tied to the order and visible in the account. Record issue category, affected item, description, evidence or accessible alternative, acknowledgement time, owner, investigation, decision, and customer-visible response. Escalate food safety, allergen, tampering, spoilage, and repeated leakage immediately.

For an approved COD refund, collect the minimum payout details through an approved secure channel, verify the recipient, record amount, original order, reason, approval, payout reference, initiated date, expected date, completion status, and any failure. Never request an OTP, password, PIN, or card credential. Prevent duplicate payout by checking the original order and ticket before initiation.

## Recall and quarantine

When a batch is suspect, quarantine remaining units and pause every linked SKU. Use the batch register and order export to identify affected orders and customers. Record risk assessment, regulator or expert advice where required, notification, collection or disposal, replacements or refunds, and corrective action. Superadmin alone closes a recall after reconciliation.

## Finance and reconciliation

Daily: reconcile accepted COD orders, cancellations, customer delivery collections, discounts, order status, and the admin COD state.  
Weekly: reconcile delivered COD orders against courier remittance, pending refunds, carrier claims, stock adjustments, damage, spoilage, and wastage.  
Monthly: download the admin order CSV, then reconcile sales by SKU and category, discounts, shipping collections, outstanding COD, refund ageing, complaint rate, delivery performance, inventory ageing, and expiry risk for accounting review.

Every exceptional adjustment requires a reason, actor, timestamp, linked record, and approval. Price, policy, and tax changes use an effective date and retain the previous version.

## Security and privacy

Use individual staff accounts and the least privileged role. Revoke leavers immediately. Do not share passwords or export customer data without an operational need. Keep secrets in the deployment vault, not source code. Do not log passwords, tokens, full banking credentials, or unnecessary personal data. Review privileged access, vault credentials, dependency alerts, and incident logs monthly.

For a suspected breach: contain access, preserve evidence, rotate affected credentials, assess people and data involved, notify the owner, obtain legal advice on required notices, communicate accurately, and document remediation.

## Backup, recovery, release, and outage

Use automated encrypted MongoDB backups with a documented retention schedule. Test a restore to an isolated environment at least quarterly. Target recovery point: 24 hours or better. Target recovery time: 8 hours or better. Record each restore test result.

Deploy versioned releases through development, test, staging, then production. Run build, automated tests, responsive route checks, role checks, checkout boundary checks, branding OCR, and a pilot order before promotion. Keep the prior release and database migration rollback plan. During an outage, pause ordering if price, stock, delivery, or order acceptance cannot remain authoritative; record manual recovery actions and reconcile them after service returns.

## Renewal register

Maintain licence or certificate name, identifier, issuing authority, owner, issue date, expiry date, renewal lead time, status, evidence link, and last review. Review FSSAI, business, tax, insurance, domain, TLS, vendor agreements, and any local permissions monthly. Product and pack declarations must match the current approved label.
