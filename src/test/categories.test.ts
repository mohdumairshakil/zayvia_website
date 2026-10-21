import { describe, expect, it } from "vitest";
import { categories } from "@/config/content";
describe("homepage categories", () => {
  it("are exactly Necklaces, Bracelets, Rings, Demi-parure", () => {
    expect(categories.map((c) => c.label)).toEqual(["Necklaces", "Bracelets", "Rings", "Demi-parure"]);
  });
  it("has no standalone Earrings category", () => {
    expect(categories.some((c) => /earring/i.test(c.label))).toBe(false);
  });
});
