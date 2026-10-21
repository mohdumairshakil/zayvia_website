/**
 * ZAYVIA central asset registry.
 *
 * Every image and video the site displays is referenced from here.
 * To swap a picture (e.g. real product photography), change the import/path
 * here only — components never reference files directly.
 *
 * Current visuals are NON-JEWELLERY atmospheric placeholders.
 */
import editorialArch from "@/assets/editorial-arch.jpg";
import catNecklaces from "@/assets/cat-necklaces.jpg";
import catBracelets from "@/assets/cat-bracelets.jpg";
import catRings from "@/assets/cat-rings.jpg";
import matSilver from "@/assets/mat-silver.jpg";
import matGold from "@/assets/mat-gold.jpg";
import matRose from "@/assets/mat-rose.jpg";
import campaignSilk from "@/assets/campaign-silk.jpg";
import campaignBotanical from "@/assets/campaign-botanical.jpg";
import storyColonnade from "@/assets/story-colonnade.jpg";
import heroVideo from "@/assets/zayvia-clean-lake.mp4.asset.json";
import heroPoster from "@/assets/zayvia-clean-lake-poster.jpg.asset.json";
import heroWordmark from "@/assets/zayvia-hero-wordmark-ivory.svg.asset.json";
import type { CategorySlug } from "@/config/content";
import originalEditorial from "@/assets/zv-editorial-hero-products-original.jpg.asset.json";

export type ImageAsset = {
  src: string | null;
  alt: string;
  width?: number;
  height?: number;
};

export type VideoAsset = {
  src: string | null;
  poster: ImageAsset;
};

const portrait = (src: string, alt: string): ImageAsset => ({ src, alt, width: 1024, height: 1280 });
const wide = (src: string, alt: string): ImageAsset => ({ src, alt, width: 1600, height: 1008 });

export const assets = {
  brand: {
    wordmarkForest: { src: "/media/brand/wordmark-forest.png", alt: "ZAYVIA", width: 1562, height: 214 },
    wordmarkIvory: { src: "/media/brand/wordmark-ivory.png", alt: "ZAYVIA", width: 1562, height: 214 },
    lockupForest: { src: "/media/brand/lockup-forest.png", alt: "ZAYVIA — The Art of Adornment", width: 1562, height: 554 },
    lockupIvory: { src: "/media/brand/lockup-ivory.png", alt: "ZAYVIA — The Art of Adornment", width: 1562, height: 554 },
  },
  hero: {
    wordmark: { src: heroWordmark.url, alt: "ZAYVIA", width: 1409, height: 199 },
    video: {
      src: heroVideo.url,
      poster: { src: heroPoster.url, alt: "Stone columns and trees framing a blue lake and distant mountains", width: 1280, height: 720 },
    } as VideoAsset,
  },
  editorial: portrait(editorialArch, "Classical stone arch and columns opening onto a calm lake"),
  categories: {
    necklaces: portrait(catNecklaces, "Champagne silk in warm natural light"),
    bracelets: portrait(catBracelets, "Deep forest-green velvet folds"),
    rings: portrait(catRings, "Sunlit carved limestone column"),
    /** Empty slot: awaiting owner's coordinated-set photography. */
    "demi-parure": { src: null, alt: "Demi-parure collection image coming soon", width: 1024, height: 1280 },
  } as Record<CategorySlug, ImageAsset>,
  materials: {
    silver: portrait(matSilver, "Cool silver-grey mineral stone texture"),
    gold: portrait(matGold, "Golden sandstone in warm light"),
    rose: portrait(matRose, "Blush-pink marble with copper veining"),
  },
  campaign: {
    main: wide(campaignSilk, "Forest-green silk flowing across a coastal limestone terrace"),
    detail: portrait(campaignBotanical, "Olive leaves casting shadows on cream stone"),
  },
  productMedia: {
    cutouts: {} as Record<string, ImageAsset>,
    editorial: {
      "drive-hero-original": {
        src: originalEditorial.url,
        alt: "Two heart-shaped earrings photographed on their original grey display surface",
        width: 900, height: 1600,
      },
    },
    campaigns: {} as Record<string, ImageAsset>,
  },
  story: wide(storyColonnade, "Sunlit stone colonnade above the sea"),
  /** Real product photography — supplied by the owner later. */
  products: {
    necklaces: [] as ImageAsset[],
    bracelets: [] as ImageAsset[],
    rings: [] as ImageAsset[],
    "demi-parure": [] as ImageAsset[],
  },
} as const;

export type Assets = typeof assets;
