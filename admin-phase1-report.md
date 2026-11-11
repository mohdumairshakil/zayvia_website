# ZAYVIA Phase 1 — private product administration

## Implemented
- `/admin`: private overview, product counts, recent additions and inventory warnings (low stock means 1–5 tracked units).
- `/admin/products`: search, category/status filters, editing, confirmed deletion, duplicate-as-draft with a new editable SKU, publication controls.
- `/admin/products/new` and `/admin/products/$id`: structured INR prices, the four requested categories, specifications, care, inventory, featured/status settings and multiple photographs.
- `/admin/import`: multiple photograph/PDF sources, preview of each PDF page, drag selection or exact percentage crop, high-resolution lossless PNG extraction and manual approval. Assign reviewed photographs to an existing product or a new product form. CSV/XLSX parsing is not part of this phase; the structured product model supports adding it later.
- `/admin/inventory`: editable stock quantities and derived in/out-of-stock state.
- `/admin/login`, `/admin/setup`, `/reset-password`: persistent Supabase sessions, email/password login, forgot password, recovery, logout and initial administrator registration.

## Infrastructure and safety
Reused the existing connected Supabase project, generated clients, bearer middleware, timestamps and design components. Existing database tables were `orders`, `order_items` and `saved_addresses`; there were no products, roles, auth users or storage buckets during inspection.

Added `products`, `product_images`, `user_roles`, `admin_setup`, and the private `product-images` bucket. Products use UUIDs, unique SKUs, INR currency and indexes. Storage paths include SKU and product UUID. Only administrators can read/write product records and private photographs. Signed URLs display private images. Public storefront integration is intentionally absent.

Initial setup checks the exact `INITIAL_ADMIN_EMAIL` on the server. A database lock serialises registration attempts, reserves the account ID and permanently completes when the matching confirmed account signs in. Roles are never accepted from browser metadata. Setup does not grant a role merely because an account signed up first. Abandoned unreserved locks expire after ten minutes; reserved accounts remain closed to new public setup attempts.

The global root receives one filtered session-transition listener; shared styles have admin-only additions. Homepage sections, collection content, cart, checkout, catalogue prices and Razorpay files remain unchanged.

## Verified
- Application checks passed; 35 focused tests passed.
- Real signed-in temporary administrator flow: create draft at ₹1,250 with stock 3; upload PNG; preview PDF; crop page; choose primary; save; reload two-image gallery; edit name; change stock to zero; delete draft; log out; protected URL redirects.
- PDF source test: a clearly labelled temporary 600×800 image/PDF, not invented jewellery. Cropping retained portrait orientation and rendered at scale 3 without JPEG recompression.
- Non-admin: dashboard denied; product read returns no rows; product write rejected with 403; storage upload rejected; unauthorised initial email rejected.
- Desktop 1280 and mobile 390: setup/form/gallery/inventory render; no horizontal page overflow. Tables scroll within their own area.
- Temporary accounts, products, gallery records and stored photographs removed. The owner's setup remains unreserved and incomplete.
- Hosted auth settings successfully read: email sign-in and signup enabled; email confirmation enabled.

## Your action
1. Publish the updated app before using the custom domain's new pages.
2. In Supabase Authentication → URL Configuration, allow your published/preview origins and their `/reset-password` URLs. Use `https://zayviajewels.com` as the production Site URL. The app sends same-origin email-confirmation redirects and `/reset-password` recovery redirects.
3. Open `/admin/setup`, enter the **exact email configured in INITIAL_ADMIN_EMAIL**, and choose a password of at least 12 characters. Confirm the email, then open `/admin/login` and sign in to complete provisioning.
4. Owner account creation, actual confirmation-email delivery and password recovery remain unverified until you complete those actions. I did not choose or set your password.

Existing Supabase warnings remain outside this phase: server-only order tables without public policies (intentional), an older elevated database event function, and disabled leaked-password protection. The setup-lock table also intentionally has no browser policies. Consider enabling leaked-password protection in Supabase Auth settings when available.

## Secure provisioning fallback
Only use this if setup is interrupted or account creation cannot complete:
1. In Supabase Authentication → Users, locate the configured email. If absent, create that specific user there and deliver a secure password/invitation; never add anonymous privileges.
2. Verify the account's email ownership and copy its UUID. In SQL Editor run the following with that **verified** UUID and the configured email. This locks setup, refuses replacement of an existing administrator and reserves only the confirmed matching account:

```sql
DO $$
DECLARE
  target uuid := 'REPLACE_WITH_VERIFIED_ACCOUNT_UUID';
  approved_email text := 'REPLACE_WITH_CONFIGURED_INITIAL_ADMIN_EMAIL';
BEGIN
  PERFORM 1 FROM public.admin_setup WHERE id = 1 FOR UPDATE;
  IF EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin')
     OR EXISTS (SELECT 1 FROM public.admin_setup WHERE id = 1 AND completed)
  THEN RAISE EXCEPTION 'Administrator already provisioned'; END IF;
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = target
                 AND email = approved_email AND email_confirmed_at IS NOT NULL)
  THEN RAISE EXCEPTION 'Verified authorised account required'; END IF;
  UPDATE public.admin_setup SET reserved_user = target, lock_token = NULL WHERE id = 1;
END $$;
```

3. Sign in at `/admin/login`; the trusted completion operation validates the configured email again and assigns the administrator role atomically. Do not clear `completed` after provisioning.

## Changed areas
New admin presentation components, admin validation rules/server functions, protected/public authentication routes and admin tests; additive admin styling and root session listener; Supabase-managed migrations; package dependency for PDF.js; architecture/roadmap notes. No actual product imports or storefront integration were performed.