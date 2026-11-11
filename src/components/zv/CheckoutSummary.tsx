import { Link } from "@tanstack/react-router";
import { ChevronDown, LockKeyhole, ShoppingBag } from "lucide-react";
import { assets, type ImageAsset } from "@/config/assets";
import { categories } from "@/config/content";
import { formatINR } from "@/config/catalogue";
import type { CartLine } from "@/lib/cart";

export function CheckoutSummary({ lines, total, open, onToggle }: { lines: CartLine[]; total: number; open: boolean; onToggle: (open: boolean) => void }) {
  const count = lines.reduce((sum, l) => sum + l.qty, 0);
  return <aside className="checkout-summary min-w-0 lg:sticky lg:top-8 lg:self-start"><details open={open} onToggle={(e) => onToggle(e.currentTarget.open)} className="checkout-summary-details">
    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 border-b border-border pb-5"><span className="flex items-center gap-3"><ShoppingBag className="size-4" strokeWidth={1.25} /><span className="font-serif text-2xl">Your order <span className="font-sans text-xs text-muted-foreground">({count})</span></span></span><span className="flex items-center gap-3"><span className="text-sm lg:hidden">{formatINR(total)}</span><ChevronDown className="summary-chevron size-4 lg:hidden" /></span></summary>
    <div className="pt-6"><ul className="space-y-6" aria-label="Order items">{lines.map((l) => {
      const editorial: Record<string, ImageAsset> = assets.productMedia.editorial;
      const image = l.product.cutoutAssetId ? assets.productMedia.cutouts[l.product.cutoutAssetId] : l.product.editorialAssetIds[0] ? editorial[l.product.editorialAssetIds[0]] : undefined;
      const category = categories.find((c) => c.slug === l.product.category)?.label;
      return <li key={l.product.id} className={`grid min-w-0 gap-4 ${image?.src ? "grid-cols-[4.5rem_minmax(0,1fr)_auto]" : "grid-cols-[minmax(0,1fr)_auto]"}`}>
        {image?.src && <img src={image.src} alt={image.alt} width={72} height={88} className="h-22 w-18 object-contain" />}
        <div className="min-w-0"><p className="text-xs text-muted-foreground">{category}</p><p className="mt-1 font-medium text-primary">{l.product.name}</p><p className="mt-1 text-xs text-muted-foreground">{l.product.material}</p><p className="mt-2 text-xs text-muted-foreground">Qty {l.qty} · {formatINR(l.unitPrice)} each</p></div><p className="pt-5 text-sm tabular-nums">{formatINR(l.lineTotal)}</p>
      </li>;
    })}</ul><dl className="mt-7 space-y-3 border-t border-border pt-5 text-sm"><div className="flex justify-between gap-4"><dt className="text-muted-foreground">Subtotal</dt><dd>{formatINR(total)}</dd></div></dl><div className="mt-5 flex items-baseline justify-between gap-4 border-t border-border pt-5"><span className="font-medium">Total payable</span><span data-testid="checkout-subtotal" className="font-serif text-3xl tabular-nums">{formatINR(total)}</span></div><p className="mt-2 text-xs text-muted-foreground">INR · No separate shipping or tax charges configured.</p><Link to="/cart" className="mt-6 inline-flex text-sm underline underline-offset-4">Edit your bag</Link><p className="mt-6 flex items-center gap-2 border-t border-border pt-5 text-xs text-muted-foreground"><LockKeyhole className="size-3.5" />Payments secured by Razorpay</p></div>
  </details></aside>;
}