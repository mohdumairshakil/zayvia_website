import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/zv/SiteHeader";
import { SiteFooter } from "@/components/zv/SiteFooter";
import { About, Campaign, Collections, Hero, HeroProducts, Materials, Philosophy, Story } from "@/components/zv/HomeSections";
import { shopProductsQuery } from "@/lib/product-queries";
import { ShopError, ShopNotFound } from "@/components/zv/ShopStates";

export const Route = createFileRoute("/")({
  loader: ({context}) => context.queryClient.ensureQueryData(shopProductsQuery()),
  errorComponent: ShopError,
  notFoundComponent: ShopNotFound,
  head: () => ({
    meta: [
      { title: "ZAYVIA | Jewellery for Your Story" },
      { name: "description", content: "ZAYVIA — contemporary jewellery in sterling silver, gold and rose gold, made for your story." },
      { property: "og:title", content: "ZAYVIA | Jewellery for Your Story" },
      { property: "og:description", content: "Contemporary jewellery in sterling silver, gold and rose gold, made for your story." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      <SiteHeader overlay />
      <main>
        <Hero />
        <Philosophy />
        <Campaign />
        <Collections />
        <HeroProducts />
        <Materials />
        <Story />
        <About />
      </main>
      <SiteFooter />
    </>
  );
}
