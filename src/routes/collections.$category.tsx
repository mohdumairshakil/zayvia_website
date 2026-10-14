import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteHeader } from "@/components/zv/SiteHeader";
import { SiteFooter } from "@/components/zv/SiteFooter";
import { Img, StarDivider } from "@/components/zv/primitives";
import { assets } from "@/config/assets";
import { categories } from "@/config/content";

export const Route = createFileRoute("/collections/$category")({
  loader: ({ params }) => {
    const cat = categories.find((c) => c.slug === params.category);
    if (!cat) throw notFound();
    return { slug: cat.slug, label: cat.label };
  },
  head: ({ loaderData }) => {
    const label = loaderData?.label ?? "Collection";
    return {
      meta: [
        { title: `${label} | ZAYVIA` },
        { name: "description", content: `ZAYVIA ${label.toLowerCase()} — the collection is arriving soon.` },
        { property: "og:title", content: `${label} | ZAYVIA` },
        { property: "og:description", content: `ZAYVIA ${label.toLowerCase()} — the collection is arriving soon.` },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: CategoryPage,
});

function CategoryPage() {
  const { slug, label } = Route.useLoaderData();
  return (
    <>
      <SiteHeader />
      <main className="pt-16 md:pt-20">
        <section className="container-wide grid items-center gap-12 py-16 md:grid-cols-2 md:py-24">
          <div className="ratio-portrait overflow-hidden">
            <Img asset={assets.categories[slug]} eager />
          </div>
          <div className="flex flex-col gap-6">
            <p className="type-label text-muted-foreground">The collection</p>
            <h1 className="type-h1 text-primary">{label}</h1>
            <StarDivider className="text-champagne" width="w-24" />
            <p className="measure text-muted-foreground">
              Our {label.toLowerCase()} are being photographed now. The full collection will appear here soon.
            </p>
            <Link to="/" hash="collections" className="link-zv type-button text-primary">
              <span aria-hidden>←</span> All collections
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
