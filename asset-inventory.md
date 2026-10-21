# ZAYVIA asset inventory — 21 October 2026

## Existing site preserved
TanStack routes, Cormorant Garamond/DM Sans typography, semantic palette, original wordmark, lake video/poster, hero tagline and lowered CTA, navigation, collections, materials, story, footer and reduced-motion handling are retained. Existing CSS reveals are reused; no new dependencies.

## Verified Drive mapping
Accessed through **MOHAMMED's Google Drive**, conversation-only authorization. All nine folder metadata reads succeeded. The combined immediate-child inventory returned eight JPEG files, with no next-page token. Zero listed files means no immediate children returned by this read, not a claim that a folder can never contain files.

| Source folder | Immediate photographs listed | Destination/review |
|---|---:|---|
| Bracelets natural dia gem | 0 | Pending source files; no material claims inferred |
| Diamond and stone pendants Nt | 0 | Pending files and product identity/category confirmation |
| Earring cz | 0 | Outside existing three categories; do not silently assign |
| Gold earrings nt slv | 0 | Outside existing three categories; no metal claims inferred |
| Gold Necklace Nt | 0 | Pending files and verified data |
| Necklace cz with earrings | 0 | Pending files and set/category confirmation |
| Necklace cz without earrings | 7 | Enumerated only; visual review/download deferred |
| Silver cz bracelets | 0 | Pending files and verified data |
| Hero products | 1 | Downloaded, visually reviewed, and integrated as editorial photograph |

Exact folder IDs and unique source file IDs (necessary because filenames repeat) are in `src/config/catalogue.ts`.

## First import
`PHOTO-2026-10-20-15-57-17.jpg`: JPEG, 900 × 1600, 121,616 bytes. Original photograph depicts two heart-shaped earrings on grey display material. No product name, price, metal purity, gemstone specification or product record is inferred.

The original is retained in Drive. Production uses the immutable CDN pointer `src/assets/zv-editorial-hero-products-original.jpg.asset.json` through `src/config/assets.ts`. No image alteration, generated jewellery, background removal or campaign generation was performed. Its existing JPEG is already small; no upscaling or separate generated crop was added. Display uses object-contain, preserves the full frame, reserves a stable portrait surface, lazy-loads and provides an error fallback.

## Small implementation stage
- `src/config/catalogue.ts`: typed future-ready product records, empty replaceable catalogue reads, verified source metadata.
- `src/config/assets.ts`: separate cutout/editorial/campaign slots, alongside existing hero and logo collections.
- `src/components/zv/EditorialImage.tsx`: reusable uncropped photography/cutout display with loading and error states.
- `src/components/zv/HomeSections.tsx`: existing campaign replaced with the original photograph and existing copy; no duplicate section.
- `src/routes/index.tsx`: campaign now follows Our Philosophy, before Collections.
- `src/test/catalogue.test.ts`: verifies inventory and absence of fabricated product records.
- `AGENTS.md` and `roadmap.md`: architecture and stage tracking.

## Not completed in this stage
Seven necklace-folder photographs still need visual review; eight source images do not establish eight products. Names, SKUs, prices, material data, product grouping and alternate-view associations need confirmation. Earrings are not forced into necklaces/bracelets/rings. Product cards, detail pages and horizontal product browsing are deferred until verified records exist. No database, auth, cart, checkout or payments were connected.

Background removal needs preprocessed transparent PNG/WebP files or a separately approved processing service. Campaign compositing needs approved actual photographs and a tool that preserves the real item; none ran in this stage.

## Preview check
Scroll past Our Philosophy: the original earrings photograph and existing brand statement now appear before Collections. Verify that the full photograph remains visible, its CTA opens Our Story, and the hero and navigation remain unchanged.