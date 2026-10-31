/** Razorpay Standard Checkout: server-side order creation + signature verification. */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { sanitize, toLines } from "@/lib/cart";

const customerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().regex(/^[0-9+\s-]{10,15}$/),
  address: z.string().trim().min(5).max(300),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  pincode: z.string().trim().regex(/^[1-9][0-9]{5}$/),
});

const createSchema = z.object({
  items: z.array(z.object({ productId: z.string().max(64), qty: z.number().int().min(1).max(10) })).min(1).max(50),
  customer: customerSchema,
});

export const createRazorpayOrder = createServerFn({ method: "POST" })
  .inputValidator((d) => createSchema.parse(d))
  .handler(async ({ data }) => {
    const keyId = process.env["RAZORPAY_KEY_ID"];
    const keySecret = process.env["RAZORPAY_KEY_SECRET"];
    if (!keyId || !keySecret) return { ok: false as const, error: "Payments are not configured yet." };

    // Prices are always re-derived from the catalogue — never trusted from the browser.
    const lines = toLines(sanitize(data.items));
    const subtotal = lines.reduce((n, l) => n + l.lineTotal, 0);
    const amount = subtotal * 100;
    if (lines.length === 0 || amount < 100) return { ok: false as const, error: "Your bag is empty." };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const c = data.customer;
    const { data: order, error } = await supabaseAdmin
      .from("orders")
      .insert({
        customer_name: c.name, email: c.email, phone: c.phone, address: c.address,
        city: c.city, state: c.state, pincode: c.pincode, subtotal, currency: "INR",
      })
      .select("id")
      .single();
    if (error || !order) {
      console.error("order insert failed", error);
      return { ok: false as const, error: "We couldn't start your order. Please try again." };
    }
    await supabaseAdmin.from("order_items").insert(
      lines.map((l) => ({
        order_id: order.id, product_id: l.product.id, product_name: l.product.name,
        quantity: l.qty, unit_price: l.unitPrice,
      })),
    );

    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Basic ${btoa(`${keyId}:${keySecret}`)}` },
      body: JSON.stringify({ amount, currency: "INR", receipt: order.id.slice(0, 40) }),
    });
    if (!res.ok) {
      console.error("razorpay order failed", res.status, await res.text());
      await supabaseAdmin.from("orders").update({ status: "failed" }).eq("id", order.id);
      return { ok: false as const, error: res.status === 401 ? "Payment provider authentication failed." : "Payment provider is unavailable. Please try again." };
    }
    const rzp = (await res.json()) as { id: string; amount: number; currency: string };
    await supabaseAdmin.from("orders").update({ razorpay_order_id: rzp.id }).eq("id", order.id);

    return { ok: true as const, keyId, orderId: rzp.id, amount: rzp.amount, currency: rzp.currency, reference: order.id };
  });

const verifySchema = z.object({
  razorpay_order_id: z.string().min(1).max(100),
  razorpay_payment_id: z.string().min(1).max(100),
  razorpay_signature: z.string().regex(/^[a-f0-9]{64}$/),
});

export async function hmacSha256Hex(message: string, secret: string) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export const verifyRazorpayPayment = createServerFn({ method: "POST" })
  .inputValidator((d) => verifySchema.parse(d))
  .handler(async ({ data }) => {
    const keySecret = process.env["RAZORPAY_KEY_SECRET"];
    if (!keySecret) return { ok: false as const, error: "Payments are not configured yet." };
    const expected = await hmacSha256Hex(`${data.razorpay_order_id}|${data.razorpay_payment_id}`, keySecret);
    if (!safeEqual(expected, data.razorpay_signature)) {
      return { ok: false as const, error: "We couldn't verify this payment. You have not been charged twice — please contact us." };
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: order } = await supabaseAdmin
      .from("orders")
      .update({ status: "paid", razorpay_payment_id: data.razorpay_payment_id, razorpay_signature: data.razorpay_signature })
      .eq("razorpay_order_id", data.razorpay_order_id)
      .select("id")
      .single();
    if (!order) return { ok: false as const, error: "Order not found." };
    return { ok: true as const, reference: order.id };
  });
