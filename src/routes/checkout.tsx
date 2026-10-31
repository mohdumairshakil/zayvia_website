import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { SiteHeader } from "@/components/zv/SiteHeader";
import { SiteFooter } from "@/components/zv/SiteFooter";
import { StarDivider } from "@/components/zv/primitives";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cartActions, useCart } from "@/hooks/use-cart";
import { countItems, subtotal, toLines } from "@/lib/cart";
import { formatINR } from "@/config/catalogue";
import { createRazorpayOrder, verifyRazorpayPayment } from "@/lib/payments.functions";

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

type RzpResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RzpInstance = { open: () => void; on: (e: string, cb: (r: { error?: { description?: string } }) => void) => void };
declare global {
  interface Window { Razorpay?: new (opts: Record<string, unknown>) => RzpInstance }
}

function loadRazorpay(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

const FIELDS = [
  { name: "name", label: "Full name", autoComplete: "name", type: "text" },
  { name: "email", label: "Email", autoComplete: "email", type: "email" },
  { name: "phone", label: "Phone", autoComplete: "tel", type: "tel" },
  { name: "address", label: "Delivery address", autoComplete: "street-address", type: "text" },
  { name: "city", label: "City", autoComplete: "address-level2", type: "text" },
  { name: "state", label: "State", autoComplete: "address-level1", type: "text" },
  { name: "pincode", label: "Pincode", autoComplete: "postal-code", type: "text" },
] as const;

/** Razorpay only pre-fills mobile numbers in +91XXXXXXXXXX form. */
function toE164(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
  return phone;
}

function CheckoutPage() {
  const items = useCart();
  const count = countItems(items);
  const lines = toLines(items);
  const createOrder = useServerFn(createRazorpayOrder);
  const verify = useServerFn(verifyRazorpayPayment);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paidRef, setPaidRef] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    const customer = Object.fromEntries(FIELDS.map((f) => [f.name, String(fd.get(f.name) ?? "")])) as Record<(typeof FIELDS)[number]["name"], string>;
    setBusy(true);
    try {
      if (!(await loadRazorpay()) || !window.Razorpay) throw new Error("Couldn't load the payment window. Check your connection.");
      const order = await createOrder({ data: { items, customer } });
      if (!order.ok) throw new Error(order.error);
      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name: "ZAYVIA",
        description: "The Art of Adornment",
        prefill: { name: customer.name, email: customer.email, contact: toE164(customer.phone) },
        theme: { color: "#1C3D36" },
        handler: async (resp: RzpResponse) => {
          const result = await verify({ data: resp }).catch(() => null);
          if (result?.ok) {
            cartActions.clear();
            setPaidRef(result.reference);
          } else {
            setError(result?.error ?? "We couldn't confirm your payment. Please contact us before retrying.");
          }
          setBusy(false);
        },
        modal: { ondismiss: () => { setBusy(false); setError("Payment cancelled. Nothing was charged."); } },
      });
      rzp.on("payment.failed", (r) => setError(r.error?.description ?? "Payment failed. Please try again."));
      rzp.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setBusy(false);
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="pt-16 md:pt-20">
        <section className="container-zv flex flex-col gap-6 py-16 md:py-24">
          <p className="type-label text-muted-foreground">Checkout</p>
          <h1 className="type-h1 text-primary">{paidRef ? "Thank you" : "Checkout"}</h1>
          <StarDivider className="text-champagne" width="w-24" />

          {paidRef ? (
            <div className="flex flex-col gap-4">
              <p className="measure text-primary">Your payment was received and verified. Order reference: <span className="font-medium">{paidRef.slice(0, 8).toUpperCase()}</span></p>
              <Link to="/" className="link-zv type-button self-start text-primary">Return home</Link>
            </div>
          ) : count === 0 ? (
            <div className="flex flex-col gap-4">
              <p className="text-muted-foreground">Your bag is empty.</p>
              <Link to="/" hash="collections" className="link-zv type-button self-start text-primary">Continue shopping</Link>
            </div>
          ) : (
            <div className="grid gap-12 lg:grid-cols-12">
              <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
                {FIELDS.map((f) => (
                  <div key={f.name} className={`flex flex-col gap-2 ${f.name === "address" ? "sm:col-span-2" : ""}`}>
                    <Label htmlFor={f.name}>{f.label}</Label>
                    <Input id={f.name} name={f.name} type={f.type} autoComplete={f.autoComplete} required
                      {...(f.name === "pincode" ? { inputMode: "numeric", pattern: "[1-9][0-9]{5}", maxLength: 6 } : {})}
                      {...(f.name === "phone" ? { pattern: "[0-9+\\s\\-]{10,15}" } : {})} />
                  </div>
                ))}
                {error && <p role="alert" className="text-destructive sm:col-span-2">{error}</p>}
                <button type="submit" disabled={busy}
                  className="type-button bg-primary px-8 py-4 text-primary-foreground transition-opacity disabled:opacity-60 sm:col-span-2 sm:justify-self-start">
                  {busy ? "Opening secure payment…" : `Pay ${formatINR(subtotal(items))}`}
                </button>
              </form>
              <aside className="flex flex-col gap-3 border border-border p-6 lg:col-span-5 self-start">
                <p className="type-label text-muted-foreground">Order summary</p>
                {lines.map((l) => (
                  <div key={l.product.id} className="flex justify-between gap-4 text-primary">
                    <span>{l.product.name} × {l.qty}</span><span>{formatINR(l.lineTotal)}</span>
                  </div>
                ))}
                <div className="mt-2 flex justify-between border-t border-border pt-3 font-medium text-primary">
                  <span>Subtotal</span><span data-testid="checkout-subtotal">{formatINR(subtotal(items))}</span>
                </div>
                <Link to="/cart" className="link-zv type-button mt-2 self-start text-primary"><span aria-hidden>←</span> Back to bag</Link>
              </aside>
            </div>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
