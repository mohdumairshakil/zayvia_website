import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, ArrowRight, Check, LockKeyhole, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SiteFooter } from "@/components/zv/SiteFooter";
import { CheckoutAddress, CheckoutField } from "@/components/zv/CheckoutAddress";
import { CheckoutSavedAddresses } from "@/components/zv/CheckoutSavedAddresses";
import { CheckoutSummary } from "@/components/zv/CheckoutSummary";
import { assets } from "@/config/assets";
import { cartActions, useCart } from "@/hooks/use-cart";
import { useShopBag } from "@/hooks/use-shop-bag";
import { bagIssues } from "@/lib/cart";
import { shopProductsQuery } from "@/lib/product-queries";
import { ShopError, ShopNotFound, ShopPending } from "@/components/zv/ShopStates";
import { formatINR } from "@/config/catalogue";
import { customerSchema, dialingCodes, emptyAddress, emptyCustomer, type CheckoutCustomer } from "@/lib/checkout";
import { createRazorpayOrder, verifyRazorpayPayment } from "@/lib/payments.functions";

export const Route = createFileRoute("/checkout")({staticData:{sitemap:false},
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
  loader: ({context}) => context.queryClient.ensureQueryData(shopProductsQuery()),
  errorComponent: ShopError, notFoundComponent: ShopNotFound, pendingComponent: ShopPending,
  component: CheckoutPage,
});


type RzpResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RzpInstance = { open: () => void; on: (e: string, cb: (r: { error?: { description?: string } }) => void) => void };
declare global { interface Window { Razorpay?: new (opts: Record<string, unknown>) => RzpInstance } }
let razorpayLoading: Promise<boolean> | undefined;
function loadRazorpay(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  if (razorpayLoading) return razorpayLoading;
  razorpayLoading = new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(!!window.Razorpay);
    script.onerror = () => { script.remove(); razorpayLoading = undefined; resolve(false); };
    document.body.appendChild(script);
  });
  return razorpayLoading;
}
const SESSION_KEY = "zayvia.checkout.v2";

function CheckoutPage() {
  const { items, lines, total, issues, refetch } = useShopBag();
  const createOrder = useServerFn(createRazorpayOrder), verify = useServerFn(verifyRazorpayPayment);
  const [customer, setCustomer] = useState<CheckoutCustomer>(emptyCustomer);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [paidRef, setPaidRef] = useState<string | null>(null);
  const [pending, setPending] = useState<RzpResponse | null>(null);
  const [summaryOpen, setSummaryOpen] = useState(true);
  const attempt = useRef<{ key: string; payload: string } | null>(null);
  const submitting = useRef(false);
  const confirming = useRef(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? "null");
      if (saved?.customer) {
        const c = saved.customer;
        // Preserve partial drafts, but only the known string fields.
        const address = (raw: unknown) => Object.fromEntries(Object.entries(emptyAddress).map(([key, fallback]) => [key, raw && typeof raw === "object" && key in raw && typeof (raw as Record<string, unknown>)[key] === "string" ? (raw as Record<string, unknown>)[key] : fallback])) as typeof emptyAddress;
        setCustomer({ ...emptyCustomer, ...Object.fromEntries(["name", "email", "phone", "instructions"].map((key) => [key, typeof c[key] === "string" ? c[key] : ""])), dialCode: dialingCodes.some((d) => d.code === c.dialCode) ? c.dialCode : "+91", shipping: address(c.shipping), billing: c.billing ? address(c.billing) : null });
      }
      if (saved?.attempt && typeof saved.attempt.key === "string" && typeof saved.attempt.payload === "string") attempt.current = saved.attempt;
      if (saved?.pending && typeof saved.pending.razorpay_signature === "string") setPending(saved.pending);
    } catch { /* session storage may be unavailable */ }
    setReady(true);
    const desktop = window.matchMedia("(min-width: 1024px)");
    const resize = () => setSummaryOpen(desktop.matches);
    resize(); desktop.addEventListener("change", resize);
    return () => desktop.removeEventListener("change", resize);
  }, []);
  useEffect(() => { if (ready && !paidRef) { try { sessionStorage.setItem(SESSION_KEY, JSON.stringify({ customer, attempt: attempt.current, pending })); } catch { /* retain draft in memory */ } } }, [customer, ready, pending, paidRef]);
  useEffect(() => {
    setErrors((previous) => {
      if (!Object.keys(previous).length) return previous;
      const parsed = customerSchema.safeParse(customer);
      const next: Record<string, string> = {};
      if (!parsed.success) for (const issue of parsed.error.issues) { const key = issue.path.join("."); if (previous[key]) next[key] = issue.message; }
      return next;
    });
  }, [customer]);

  async function confirm(response: RzpResponse) {
    if (confirming.current) return;
    confirming.current = true;
    setBusy(true); setPending(response); setError(null);
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ customer, attempt: attempt.current, pending: response }));
    } catch { /* retain pending response in memory */ }
    try {
      const result = await verify({ data: response });
      if (result.ok) { setPaidRef(result.reference); setPending(null); cartActions.clear(); try { sessionStorage.removeItem(SESSION_KEY); } catch { /* optional storage */ } }
      else setError(result.error);
    } catch { setError("We couldn't confirm your payment yet. Please do not pay again; check its status below."); }
    finally { setBusy(false); submitting.current = false; confirming.current = false; }
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting.current || busy || pending || !items.length) return;
    if (issues.length) { setError(issues[0]?.message ?? "Review your bag before paying."); return; }
    const parsed = customerSchema.safeParse(customer);
    if (!parsed.success) {
      const issues: Record<string, string> = {};
      for (const issue of parsed.error.issues) issues[issue.path.join(".")] ??= issue.message;
      setErrors(issues);
      window.setTimeout(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(), 0);
      return;
    }
    setErrors({}); setError(null); setBusy(true); submitting.current = true;
    try {
      const refreshed = await refetch();
      if (refreshed.error) throw new Error("Could not check current products. Please try again.");
      const currentIssues = bagIssues(items, refreshed.data ?? []);
      if (currentIssues.length) throw new Error(currentIssues[0]?.message ?? "Review your bag before paying.");
      if (!(await loadRazorpay()) || !window.Razorpay) throw new Error("Couldn't load the payment window. Check your connection and try again.");
      const payload = JSON.stringify({ items, customer: parsed.data });
      if (!attempt.current || attempt.current.payload !== payload) attempt.current = { key: crypto.randomUUID(), payload };
      try { sessionStorage.setItem(SESSION_KEY, JSON.stringify({ customer, attempt: attempt.current, pending })); } catch { /* optional storage */ }
      const order = await createOrder({ data: { items, customer: parsed.data, checkoutKey: attempt.current.key } });
      if (!order.ok) throw new Error(order.error);
      const rzp = new window.Razorpay({
        key: order.keyId, amount: order.amount, currency: order.currency, order_id: order.orderId,
        name: "ZAYVIA", description: "The Art of Adornment",
        prefill: { name: customer.name, email: customer.email, contact: `${customer.dialCode}${customer.phone.replace(/[\s-]/g, "")}` },
        theme: { color: getComputedStyle(document.documentElement).getPropertyValue("--zv-forest").trim() },
        handler: (response: RzpResponse) => { void confirm(response); },
        modal: { ondismiss: () => { if (submitting.current && !confirming.current) { setBusy(false); submitting.current = false; setError("Payment window closed. Your bag and delivery details are saved; check any pending payment before retrying."); } } },
      });
      rzp.on("payment.failed", (response) => { setError(response.error?.description ?? "Payment failed. Your bag and details are saved for retry."); });
      rzp.open();
    } catch (err) { setError(err instanceof Error ? err.message : "Couldn't start checkout. Please try again."); setBusy(false); submitting.current = false; }
  }
  const update = (key: "name" | "email" | "phone" | "instructions", value: string) => setCustomer((c) => ({ ...c, [key]: value }));
  const locked = busy || !!pending;

  return <div className="checkout-page">
    <header className="border-b border-border"><div className="checkout-shell flex min-h-24 items-center justify-between gap-4 py-5"><Link to="/" aria-label="ZAYVIA home"><img src={assets.brand.wordmarkForest.src} alt={assets.brand.wordmarkForest.alt} width={1562} height={214} className="w-32 sm:w-44" /></Link><span className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex"><LockKeyhole className="size-3.5" />Secure checkout</span><Button variant="link" asChild className="px-0 text-xs"><Link to="/cart"><ArrowLeft />Back to bag</Link></Button></div></header>
    <main id="main-content" tabIndex={-1} className="checkout-shell py-8 md:py-12">
      <nav aria-label="Checkout progress" className="mb-9"><ol className="flex items-center gap-3 text-xs sm:gap-6"><li><Link to="/cart" className="flex items-center gap-2 text-muted-foreground"><Check className="size-3.5 text-primary" />Shopping bag</Link></li><li aria-hidden className="h-px w-5 bg-champagne sm:w-10" /><li aria-current={paidRef ? undefined : "step"} className="font-medium text-primary">Delivery details</li><li aria-hidden className="h-px w-5 bg-border sm:w-10" /><li aria-current={paidRef ? "step" : undefined} className="text-muted-foreground">Payment</li></ol></nav>
      <h1 className="text-primary">{paidRef ? "Thank you for your order" : "Checkout"}</h1>
      {paidRef ? <div className="min-h-80 py-10"><ShieldCheck className="mb-5 size-8 text-primary" /><p>Your payment is verified.</p><p className="mt-3 text-sm text-muted-foreground">Order reference: <span className="font-medium text-primary">{paidRef.slice(0, 8).toUpperCase()}</span></p><p className="mt-4 text-sm text-muted-foreground">Delivery to {customer.shipping.city}, {customer.shipping.state} {customer.shipping.pincode}.</p><Button asChild variant="outline" className="mt-8"><Link to="/">Return to ZAYVIA<ArrowRight /></Link></Button></div> : !ready ? <p className="min-h-80 py-10 text-muted-foreground">Loading your bag…</p> : !lines.length ? <div className="min-h-80 py-10"><p className="text-muted-foreground">Your bag is empty.</p><Button asChild variant="outline" className="mt-6"><Link to="/" hash="collections">Continue shopping<ArrowRight /></Link></Button></div> : <div className="checkout-grid mt-8">
        <div className="mb-8 lg:order-2 lg:mb-0 lg:sticky lg:top-8 lg:self-start"><CheckoutSummary lines={lines} total={total} open={summaryOpen} onToggle={setSummaryOpen} /></div>
        <form noValidate onSubmit={onSubmit} className="min-w-0 lg:order-1">
          <section className="checkout-section pt-0"><div className="mb-6 flex items-baseline gap-3"><span className="text-xs text-muted-foreground">01</span><h2 className="font-serif text-2xl text-primary">Contact information</h2></div><div className="grid gap-5 sm:grid-cols-2"><div className="sm:col-span-2"><CheckoutField id="name" label="Full name" placeholder="Enter your full name" value={customer.name} onChange={(e) => update("name", e.target.value)} autoComplete="name" required maxLength={100} error={errors["name"]} disabled={locked} /></div><div className="sm:col-span-2"><CheckoutField id="email" label="Email address" type="email" placeholder="you@example.com" value={customer.email} onChange={(e) => update("email", e.target.value)} autoComplete="email" required maxLength={255} error={errors["email"]} disabled={locked} /></div><div className="sm:col-span-2"><div className="mt-2 grid grid-cols-[6rem_minmax(0,1fr)] gap-3"><Select value={customer.dialCode} onValueChange={(dialCode) => setCustomer((c) => ({ ...c, dialCode }))} disabled={locked}><SelectTrigger aria-label="Calling code" className="h-12 rounded-none shadow-none"><SelectValue /></SelectTrigger><SelectContent>{dialingCodes.map((c) => <SelectItem key={c.code} value={c.code}>{c.code}<span className="sr-only"> {c.name}</span></SelectItem>)}</SelectContent></Select><CheckoutField id="phone" label="Mobile number" type="tel" placeholder="Enter mobile number" value={customer.phone} onChange={(e) => update("phone", e.target.value)} autoComplete="tel-national" required maxLength={15} error={errors["phone"]} disabled={locked} /></div></div></div></section>
          <section className="checkout-section"><div className="mb-2 flex items-baseline gap-3"><span className="text-xs text-muted-foreground">02</span><h2 className="font-serif text-2xl text-primary">Delivery address</h2></div><p className="mb-6 text-sm text-muted-foreground">Where should we deliver your ZAYVIA order?</p><CheckoutSavedAddresses address={customer.shipping} onSelect={(shipping) => setCustomer((c) => ({ ...c, shipping }))} disabled={locked} /><CheckoutAddress value={customer.shipping} onChange={(shipping) => setCustomer((c) => ({ ...c, shipping }))} errors={errors} disabled={locked} /></section>
          <section className="checkout-section"><h2 className="mb-5 font-serif text-2xl text-primary">Delivery preferences</h2><Label htmlFor="instructions" className="text-sm font-normal">Delivery instructions (optional)</Label><Textarea id="instructions" value={customer.instructions} onChange={(e) => update("instructions", e.target.value)} maxLength={500} placeholder="Anything we should know about this address?" className="mt-2 min-h-24 rounded-none shadow-none" disabled={locked} /><p className="mt-3 text-xs text-muted-foreground">Delivery methods and estimated dates are not yet configured.</p></section>
          <section className="checkout-section"><h2 className="mb-5 font-serif text-2xl text-primary">Billing address</h2><div className="flex items-center gap-3"><Checkbox id="different-billing" checked={!!customer.billing} onCheckedChange={(checked) => setCustomer((c) => ({ ...c, billing: checked ? { ...emptyAddress } : null }))} disabled={locked} /><Label htmlFor="different-billing" className="cursor-pointer text-sm font-normal">Use a different billing address</Label></div>{customer.billing ? <div className="mt-6"><CheckoutAddress prefix="billing" value={customer.billing} onChange={(billing) => setCustomer((c) => ({ ...c, billing }))} errors={errors} disabled={locked} /></div> : <p className="mt-2 text-xs text-muted-foreground">Same as delivery address.</p>}</section>
          <div className="border-t border-border pt-7">{issues.length>0&&<p role="alert" className="mb-5 text-sm text-destructive">{issues[0]?.message} <Link to="/cart" className="underline">Review your bag</Link></p>}{error && <p role="alert" className="mb-5 border-l-2 border-destructive pl-4 text-sm text-destructive">{error}</p>}{pending ? <Button type="button" className="h-14 w-full rounded-none shadow-none" disabled={busy} onClick={() => { void confirm(pending); }}>{busy ? "Checking payment…" : "Check payment status"}<ShieldCheck /></Button> : <Button type="submit" disabled={busy || !lines.length || issues.length>0} className="h-14 w-full rounded-none shadow-none">{busy ? "Opening secure payment…" : `Continue to payment · ${formatINR(total)}`}<ArrowRight /></Button>}<div className="mt-5 flex items-start justify-center gap-2 text-xs text-muted-foreground"><LockKeyhole className="mt-0.5 size-3.5 shrink-0" /><p>Secure payment with Razorpay. Card details are never stored by ZAYVIA.</p></div></div>
        </form>
      </div>}
    </main>
    <SiteFooter compact />
  </div>;
}
