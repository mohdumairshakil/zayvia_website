import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ from: vi.fn(), fetch: vi.fn(), rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from: mocks.from, rpc:mocks.rpc } }));
import { confirmCapturedPayment } from "@/lib/payment-confirmation.server";

const order = { id: "internal-order", subtotal: 3000, total_amount: 3000, currency: "INR", status: "created", razorpay_payment_id: null as string | null };
function setup(status = "captured", overrides = {}, savedOrder = order) {
  const single = vi.fn().mockResolvedValue({ data: savedOrder, error: null });
  const maybeSingle = vi.fn().mockResolvedValue({ data: { id: order.id }, error: null });
  const query = { select: vi.fn(), eq: vi.fn(), neq: vi.fn(), update: vi.fn(), single, maybeSingle };
  query.select.mockReturnValue(query); query.eq.mockReturnValue(query); query.neq.mockReturnValue(query); query.update.mockReturnValue(query);
  mocks.from.mockReturnValue(query); mocks.rpc.mockResolvedValue({data:true,error:null});
  mocks.fetch.mockResolvedValue({ ok: true, json: async () => ({ id: "pay_test", order_id: "order_test", amount: 300000, currency: "INR", status, ...overrides }) });
  return query;
}
beforeEach(() => { vi.clearAllMocks(); vi.stubEnv("RAZORPAY_KEY_ID", "test-only"); vi.stubEnv("RAZORPAY_KEY_SECRET", "test-only"); vi.stubGlobal("fetch", mocks.fetch); });
describe("captured payment verification", () => {
  it("marks paid only after captured payment with exact amount and order", async () => {
    const q = setup(); expect(await confirmCapturedPayment("order_test", "pay_test")).toEqual({ ok: true, reference: "internal-order" });
    expect(mocks.rpc).toHaveBeenCalledWith("confirm_product_order",{order_uuid:"internal-order",payment_id:"pay_test",payment_signature:null});
  });
  it("never marks authorised or failed payments paid", async () => {
    for (const status of ["authorized", "failed"]) { const q = setup(status); expect((await confirmCapturedPayment("order_test", "pay_test")).ok).toBe(false); expect(q.update).not.toHaveBeenCalled(); }
  });
  it("rejects wrong amount and wrong payment order", async () => {
    for (const mismatch of [{ amount: 1 }, { order_id: "different_order" }]) { const q = setup("captured", mismatch); expect((await confirmCapturedPayment("order_test", "pay_test")).ok).toBe(false); expect(q.update).not.toHaveBeenCalled(); }
  });
  it("duplicate callback returns same reference without another update", async () => {
    const q = setup("captured", {}, { ...order, status: "paid", razorpay_payment_id: "pay_test" });
    expect(await confirmCapturedPayment("order_test", "pay_test")).toEqual({ ok: true, reference: "internal-order" }); expect(q.update).not.toHaveBeenCalled();
  });
});