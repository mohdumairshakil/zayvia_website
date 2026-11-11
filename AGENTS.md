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
- Product source metadata and replaceable catalogue reads live in src/config/catalogue.ts; production images resolve only through src/config/assets.ts by asset ID, so verified data and media can be replaced independently.
- Cart stores only product IDs + quantities (src/lib/cart.ts pure logic, src/hooks/use-cart.ts localStorage store); prices always re-derived from the catalogue — so a future server can re-validate without trusting the client.
- Payments: Razorpay order creation + HMAC verification live in src/lib/payments.functions.ts; amounts are recomputed from the catalogue server-side and orders tables are server-only (no RLS policies) — so browsers can't tamper with prices or read customer data.
- Checkout schemas and trusted-cart validation are shared through src/lib/checkout.ts; order addresses are immutable snapshots and saved addresses use owner-scoped access — separates purchase records from editable customer data.
- Payment callbacks and signed webhooks share captured-payment validation; checkout retry references are unique and payload-bound — prevents duplicate orders and client-only payment confirmation.
- Checkout-only presentation lives in dedicated components and scoped global token styles — preserves unrelated storefront sections.
- Private product administration uses its own database catalogue and protected admin subtree; do not connect it to storefront prices or payments until the requested integration phase.
- Admin product operations use authenticated, role-checked server functions and RLS; first-admin provisioning alone uses server-only privileges after exact configured-email and confirmed-identity checks with a durable one-time lock.
- Admin photos remain in private Supabase Storage under SKU/product-ID paths and use expiring authorised URLs; PDF pages are rendered client-side and manually cropped before upload to preserve source accuracy.
