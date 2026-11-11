/** Razorpay Standard Checkout: server-side order creation + signature verification. */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { addressText, createCheckoutSchema, hmacSha256Hex, safeEqual } from "@/lib/checkout";
export { hmacSha256Hex } from "@/lib/checkout";

export const createRazorpayOrder = createServerFn({ method: "POST" })
  .inputValidator((d) => createCheckoutSchema.parse(d))
  .handler(async ({ data }) => {
    const keyId = process.env["RAZORPAY_KEY_ID"];
    const keySecret = process.env["RAZORPAY_KEY_SECRET"];
    if (!keyId || !keySecret) return { ok: false as const, error: "Payments are not configured yet." };

    // Prices are always re-derived from the catalogue — never trusted from the browser.
    const { trustedDatabaseCart } = await import("@/lib/products.server");
    let subtotal: number;
    try { ({subtotal} = await trustedDatabaseCart(data.items)); } catch (error) { return {ok: false as const, error: error instanceof Error ? error.message : "Review your bag before paying."}; }
    const amount = Math.round(subtotal * 100);
    if (data.items.length === 0 || amount < 100) return { ok: false as const, error: "Your bag is empty." };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const c = data.customer;
    const fingerprint = await hmacSha256Hex(JSON.stringify({ items: data.items, customer: c, subtotal }), keySecret);
    const { data: prior, error: priorError } = await supabaseAdmin.from("orders").select("id,status,razorpay_order_id,checkout_fingerprint").eq("checkout_key", data.checkoutKey).maybeSingle();
    if (priorError) return { ok: false as const, error: "We couldn't check your order. Please try again." };
    if (prior) {
      if (prior.checkout_fingerprint !== fingerprint) return { ok: false as const, error: "These checkout details have changed. Please start a new checkout attempt." };
      if (prior.status === "paid") return { ok: false as const, error: "This order has already been paid. Please do not pay again." };
      if (!prior.razorpay_order_id) return { ok: false as const, error: "Your order is still being prepared. Please wait before retrying." };
      return { ok: true as const, keyId, orderId: prior.razorpay_order_id, amount, currency: "INR", reference: prior.id };
    }
    const {data:prepared,error:prepareError}=await supabaseAdmin.rpc("prepare_product_order",{checkout_uuid:data.checkoutKey,fingerprint,customer:{...c,phone:`${c.dialCode}${c.phone.replace(/[\s-]/g, "")}`,address:addressText(c.shipping),billing:c.billing??c.shipping},items:data.items,expected_total:subtotal});
    const preparedSchema=z.object({id:z.string(),subtotal:z.number(),created:z.boolean(),razorpay_order_id:z.string().nullable().optional(),status:z.string()});
    const checked=preparedSchema.safeParse(prepared);
    if(prepareError || !checked.success) return {ok:false as const,error: "A product or its price changed, or stock is reserved. Review your bag before paying."};
    const order=checked.data;
    if(!order.created) { if(order.status==='paid') return {ok:false as const,error:'This order has already been paid.'}; if(!order.razorpay_order_id)return {ok:false as const,error:'Your order is being prepared. Please wait before retrying.'};return {ok:true as const,keyId,orderId:order.razorpay_order_id,amount:Math.round(order.subtotal*100),currency:'INR',reference:order.id}; }

    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Basic ${btoa(`${keyId}:${keySecret}`)}` },
      body: JSON.stringify({ amount, currency: "INR", receipt: order.id.slice(0, 40), notes: { zayvia_order_id: order.id, customer_name: c.name, email: c.email, phone: `${c.dialCode}${c.phone.replace(/[\s-]/g, "")}`, country: "India", address_line_1: c.shipping.line1, address_line_2: c.shipping.line2, landmark: c.shipping.landmark, pincode: c.shipping.pincode, city: c.shipping.city, state: c.shipping.state } }),
    });
    if (!res.ok) {
      await supabaseAdmin.rpc("release_product_order", {order_uuid:order.id});
      return { ok: false as const, error: res.status === 401 ? "Payment provider authentication failed." : "Payment provider is unavailable. Please try again." };
    }
    const parsed = z.object({ id: z.string(), amount: z.number().int(), currency: z.string() }).safeParse(await res.json());
    if (!parsed.success || parsed.data.amount !== amount || parsed.data.currency !== "INR") return { ok: false as const, error: "The payment session could not be confirmed. Please contact us before retrying." };
    const rzp = parsed.data;
    const { error: linkError } = await supabaseAdmin.from("orders").update({ razorpay_order_id: rzp.id }).eq("id", order.id);
    if (linkError) return { ok: false as const, error: "We couldn't link your payment session. Please contact us before retrying." };

    return { ok: true as const, keyId, orderId: rzp.id, amount: rzp.amount, currency: rzp.currency, reference: order.id };
  });

const verifySchema = z.object({
  razorpay_order_id: z.string().min(1).max(100),
  razorpay_payment_id: z.string().min(1).max(100),
  razorpay_signature: z.string().regex(/^[a-f0-9]{64}$/),
});

export const verifyRazorpayPayment = createServerFn({ method: "POST" })
  .inputValidator((d) => verifySchema.parse(d))
  .handler(async ({ data }) => {
    const keySecret = process.env["RAZORPAY_KEY_SECRET"];
    if (!keySecret) return { ok: false as const, error: "Payments are not configured yet." };
    const expected = await hmacSha256Hex(`${data.razorpay_order_id}|${data.razorpay_payment_id}`, keySecret);
    if (!safeEqual(expected, data.razorpay_signature)) {
      return { ok: false as const, error: "We couldn't verify this payment. Please contact us before paying again." };
    }
    const { confirmCapturedPayment } = await import("@/lib/payment-confirmation.server");
    return confirmCapturedPayment(data.razorpay_order_id, data.razorpay_payment_id, data.razorpay_signature);
  });
