/** Editable homepage copy and navigation. */
export const nav = [
  { label: "Home", hash: "top" },
  { label: "Collections", hash: "collections" },
  { label: "Our Story", hash: "story" },
  { label: "Contact", hash: "contact" },
] as const;

export const categories = [
  { slug: "necklaces", label: "Necklaces" },
  { slug: "bracelets", label: "Bracelets" },
  { slug: "rings", label: "Rings" },
] as const;

export type CategorySlug = (typeof categories)[number]["slug"];

export const content = {
  hero: { tagline: "JEWELLERY FOR YOUR STORY", cta: "Explore collections" },
  philosophy: {
    label: "Our philosophy",
    title: "Moments That Matter",
    quote:
      "At ZAYVIA, we believe adornment is more than an accessory. It is a reflection of your journey, your moments and your unique story.",
    cta: "Our story",
  },
  collections: { label: "The collections", title: "Discover by category" },
  materials: {
    label: "Crafted with care",
    quote: "Every detail begins with a material, a texture and a story.",
    cta: "Our materials",
    items: [
      { key: "silver", label: "925 Sterling Silver" },
      { key: "gold", label: "Gold-Plated Jewellery" },
      { key: "rose", label: "Rose Gold Jewellery" },
    ],
  },
  campaign: {
    label: "The art of adornment",
    quote: "Beauty lives in the details, the moments and the stories we carry.",
    cta: "Discover our world",
  },
  story: {
    label: "Beauty rooted in meaning",
    quote:
      "Every story is different. Every detail carries meaning. ZAYVIA celebrates the beauty of individuality through the art of adornment.",
    cta: "Our story",
  },
  footer: {
    newsletterTitle: "Letters from ZAYVIA",
    newsletterBody: "New collections and quiet stories, a few times a year.",
    socials: [
      { label: "Instagram", href: "#" },
      { label: "Pinterest", href: "#" },
      { label: "Facebook", href: "#" },
    ],
  },
} as const;
