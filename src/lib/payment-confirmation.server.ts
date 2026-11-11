import { z } from "zod";

export async function confirmCapturedPayment(orderId: string, paymentId: string, signature?: string) {
  const keyId = process.env["RAZORPAY_KEY_ID"], keySecret = process.env["RAZORPAY_KEY_SECRET"];
  if (!keyId || !keySecret) return { ok: false as const, error: "Payments are not configured yet." };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: order, error } = await supabaseAdmin.from("orders").select("id,subtotal,total_amount,currency,status,razorpay_payment_id").eq("razorpay_order_id", orderId).single();
  if (error || !order) return { ok: false as const, error: "Order not found." };
  const res = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, { headers: { Authorization: `Basic ${btoa(`${keyId}:${keySecret}`)}` } });
  if (!res.ok) return { ok: false as const, pending: true, error: "Payment confirmation is pending. Please do not pay again." };
  const payment = z.object({ id: z.string(), order_id: z.string(), amount: z.number().int(), currency: z.string(), status: z.string() }).safeParse(await res.json());
  if (!payment.success || payment.data.id !== paymentId || payment.data.order_id !== orderId || payment.data.amount !== Math.round((order.total_amount ?? order.subtotal) * 100) || payment.data.currency !== order.currency) return { ok: false as const, error: "Payment details do not match this order." };
  if (payment.data.status !== "captured") return { ok: false as const, pending: true, error: "Your payment is awaiting confirmation. Please do not pay again." };
  if (order.status === "paid") return order.razorpay_payment_id === paymentId ? { ok: true as const, reference: order.id } : { ok: false as const, error: "This order already has a different payment." };
  const {data:confirmed,error:confirmationError}=await supabaseAdmin.rpc("confirm_product_order",{order_uuid:order.id,payment_id:paymentId,...(signature?{payment_signature:signature}:{})});
  if(confirmationError || !confirmed) return {ok:false as const,pending:true,error:"Payment confirmation is pending. Please do not pay again."};
  return { ok: true as const, reference: order.id };
}