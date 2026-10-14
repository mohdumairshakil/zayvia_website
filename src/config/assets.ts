/**
 * ZAYVIA central asset registry.
 *
 * Every image and video the site displays is referenced from here.
 * - `null` means "not yet supplied" — components must handle it gracefully.
 * - Local files go in /public/media/<group>/ and are referenced as "/media/<group>/<file>".
 * - Never put invented external URLs or generated product photography here.
 */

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

const empty = (alt: string): ImageAsset => ({ src: null, alt });

export const assets = {
  hero: {
    images: [] as ImageAsset[],
    video: { src: null, poster: empty("ZAYVIA hero film poster") } as VideoAsset,
  },
  brandFilm: { src: null, poster: empty("ZAYVIA brand film poster") } as VideoAsset,
  campaign: [] as ImageAsset[],
  coastalArchitecture: [] as ImageAsset[],
  islamicArchitecture: [] as ImageAsset[],
  textures: [] as ImageAsset[],
  products: {
    necklaces: [] as ImageAsset[],
    bracelets: [] as ImageAsset[],
    rings: [] as ImageAsset[],
  },
  about: [] as ImageAsset[],
} as const;

export type Assets = typeof assets;
