# Signature pieces
- [x] Connect published featured products and add list/form Signature controls.
- [x] Verify Signature filtering (21 focused tests passed), desktop/mobile empty state, no horizontal overflow, and anonymous admin redirect; existing carousel layout unchanged.
- [ ] Verify one-click Signature persistence and populated carousel end-to-end — external Supabase owner session unavailable; current public catalogue has no Signature products.

# Hero refinement
- [x] Replace hero video, matching poster, and separate supplied SVG wordmark.
- [x] Check static composition, then add coordinated entrance and reduced-motion handling.
- [x] Verify specified widths, short/landscape mobile, CTA, and unchanged navigation.
- [x] Report asset paths, files, timing, and artwork limitations. H.264 playback remains unverified in sandbox Chromium (codec unavailable); poster fallback verified.

# Product asset inventory — first stage
- [x] Audit existing site and enumerate nine Drive folders.
- [x] Add typed, replaceable catalogue and verified source mapping without invented products.
- [x] Integrate and verify one original editorial photograph; preserve hero and navigation. Desktop, tablet and phone checks passed; CTA reaches Story; all three tests passed; build OK.
- [x] Report imported assets, processing limitations, and next-stage data requirements in asset-inventory.md.
# Homepage restoration
- [x] Restore section order, split brand statement into Story, add About and Hero Products slot.
- [x] Four categories incl. Demi-parure (empty image slot); no Earrings category.
- [ ] Demi-parure and hero-product photography — waiting on owner's verified product photos and details.
# Shop
- [x] Nine placeholder products.
- [x] Shopping bag, cart page, checkout placeholder.
- [x] Refined checkout, structured delivery/billing details and PIN lookup.
- [x] Saved addresses with owner-only access and session-preserved guest details.
- [x] Retry-safe Razorpay orders, captured-payment verification and signed webhook.
- [ ] Complete hosted test payment — Razorpay contact validation blocks automated test completion; capture/callback safety tests pass.
- [ ] Verify saved-address account flow — external Supabase session unavailable; no account sign-in page currently exists.
- [ ] Activate Razorpay webhook — owner must configure the published endpoint and same secret in Razorpay.
- [ ] Production catalogue, inventory and shipping/tax setup — awaiting verified owner data; current nine products remain supplied placeholders.

# Phase 1 — private product administration
- [x] Create admin-only products, galleries, role checks and atomic initial setup infrastructure.
- [x] Add administrator setup, login, recovery and protected dashboard.
- [x] Add product editing, inventory, image upload and reviewed PDF cropping/import.
- [x] Test real product creation/edit/delete, PDF crop/gallery persistence, inventory, sign-out and non-admin permissions; temporary accounts and data removed.
- [ ] Complete owner's first-admin setup and email recovery verification — owner must create the account using the configured email and confirm the delivered email; no owner password was requested or set.

# Phase 2 — live catalogue integration
- [x] Verify Phase 1 and connect published collections, product pages and private-storage photographs.
- [x] Resolve bag items from current products and guard unavailable quantities.
- [x] Replace static payment price lookup with trusted database snapshots and atomic inventory reservation/confirmation; preserve Razorpay credentials, endpoints and checkout UI.
- [x] Test public visibility, galleries, bag, concurrent stock reservations, duplicate stock confirmation and real Razorpay order creation; remove temporary test data.
- [ ] Verify completed Razorpay capture through the customer UI — hosted phone-validation overlay rejects automated test input; payment window and correct database amount verified, but this phase's full payment success remains unverified.
- [ ] Configure safe abandoned-order reconciliation — provider orders remain payable; production holds intentionally do not expire automatically without provider-safe cancellation/reconciliation.

# Security, accessibility and SEO audit
- [x] Verify seven-table RLS, harden grants and test anonymous private-data/action denials.
- [x] Repair keyboard focus, modal semantics, touch targets and checkout autocomplete; public automated checks pass.
- [x] Improve public metadata and Product structured data; verify paginated public sitemap and private exclusions.
- [x] Resolve vulnerable dependencies; 43 tests and nine live anonymous-boundary checks pass; preview build OK.
- [x] Review completed pre-edit deep scan and report remaining intentional photo-access/no-policy notices.
- [ ] Enable leaked-password protection — owner must enable it in external Supabase Authentication settings (Pro or above).
- [ ] Verify authenticated administrator dialogs/actions end-to-end — externally managed Supabase session is unavailable to this audit.
