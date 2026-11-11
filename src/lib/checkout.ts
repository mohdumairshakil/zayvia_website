import { z } from "zod";
import { sanitize, toLines, type CartItem } from "@/lib/cart";

// Only the existing Indian delivery flow is supported; expand after shipping is configured.
export const shippingCountries = [{ code: "IN", name: "India", dialCode: "+91" }] as const;
export const dialingCodes = [{ code: "+91", name: "India", pattern: /^[6-9]\d{9}$/ }, { code: "+1", name: "US / Canada", pattern: /^\d{10}$/ }, { code: "+44", name: "United Kingdom", pattern: /^\d{10}$/ }, { code: "+971", name: "United Arab Emirates", pattern: /^\d{9}$/ }] as const;
const required = (label: string, max = 160) => z.string().trim().min(2, `Enter ${label}.`).max(max);
export const addressSchema = z.object({
  country: z.literal("IN", { errorMap: () => ({ message: "Delivery outside India is not configured." }) }),
  line1: required("a house, flat or building number"),
  line2: required("a street or locality"),
  landmark: z.string().trim().max(160).default(""),
  pincode: z.string().regex(/^[1-9]\d{5}$/, "Enter a valid six-digit PIN code."),
  city: required("a city", 80), state: required("a state", 80),
});
export type DeliveryAddress = z.infer<typeof addressSchema>;
export const emptyAddress: DeliveryAddress = { country: "IN", line1: "", line2: "", landmark: "", pincode: "", city: "", state: "" };
export const customerSchema = z.object({
  name: required("your full name", 100),
  email: z.string().trim().email("Enter a valid email address.").max(255),
  dialCode: z.string(), phone: z.string().trim(),
  shipping: addressSchema, billing: addressSchema.nullable(),
  instructions: z.string().trim().max(500),
}).superRefine((data, ctx) => {
  const country = dialingCodes.find((c) => c.code === data.dialCode);
  if (!country?.pattern.test(data.phone.replace(/[\s-]/g, ""))) ctx.addIssue({ code: "custom", path: ["phone"], message: "Enter a valid mobile number for the selected calling code." });
});
export type CheckoutCustomer = z.infer<typeof customerSchema>;
export const emptyCustomer: CheckoutCustomer = { name: "", email: "", dialCode: "+91", phone: "", shipping: { ...emptyAddress }, billing: null, instructions: "" };
export const createCheckoutSchema = z.object({
  checkoutKey: z.string().uuid(),
  items: z.array(z.object({ productId: z.string().max(64), qty: z.number().int().min(1).max(10) })).min(1).max(50),
  customer: customerSchema,
});
export function trustedCart(items: CartItem[]) {
  const clean = sanitize(items);
  if (clean.length !== items.length || clean.some((i, n) => i.productId !== items[n]?.productId || i.qty !== items[n]?.qty)) throw new Error("Your bag has changed. Review it before paying.");
  const lines = toLines(clean);
  if (!lines.length) throw new Error("Your bag is empty.");
  for (const line of lines) if (line.product.inventory !== undefined && line.qty > line.product.inventory) throw new Error(`${line.product.name} has insufficient stock.`);
  return { lines, subtotal: lines.reduce((sum, l) => sum + l.lineTotal, 0) };
}
export function addressText(a: DeliveryAddress) { return [a.line1, a.line2, a.landmark].filter(Boolean).join(", "); }
export function postalLocation(raw: unknown): { city: string; state: string; localities: string[] } | null {
  const result = z.array(z.object({ Status: z.string(), PostOffice: z.array(z.object({ District: z.string(), State: z.string(), Name: z.string() })).nullable() })).safeParse(raw);
  const first = result.success ? result.data[0] : undefined;
  const office = first?.PostOffice?.[0];
  return first?.Status === "Success" && office ? { city: office.District, state: office.State, localities: [...new Set(first.PostOffice?.map((p) => p.Name) ?? [])] } : null;
}
export async function hmacSha256Hex(message: string, secret: string) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
export function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}