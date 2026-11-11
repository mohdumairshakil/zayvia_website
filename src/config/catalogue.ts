/** Verified source metadata only. Drive originals are never production image URLs. */
export type SourceFile = { id: string; name: string; bytes: number; mimeType: "image/jpeg" };
export type SourceFolder = { id: string; name: string; files: readonly SourceFile[]; reviewed: boolean };
export const sourceFolders: readonly SourceFolder[] = [
  { id: "1Zmwvtqks9bCbBnoCD15t1YzSfP3r1NVZ", name: "Bracelets natural dia gem", files: [], reviewed: false },
  { id: "1Ns32FtmDMiNPkixN_hlL-SdtLfW0KACk", name: "Diamond and stone pendants Nt", files: [], reviewed: false },
  { id: "1PmKEy4LrUA0ctpZ9QAKyZed0_KZZKkuC", name: "Earring cz", files: [], reviewed: false },
  { id: "1UctN29nwkfLSm7sBOTzASDhMWHQlQeir", name: "Gold earrings nt slv", files: [], reviewed: false },
  { id: "1X9lYFvUR_hUVRT-e6GfOMP9HBQqZnfVM", name: "Gold Necklace Nt", files: [], reviewed: false },
  { id: "10-y068vFKyXkDrRO-OoeFttBx2_odJSQ", name: "Necklace cz with earrings", files: [], reviewed: false },
  { id: "1P7y3WCkNXo4MvutFeumKkglXnugP0vTW", name: "Necklace cz without earrings", reviewed: false, files: [
    { id: "1GMMovv2rSwnAeR1TJgKVjzys05q8w-2h", name: "PHOTO-2026-10-20-19-57-30.jpg", bytes: 67450, mimeType: "image/jpeg" },
    { id: "1VSQxmSDp8S3qe2lr8xl1fxzBgNKGLKz0", name: "PHOTO-2026-10-20-19-57-28.jpg", bytes: 79492, mimeType: "image/jpeg" },
    { id: "1Kp1_3_3HTKfJYzvQrWfhPGrHs1FZlcMv", name: "PHOTO-2026-10-20-19-57-30.jpg", bytes: 75849, mimeType: "image/jpeg" },
    { id: "1C0dkp9cg0tgQg1ipj0PkG6cc-SO1MOIT", name: "PHOTO-2026-10-20-19-57-30.jpg", bytes: 60234, mimeType: "image/jpeg" },
    { id: "1pIJEWYy1xIq2XgM7I51bIp05xMZsKx0t", name: "PHOTO-2026-10-20-19-57-29.jpg", bytes: 146105, mimeType: "image/jpeg" },
    { id: "1URv4XqsL5kaZHFBD9kQhdKdqxZ-ZUTRk", name: "PHOTO-2026-10-20-19-57-28.jpg", bytes: 187095, mimeType: "image/jpeg" },
    { id: "1I6dP1Cr4qkOFyKS0IQYFdf5xjBnGmGcZ", name: "PHOTO-2026-10-20-19-57-29.jpg", bytes: 44417, mimeType: "image/jpeg" },
  ] },
  { id: "1jGhv4U_ARGoIeBd7EG6LKovW2lijOW8_", name: "Silver cz bracelets", files: [], reviewed: false },
  { id: "1gHWq8nhVRbfvFKhus8XYObJUiaJw3TpY", name: "Hero products", reviewed: true, files: [
    { id: "1pCzu5tZ6ZLKpCP2LHf5H6HRBIF091k5b", name: "PHOTO-2026-10-20-15-57-17.jpg", bytes: 121616, mimeType: "image/jpeg" },
  ] },
];

export type ProductCategory = "necklaces" | "bracelets" | "rings" | "demi-parure";
export type ProductRecord = {
  id: string;
  sku?: string;
  name: string;
  category: ProductCategory;
  /** Display label exactly as supplied by the owner. */
  material?: string;
  /** Integer rupees. */
  price?: number;
  currency?: "INR";
  description?: string;
  inventory?: number;
  variants?: readonly { id: string; sku?: string; name: string; price?: number; inventory?: number }[];
  cutoutAssetId?: string;
  editorialAssetIds: readonly string[];
  campaignAssetId?: string;
  isFeatured: boolean;
  isActive: boolean;
};

/** Owner-supplied placeholder lineup (22 Oct 2026). No images, stock or descriptions yet. */
const placeholder = (category: ProductCategory, code: string, letter: "A" | "B" | "C", price: number): ProductRecord => ({
  id: `${category}-prod-${letter.toLowerCase()}`,
  sku: `ZV-${code}-${letter}`,
  name: `Prod_${letter}`,
  category,
  material: "925 Silver with LB_Dia",
  price,
  currency: "INR",
  editorialAssetIds: [],
  isFeatured: false,
  isActive: true,
});
const lineup = (category: ProductCategory, code: string, price: number) =>
  (["A", "B", "C"] as const).map((l) => placeholder(category, code, l, price));

const products: readonly ProductRecord[] = [
  ...lineup("necklaces", "NK", 5000),
  ...lineup("bracelets", "BR", 4000),
  ...lineup("rings", "RG", 3000),
];

export const formatINR = (n: number) => `₹${n.toLocaleString("en-IN", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
export const catalogue = {
  list: (category?: ProductCategory) => products.filter((p) => p.isActive && (!category || p.category === category)),
  find: (id: string) => products.find((p) => p.isActive && p.id === id),
};