<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Project rules
- All design tokens (colour, type, spacing, motion) live only in src/styles.css as --zv-* variables mapped via @theme inline — avoids duplicated tokens.
- All images/videos are referenced through src/config/assets.ts; local files go in public/media/ — keeps assets replaceable in one place.
- Motion reads --zv-duration-*/--zv-ease-* tokens so the reduced-motion block disables it globally.
- Uploaded hero media uses CDN pointer imports in the central asset registry; keep the poster visible and only mount video when motion is allowed to avoid reduced-motion downloads.
- Product source metadata remains in src/config/catalogue.ts; live storefront rows use anonymous-policy server reads of Published Supabase products and ordered private-storage image records, so hidden catalogue records never reach public clients.
- Cart stores only product UUIDs + quantities in the existing localStorage store; current rows resolve through shared Query options and trusted prices are recomputed on the server, never from copied browser values.
- Payments retain Razorpay order creation and HMAC/captured-payment checks; database transactions snapshot current prices, reserve stock with product locks and deduct once on verified capture, so concurrent checkouts and repeated callbacks cannot oversell.
- Checkout schemas and trusted-cart validation are shared through src/lib/checkout.ts; order addresses are immutable snapshots and saved addresses use owner-scoped access — separates purchase records from editable customer data.
- Payment callbacks and signed webhooks share captured-payment validation; checkout retry references are unique and payload-bound — prevents duplicate orders and client-only payment confirmation.
- Checkout-only presentation lives in dedicated components and scoped global token styles — preserves unrelated storefront sections.
- Product administration and storefront share the existing Supabase catalogue; admin mutations invalidate public Query caches, while anonymous reads remain limited to Published rows.
- Signature row updates patch only the featured flag through the existing admin role middleware; homepage selection reuses the shared published catalogue cache to avoid duplicate fetches or stale full-product overwrites.
- Admin product operations use authenticated, role-checked server functions and RLS; first-admin provisioning alone uses server-only privileges after exact configured-email and confirmed-identity checks with a durable one-time lock.
- Admin photos remain in private Supabase Storage under SKU/product-ID paths and use expiring authorised URLs; PDF pages are rendered client-side and manually cropped before upload to preserve source accuracy.
- Keep uncertain/unpaid Razorpay reservations held until safely reconciled; never release merely because the browser closes or a timeout passes, because the existing provider order may remain payable.

- Sitemap eligibility is required on every route; router-derived static entries and paginated anonymous-policy published products exclude private subtrees and never use build-time lastmod — keeps crawler discovery aligned with public access.
- Modal focus and Escape behavior use the existing Radix Dialog primitive; do not build dialog focus management by hand — preserves keyboard access.
- Product search metadata and structured data use only visible catalogue facts — avoids invented material or stock claims.
