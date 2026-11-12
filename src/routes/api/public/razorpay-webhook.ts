import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { hmacSha256Hex, safeEqual } from "@/lib/checkout";

export const Route = createFileRoute("/api/public/razorpay-webhook")({staticData:{sitemap:false},
  server: { handlers: { POST: async ({ request }) => {
    const secret = process.env["RAZORPAY_WEBHOOK_SECRET"];
    if (!secret) return new Response("Webhook is not configured", { status: 503 });
    const body = await request.text();
    if (body.length > 100000) return new Response("Payload too large", { status: 413 });
    const signature = request.headers.get("x-razorpay-signature") ?? "";
    if (!/^[a-f0-9]{64}$/.test(signature) || !safeEqual(await hmacSha256Hex(body, secret), signature)) return new Response("Invalid signature", { status: 401 });
    let raw: unknown; try { raw = JSON.parse(body); } catch { return new Response("Invalid payload", { status: 400 }); }
    const event = z.object({ event: z.string(), payload: z.object({ payment: z.object({ entity: z.object({ id: z.string().max(100), order_id: z.string().max(100) }) }).optional() }) }).safeParse(raw);
    if (!event.success) return new Response("Invalid payload", { status: 400 });
    if (!["payment.captured", "order.paid"].includes(event.data.event)) return new Response("ok");
    const payment = event.data.payload.payment?.entity;
    if (!payment) return new Response("Missing payment", { status: 400 });
    const { confirmCapturedPayment } = await import("@/lib/payment-confirmation.server");
    const result = await confirmCapturedPayment(payment.order_id, payment.id);
    return new Response(result.ok ? "ok" : "Confirmation unavailable", { status: result.ok ? 200 : 503 });
  } } },
});