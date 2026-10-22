import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus } from "lucide-react";
import { SiteHeader } from "@/components/zv/SiteHeader";
import { SiteFooter } from "@/components/zv/SiteFooter";
import { StarDivider } from "@/components/zv/primitives";
import { cartActions, useCart } from "@/hooks/use-cart";
import { MAX_QTY, subtotal, toLines } from "@/lib/cart";
import { formatINR } from "@/config/catalogue";
import { categories } from "@/config/content";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your Bag | ZAYVIA" },
      { name: "description", content: "Review the ZAYVIA pieces in your shopping bag." },
      { property: "og:title", content: "Your Bag | ZAYVIA" },
      { property: "og:description", content: "Review the ZAYVIA pieces in your shopping bag." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CartPage,
});

const catLabel = (slug: string) => categories.find((c) => c.slug === slug)?.label ?? slug;
const qtyBtn = "grid size-11 place-items-center transition-zv hover:bg-secondary disabled:opacity-40 disabled:hover:bg-transparent";

function CartPage() {
  const items = useCart();
  const lines = toLines(items);
  const total = subtotal(items);

  return (
    <>
      <SiteHeader />
      <main className="pt-16 md:pt-20">
        <section className="container-wide py-16 md:py-24">
          <p className="type-label text-muted-foreground">Shopping bag</p>
          <h1 className="type-h1 mt-4 text-primary">Your bag</h1>
          <StarDivider className="mt-6 text-champagne" width="w-24" />

          {lines.length === 0 ? (
            <div className="mt-12 flex flex-col gap-6">
              <p className="measure text-muted-foreground">Your bag is empty.</p>
              <Link to="/" hash="collections" className="link-zv type-button self-start text-primary">
                <span aria-hidden>←</span> Continue shopping
              </Link>
            </div>
          ) : (
            <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem]">
              <ul className="border-t border-border" aria-label="Items in your bag">
                {lines.map(({ product: p, qty, unitPrice, lineTotal }) => (
                  <li key={p.id} data-testid="cart-line" className="grid gap-4 border-b border-border py-8 sm:grid-cols-[minmax(0,1fr)_auto_8rem] sm:items-center">
                    <div className="flex flex-col gap-1">
                      <p className="type-label text-muted-foreground">{catLabel(p.category)}</p>
                      <h2 className="type-h2 text-primary">{p.name}</h2>
                      <p className="text-sm text-muted-foreground">{p.material}</p>
                      <p className="text-sm text-muted-foreground">{formatINR(unitPrice)} each</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center border border-border text-primary">
                        <button type="button" aria-label={`Decrease quantity of ${p.name}`} className={qtyBtn} disabled={qty <= 1} onClick={() => cartActions.setQty(p.id, qty - 1)}>
                          <Minus className="size-4" strokeWidth={1.25} />
                        </button>
                        <span aria-label="Quantity" className="w-8 text-center tabular-nums">{qty}</span>
                        <button type="button" aria-label={`Increase quantity of ${p.name}`} className={qtyBtn} disabled={qty >= MAX_QTY} onClick={() => cartActions.setQty(p.id, qty + 1)}>
                          <Plus className="size-4" strokeWidth={1.25} />
                        </button>
                      </div>
                      <button type="button" className="link-zv text-sm text-muted-foreground" onClick={() => cartActions.remove(p.id)}>
                        Remove
                      </button>
                    </div>
                    <p className="type-button text-primary sm:text-right" data-testid="line-total">{formatINR(lineTotal)}</p>
                  </li>
                ))}
              </ul>

              <aside className="flex h-fit flex-col gap-6 border border-border p-8">
                <div className="flex items-baseline justify-between">
                  <span className="type-label text-muted-foreground">Subtotal</span>
                  <span className="type-h2 text-primary" data-testid="subtotal">{formatINR(total)}</span>
                </div>
                <p className="text-sm text-muted-foreground">Shipping and taxes are confirmed at checkout.</p>
                <Link to="/checkout" className="type-button grid min-h-12 place-items-center bg-primary px-6 text-primary-foreground transition-zv hover:opacity-90">
                  Proceed to checkout
                </Link>
                <Link to="/" hash="collections" className="link-zv type-button self-center text-primary">
                  Continue shopping
                </Link>
              </aside>
            </div>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
