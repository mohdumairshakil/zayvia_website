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
    wordmarkForest: { src: "/media/brand/wordmark-forest.png", alt: "ZAYVIA", width: 1467, height: 195 },
    wordmarkIvory: { src: "/media/brand/wordmark-ivory.png", alt: "ZAYVIA", width: 1467, height: 195 },
    lockupForest: { src: "/media/brand/lockup-forest.png", alt: "ZAYVIA — The Art of Adornment", width: 1476, height: 447 },
    lockupIvory: { src: "/media/brand/lockup-ivory.png", alt: "ZAYVIA — The Art of Adornment", width: 1476, height: 447 },
  },
  hero: {
    video: {
      src: "/media/hero/lake.mp4",
      poster: { src: "/media/hero/lake-poster.jpg", alt: "Stone colonnade framing a calm lake", width: 1280, height: 720 },
    } as VideoAsset,
  },
  editorial: portrait(editorialArch, "Classical stone arch and columns opening onto a calm lake"),
  categories: {
    necklaces: portrait(catNecklaces, "Champagne silk in warm natural light"),
    bracelets: portrait(catBracelets, "Deep forest-green velvet folds"),
    rings: portrait(catRings, "Sunlit carved limestone column"),
  },
  materials: {
    silver: portrait(matSilver, "Cool silver-grey mineral stone texture"),
    gold: portrait(matGold, "Golden sandstone in warm light"),
    rose: portrait(matRose, "Blush-pink marble with copper veining"),
  },
  campaign: {
    main: wide(campaignSilk, "Forest-green silk flowing across a coastal limestone terrace"),
    detail: portrait(campaignBotanical, "Olive leaves casting shadows on cream stone"),
  },
  story: wide(storyColonnade, "Sunlit stone colonnade above the sea"),
  /** Real product photography — supplied by the owner later. */
  products: {
    necklaces: [] as ImageAsset[],
    bracelets: [] as ImageAsset[],
    rings: [] as ImageAsset[],
  },
} as const;

export type Assets = typeof assets;
