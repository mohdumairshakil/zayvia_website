import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/zv/SiteHeader";
import { SiteFooter } from "@/components/zv/SiteFooter";
import { StarDivider } from "@/components/zv/primitives";
import { useCart } from "@/hooks/use-cart";
import { countItems, subtotal } from "@/lib/cart";
import { formatINR } from "@/config/catalogue";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout | ZAYVIA" },
      { name: "description", content: "Secure checkout for your ZAYVIA order." },
      { property: "og:title", content: "Checkout | ZAYVIA" },
      { property: "og:description", content: "Secure checkout for your ZAYVIA order." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CheckoutPage,
});

/** Placeholder only: no customer details collected, no order created, nothing reserved. */
function CheckoutPage() {
  const items = useCart();
  const count = countItems(items);
  return (
    <>
      <SiteHeader />
      <main className="pt-16 md:pt-20">
        <section className="container-zv flex flex-col gap-6 py-16 md:py-24">
          <p className="type-label text-muted-foreground">Checkout</p>
          <h1 className="type-h1 text-primary">Checkout</h1>
          <StarDivider className="text-champagne" width="w-24" />
          {count > 0 && (
            <p className="text-primary">
              {count} item{count === 1 ? "" : "s"} · Subtotal <span data-testid="checkout-subtotal">{formatINR(subtotal(items))}</span>
            </p>
          )}
          <p className="measure text-muted-foreground">
            Online checkout is not open yet. Nothing has been ordered, charged or reserved — your bag is saved on this device.
          </p>
          <Link to="/cart" className="link-zv type-button self-start text-primary">
            <span aria-hidden>←</span> Back to bag
          </Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
