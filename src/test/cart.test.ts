import { describe, expect, it } from "vitest";
import { addItem, countItems, removeItem, sanitize, setQty, subtotal, MAX_QTY } from "@/lib/cart";
import { catalogue } from "@/config/catalogue";

describe("cart", () => {
  it("adds all nine products; subtotal 3×5000 + 3×4000 + 3×3000", () => {
    const items = catalogue.list().reduce((c, p) => addItem(c, p.id), [] as ReturnType<typeof sanitize>);
    expect(countItems(items)).toBe(9);
    expect(subtotal(items)).toBe(36000);
  });
  it("adding the same product twice increments quantity, no duplicate line", () => {
    const items = addItem(addItem([], "rings-prod-a"), "rings-prod-a");
    expect(items).toEqual([{ productId: "rings-prod-a", qty: 2 }]);
  });
  it("changing quantity updates totals; removing clears", () => {
    const items = setQty(addItem([], "necklaces-prod-b"), "necklaces-prod-b", 3);
    expect(subtotal(items)).toBe(15000);
    expect(countItems(removeItem(items, "necklaces-prod-b"))).toBe(0);
  });
  it("caps quantity at the maximum", () => {
    expect(setQty(addItem([], "bracelets-prod-c"), "bracelets-prod-c", 99)[0]?.qty).toBe(MAX_QTY);
  });
  it("drops invalid or unknown stored data and ignores stored prices", () => {
    expect(sanitize("junk")).toEqual([]);
    const items = sanitize([
      { productId: "ghost", qty: 1 },
      { productId: "rings-prod-a", qty: -2 },
      { productId: "rings-prod-b", qty: 1, price: 1 },
      { productId: "rings-prod-b", qty: 1 },
    ]);
    expect(items).toEqual([{ productId: "rings-prod-b", qty: 2 }]);
    expect(subtotal(items)).toBe(6000);
  });
});
