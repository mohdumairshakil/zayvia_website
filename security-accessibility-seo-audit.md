# ZAYVIA security, accessibility and SEO audit

Audit date: 12 November 2026. Existing design, product facts, and payment flow preserved.

## Database security
- All seven public tables have RLS enabled: products, product_images, orders, order_items, saved_addresses, user_roles, admin_setup. There are no profiles or admin_users tables; secure administrator roles already use user_roles, so no duplicate tables were created.
- Tightened grants as defence in depth: public keys now receive permission-denied responses for orders, order_items, administrator setup, user roles, and saved addresses. Removed anonymous catalogue writes and unnecessary trigger-helper execution.
- Public products remain restricted to Published rows. Image records and storage signing require a matching published product. Administrator catalogue operations require authenticated administrator checks and RLS. Saved addresses remain owner-scoped.
- Orders, order_items, and admin_setup intentionally have no client policies: deny-all is correct, and trusted server operations retain access. The database linter's three informational no-policy notices are not missing access rules.
- Photo-access scanner warning remains active: its generic owner-binding check flags intentional public storefront photographs. The actual policy is limited to the private product-images bucket and image paths linked to Published products. No blanket owner restriction was added because it would prevent shoppers from seeing the catalogue; the warning was not silently dismissed.
- Supabase leaked-password protection remains disabled. The owner must enable it in Supabase Authentication settings; Supabase requires its Pro plan or above. No available tool can change this user-managed project's authentication configuration.

## Administrator and environment boundaries
- Private /admin pages remain under the existing client-side authenticated layout and administrator verification. Signed-out browser requests to dashboard, products, add product, inventory, and import redirect to the public sign-in page.
- Administrative mutations retain requireAdmin middleware. First-admin setup remains an explicit public exception with exact configured-email, confirmed identity, and durable one-time reservation checks; login/setup/recovery must be public to permit access.
- Anonymous role lookup, gallery mutation, and setup completion are rejected by the database. No role promotion through client storage was found.
- No private key literals were found in frontend source/configuration; inspected browser-transformed administrator and payment modules contain no private credential markers. Supabase publishable configuration is deliberately public. Razorpay secret, webhook secret, and Supabase privileged credentials remain server environment values inside protected server boundaries.
- Production dependencies updated with patched Zod, Seroval, JS-YAML and source-map-js versions. Follow-up dependency scan: no known vulnerabilities in 54 production dependencies.
- Deep code-security scan completed with no code findings; it scanned the saved pre-edit revision and is not a certification of every changed line.
- Signed-in administrator/non-admin interactive checks were unavailable because this project uses externally managed Supabase with no injected session. No credentials were requested and no test users were created. Source checks, live anonymous access tests, and signed-out route checks were completed.

## Accessibility
- Critical keyboard issues repaired: mobile menu, product photo enlargement, administrator delete confirmation, and PDF crop review now use the existing Radix Dialog primitives for keyboard focus containment, Escape dismissal, and trigger focus restoration.
- Added visible global focus indicators, keyboard-visible scroll reveals, a skip-to-main link, and labelled main destinations. Increased standard/icon button tap targets to 44px and administrator selectors to 44px.
- Added an accessible pause/play control for the moving homepage video while preserving reduced-motion behaviour.
- Fixed an invalid address autocomplete token. Product images have product-name alt text; collection/editorial images retain truthful registry descriptions; decorative imagery and stars remain hidden from assistive technology.
- Automated WCAG A/AA checks found no violations on the homepage, all four collections, a real published product, cart, checkout, login, initial setup, and password recovery. Nonempty checkout was separately checked and passed after the autocomplete fix.
- Browser checks confirmed keyboard-opened product zoom, contained Tab focus, Escape dismissal and focus restoration; mobile menu likewise passed at 390px width with no horizontal overflow. Desktop photo enlargement and checkout were visually checked.
- This is not a legal compliance certification; authenticated administrator modal rendering still needs an owner-session check.

## SEO
- Homepage and four collections now have distinct India-focused fine/925 silver jewellery titles and descriptions, matching canonical and Open Graph URLs on https://zayviajewels.com.
- Product metadata uses the actual visible product name/material; unverified jewellery specifications are never invented.
- Product JSON-LD uses the visible name, SKU, price, INR currency, image and availability. Server-rendered canonical and Product JSON-LD were verified on the real published bracelet.
- Added /sitemap.xml using the supplied router-derived recipe, explicit eligibility on every route, and paginated anonymous-policy Published product reads. It excludes authentication, admin, cart, checkout, recovery and API pages. No fabricated lastmod timestamps.
- Sitemap currently returns six URLs: homepage, four categories, and the one published product. Added its robots.txt reference. Multi-batch and later-batch failure tests confirm complete pagination and no successful partial output.
- Submit https://zayviajewels.com/sitemap.xml in Google Search Console after publishing. This audit does not establish actual Google indexing, rankings or traffic.

## Verification and remaining actions
- 43 automated tests passed; nine live anonymous-boundary assertions passed; latest preview validation reported build OK.
- No payments, orders, inventory changes, test accounts, or new product rows were created during this audit.
- The real published bracelet has three units of stock and three already reserved, so its Add to Bag action is correctly unavailable. Checkout accessibility used a browser-local bag entry only; an order/payment submission was not attempted and holds were not released.
- Publish to deploy the new metadata, sitemap and accessibility changes to the live domain; database grant hardening is already applied.
- Enable Supabase leaked-password protection, then recheck the remaining authentication warning.
- Authenticated administrator end-to-end verification remains unavailable until an owner-managed sign-in can be exercised.
- Existing unrelated pending payment reconciliation, webhook activation and catalogue/shipping tasks were not changed by this audit.

Skills used: Accessibility Review and SEO Review.
