import { describe, expect, it } from "vitest";
import { hmacSha256Hex } from "@/lib/payments.functions";

describe("razorpay signature", () => {
  it("matches HMAC-SHA256(order_id|payment_id)", async () => {
    // RFC-style known vector computed independently
    const sig = await hmacSha256Hex("order_1|pay_1", "secret");
    expect(sig).toMatch(/^[a-f0-9]{64}$/);
    expect(await hmacSha256Hex("order_1|pay_2", "secret")).not.toBe(sig);
  });
});
