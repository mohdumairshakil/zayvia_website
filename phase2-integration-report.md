# ZAYVIA Phase 2 integration report

## Status
Catalogue, product pages, bag and trusted stock/pricing integration are implemented. **Phase 2 is not fully accepted yet:** Razorpay's hosted contact overlay rejected automated phone entry, so a completed customer payment/capture through this version remains unverified. No real money was charged.

## What changed
- All four collection URLs now read Published Supabase products: Bracelets, Rings, Necklaces and Demi-parure. Draft and Archived rows are filtered by database policies and server queries, not merely hidden in the browser.
- Added `/products/$id`; no earlier product-detail URL existed. Shows real names/descriptions/prices/specifications, ordered gallery, primary photograph, gallery selection/enlargement, stock and same-category related pieces.
- Product photographs remain in the existing private bucket. Visitors receive short-lived authorised URLs only for photographs attached to Published records. Draft image signing is denied.
- Existing bag storage key retained; saved contents still contain only IDs and quantities. Old hardcoded placeholder IDs are discarded because they do not identify Supabase records. No silent placeholder substitution remains.
- Current product prices/photographs resolve through shared Query caching. Quantity controls, availability warnings, removal and subtotal use current rows. Checkout re-fetches current products and rejects unavailable items.
- The existing nine hardcoded placeholder records were retired. No actual owner catalogue was imported or fabricated. After temporary test cleanup, the database is empty, so collections show their honest empty states until you publish real products.
- Admin product/gallery mutations invalidate public product caches; other tabs refresh on focus and every minute.

## Required Razorpay compatibility changes
Existing payment code used the old in-memory product catalogue and had no inventory reservation/deduction. Connecting UUID products required these minimal changes:
1. Read current product prices and availability on the server.
2. Atomically lock product rows, verify quantities/totals and save immutable order/item snapshots with reserved stock before provider order creation.
3. Preserve existing order reuse/fingerprints, customer address snapshots, Razorpay credentials, provider API calls, checkout window, HMAC signature verification, capture/amount/currency validation and webhook URL.
4. After verified capture, use one database transaction to mark paid and deduct stock exactly once. Repeat callbacks return the same result without a second deduction.

Rupee price columns on orders/items now support two decimal places, matching product prices; provider amounts are rounded to integer paise. Already-paid legacy orders continue returning their existing verified result.

## Checks completed
- 39 tests passed and application checks passed.
- Created seven clearly labelled temporary verification records **through the real administrator UI**, never actual jewellery: one published item per category, one Draft, one Archived and one zero-stock published item; uploaded two ordinary test photographs each.
- Every published category appeared; Draft/Archived product pages were unavailable; their private photographs could not be signed publicly.
- Gallery selection/order and loaded photographs verified in desktop 1280 and mobile 390. No horizontal page overflow.
- Zero stock Add to Bag disabled; available item added; quantity two subtotal was ₹2,500.50 from ₹1,250.25 per unit.
- Real checkout delivery fields, manual city/state and PIN lookup remained available. Real Razorpay **test-mode** order/window opened with ₹2,500.50 and the correct database snapshots.
- Hosted phone-validation overlay blocked the next step despite entered test phone. No payment success claim is made.
- Two concurrent reservations for three units against five stock: exactly one succeeded; the other was rejected. Tampered total, Draft and Archived order requests rejected.
- Isolated database stock-confirmation test invoked the trusted transaction twice: stock decreased from five to two **once**. This verifies atomic inventory behaviour, not a real payment. The temporary test order was removed.
- Existing HMAC/captured-payment unit tests passed; authorised/failed and mismatched payments cannot be marked paid.
- Temporary test products, photographs, accounts and order records were removed; the owner's first-admin lock remains untouched.

## Remaining actions and limitations
1. Publish the updated app so the new catalogue and payment compatibility code reaches your custom domain.
2. Complete your first administrator registration at `/admin/setup` using the configured email, then publish real products with photographs and stock.
3. Complete a Razorpay test transaction manually through the hosted contact screen to verify the full payment-success/capture flow for this version; automated completion is blocked there.
4. Activate the existing signed webhook in Razorpay if not already configured. Its URL and credentials were not changed.
5. **Unpaid reservations deliberately stay held** unless a provider-order creation request definitively fails. Closing the browser cannot safely release them because the existing Razorpay order may still be payable. Production needs a provider-safe abandoned-order reconciliation/cancellation policy before launch; automatic timeout release is not implemented, to avoid overselling or accepting payment for released stock.
6. Public image URLs expire after fifteen minutes; catalogue polling renews active-page URLs. Cached/copied URLs can remain usable until expiry after unpublishing, while product visibility and order eligibility stop immediately.
7. Existing product admin and public queries are paged internally; collection cards render the returned catalogue rather than substituting records. Very large catalogues may need user-facing pagination later.

## Areas modified
Published-product model/server queries and Query options; shared bag logic; collections and new detail page; bag/checkout data resolution; checkout summary photographs; Razorpay compatibility server code and captured-confirmation transaction; additive Supabase policies/reservation functions; public cache invalidation after admin edits; tests, roadmap and architecture notes. Homepage composition, logo, hero, typography, colour tokens, existing navigation and webhook URL were preserved.