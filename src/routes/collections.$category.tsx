import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { SiteHeader } from "@/components/zv/SiteHeader";
import { SiteFooter } from "@/components/zv/SiteFooter";
import { Img, StarDivider } from "@/components/zv/primitives";
import { assets } from "@/config/assets";
import { categories } from "@/config/content";
import { toast } from "sonner";
import { cartActions } from "@/hooks/use-cart";
import { catalogue, formatINR, type ProductCategory } from "@/config/catalogue";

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
  const navigate = useNavigate();
  const products = catalogue.list(slug as ProductCategory);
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
            {products.length === 0 && (
              <p className="measure text-muted-foreground">
                Our {label.toLowerCase()} are being photographed now. The full collection will appear here soon.
              </p>
            )}
            <Link to="/" hash="collections" className="link-zv type-button text-primary">
              <span aria-hidden>←</span> All collections
            </Link>
          </div>
        </section>
        {products.length > 0 && (
          <section aria-label={`${label} pieces`} className="container-wide pb-24">
            <ul className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
              {products.map((p) => (
                <li key={p.id} id={p.id} data-sku={p.sku} className="flex flex-col gap-3 bg-background p-8 md:p-10">
                  <p className="type-label text-muted-foreground">{label}</p>
                  <h2 className="type-h2 text-primary">{p.name}</h2>
                  <p className="text-sm text-muted-foreground">{p.material}</p>
                  {p.price != null && <p className="type-button mt-auto pt-4 text-primary">{formatINR(p.price)}</p>}
                  <button
                    type="button"
                    onClick={() => {
                      cartActions.add(p.id);
                      toast.success(`${p.name} (${label}) added to your bag`, {
                        action: { label: "View bag", onClick: () => navigate({ to: "/cart" }) },
                      });
                    }}
                    className="type-button mt-2 min-h-11 border border-primary px-5 text-primary transition-zv hover:bg-primary hover:text-primary-foreground"
                  >
                    Add to bag
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
