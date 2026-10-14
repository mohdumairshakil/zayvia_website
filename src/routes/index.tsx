import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ZAYVIA | The Art of Adornment" },
      {
        name: "description",
        content: "ZAYVIA — contemporary fine jewellery crafted for individual style.",
      },
      { property: "og:title", content: "ZAYVIA | The Art of Adornment" },
      {
        property: "og:description",
        content: "ZAYVIA — contemporary fine jewellery crafted for individual style.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

// Temporary holding page (Stage 1). The real homepage is built in a later stage.
function Index() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-[var(--zv-gutter)] text-center">
      <p className="type-label text-muted-foreground">The Art of Adornment</p>
      <h1 className="type-display text-primary">ZAYVIA</h1>
      <span className="rule-champagne" aria-hidden />
    </main>
  );
}
