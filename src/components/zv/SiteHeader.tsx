import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, Search, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { assets } from "@/config/assets";
import { nav } from "@/config/content";
import { useCart } from "@/hooks/use-cart";
import { countItems } from "@/lib/cart";

/** `overlay` = transparent over the hero until the page is scrolled. */
export function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  const [scrolled, setScrolled] = useState(!overlay);
  const [open, setOpen] = useState(false);
  const count = countItems(useCart());

  useEffect(() => {
    if (!overlay) return;
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [overlay]);

  const solid = scrolled || open;
  const placeholder = (what: string) => toast(`${what} opens once the collection is online.`);
  const iconBtn = "grid size-11 place-items-center rounded-sm transition-zv hover:opacity-70 focus-visible:outline focus-visible:outline-1 focus-visible:outline-current";

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,color,border-color] transition-zv border-b",
        solid ? "header-solid border-border text-primary" : "border-transparent text-on-dark",
      )}
    >
      <div className="container-wide grid h-16 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 md:h-20">
        <Link to="/" hash="top" aria-label="ZAYVIA home" className="block w-28 md:w-36">
          <img
            src={(solid ? assets.brand.wordmarkForest : assets.brand.wordmarkIvory).src}
            alt="ZAYVIA"
            width={1562}
            height={214}
            className="h-auto w-full"
          />
        </Link>

        <nav aria-label="Main" className="hidden justify-center gap-10 lg:flex">
          {nav.map((n) => (
            <Link key={n.hash} to="/" hash={n.hash} className="link-zv type-nav">
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center justify-end gap-1 lg:col-start-3">
          <Button variant="ghost" size="icon" type="button" aria-label="Search" className={iconBtn} onClick={() => placeholder("Search")}>
            <Search className="size-[18px]" strokeWidth={1.25} />
          </Button>
          <Link to="/cart" aria-label={`Shopping bag, ${count} item${count === 1 ? "" : "s"}`} className={cn(iconBtn, "relative")}>
            <ShoppingBag className="size-[18px]" strokeWidth={1.25} />
            {count > 0 && (
              <span aria-hidden data-testid="cart-count" className="absolute right-0.5 top-0.5 grid min-w-4 place-items-center rounded-full bg-champagne px-1 text-[10px] leading-4 text-primary">
                {count}
              </span>
            )}
          </Link>
          <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button variant="ghost" size="icon" aria-label="Open menu" className={cn(iconBtn,"lg:hidden")}><Menu className="size-5" strokeWidth={1.25}/></Button></DialogTrigger><DialogContent aria-describedby={undefined} className="fixed inset-0 h-dvh max-w-none translate-x-0 translate-y-0 rounded-none border-0 bg-background pt-20 text-primary"><DialogTitle className="sr-only">Main navigation</DialogTitle><nav aria-label="Mobile" className="container-zv flex flex-col gap-2">{nav.map(n=><Link key={n.hash} to="/" hash={n.hash} onClick={()=>setOpen(false)} className="type-h2 border-b border-border py-4">{n.label}</Link>)}</nav></DialogContent></Dialog>
        </div>
      </div>

    </header>
  );
}
