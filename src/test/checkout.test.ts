import { describe, expect, it } from "vitest";
import { addressSchema, customerSchema, emptyCustomer, postalLocation, shippingCountries, trustedCart, hmacSha256Hex, safeEqual } from "@/lib/checkout";

import { ring } from "./shop-fixtures";
const address = { country: "IN" as const, line1: "Flat 12, Test Building", line2: "Test Street", landmark: "Near station", pincode: "400001", city: "Mumbai", state: "Maharashtra" };
const customer = { ...emptyCustomer, name: "Test Customer", email: "test@example.com", phone: "9876543210", shipping: address };
describe("checkout rules", () => {
  it("requires both delivery address lines", () => {
    expect(addressSchema.safeParse({ ...address, line1: "" }).success).toBe(false);
    expect(addressSchema.safeParse({ ...address, line2: "" }).success).toBe(false);
  });
  it("validates Indian PIN code without requiring external lookup", () => {
    expect(addressSchema.safeParse(address).success).toBe(true);
    expect(addressSchema.safeParse({ ...address, pincode: "000000" }).success).toBe(false);
    expect(addressSchema.safeParse({ ...address, pincode: "12345" }).success).toBe(false);
  });
  it("only allows configured shipping countries", () => {
    expect(shippingCountries.map((c) => c.code)).toEqual(["IN"]);
    expect(addressSchema.safeParse({ ...address, country: "US" }).success).toBe(false);
  });
  it("validates phone for selected calling code", () => {
    expect(customerSchema.safeParse(customer).success).toBe(true);
    expect(customerSchema.safeParse({ ...customer, phone: "1234567890" }).success).toBe(false);
    expect(customerSchema.safeParse({ ...customer, dialCode: "+971", phone: "501234567" }).success).toBe(true);
    expect(customerSchema.safeParse({ ...customer, dialCode: "+971", phone: "5012345678" }).success).toBe(false);
  });
  it("keeps billing and shipping separate", () => {
    const parsed = customerSchema.parse({ ...customer, billing: { ...address, line1: "Office 25" } });
    expect(parsed.shipping.line1).toBe("Flat 12, Test Building");
    expect(parsed.billing?.line1).toBe("Office 25");
  });
  it("maps district to city rather than post office name", () => {
    expect(postalLocation([{ Status: "Success", PostOffice: [{ Name: "Bazargate", District: "Mumbai", State: "Maharashtra" }] }])).toEqual({ city: "Mumbai", state: "Maharashtra", localities: ["Bazargate"] });
    expect(postalLocation([{ Status: "Error", PostOffice: null }])).toBeNull();
  });
  it("computes server amount from catalogue, ignoring submitted prices", () => {
    const cart = trustedCart([{ productId: ring.id, qty: 2, price: 1 } as { productId: string; qty: number }], [ring]);
    expect(cart.subtotal).toBe(6000);
    expect(cart.subtotal * 100).toBe(600000);
  });
  it("rejects empty or invalid cart instead of silently changing order", () => {
    expect(() => trustedCart([], [ring])).toThrow("Your bag is empty.");
    expect(() => trustedCart([{ productId: "unknown", qty: 1 }], [ring])).toThrow();
    expect(() => trustedCart([{ productId: ring.id, qty: 11 }], [ring])).toThrow();
  });
  it("checks signatures against independently known HMAC values", async () => {
    expect(await hmacSha256Hex("The quick brown fox jumps over the lazy dog", "key")).toBe("f7bc83f430538424b13298e6aa6fb143ef4d59a14946175997479dbc2d1a3cd8");
    expect(safeEqual("1234", "1235")).toBe(false);
    expect(safeEqual("1234", "1234")).toBe(true);
  });
});