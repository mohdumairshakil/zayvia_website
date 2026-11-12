import { pageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/zv/SiteHeader";
import { SiteFooter } from "@/components/zv/SiteFooter";
import { About, Campaign, Collections, Hero, HeroProducts, Materials, Philosophy, Story } from "@/components/zv/HomeSections";
import { shopProductsQuery } from "@/lib/product-queries";
import { ShopError, ShopNotFound } from "@/components/zv/ShopStates";

export const Route = createFileRoute("/")({staticData:{sitemap:true},
  loader: ({context}) => context.queryClient.ensureQueryData(shopProductsQuery()),
  errorComponent: ShopError,
  notFoundComponent: ShopNotFound,
  head: () => pageHead('ZAYVIA | Fine & 925 Silver Jewellery in India', 'Discover ZAYVIA fine jewellery in India: 925 sterling silver necklaces, bracelets, rings and demi-parure collections. The Art of Adornment.', '/'),
  component: Index,
});

function Index() {
  return (
    <>
      <SiteHeader overlay />
      <main id="main-content" tabIndex={-1}>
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
