import { describe, expect, it } from "vitest";
import { catalogue, sourceFolders } from "@/config/catalogue";

describe("Verified asset inventory", () => {
  it("keeps unconfirmed source photos out of browsing", () => {
    expect(catalogue.find("drive-hero-original")).toBeUndefined();
  });
  it("has exactly 9 products with unique ids", () => {
    const all = catalogue.list();
    expect(all).toHaveLength(9);
    expect(new Set(all.map((p) => p.id)).size).toBe(9);
    expect(new Set(all.map((p) => p.sku)).size).toBe(9);
  });
  it.each([["necklaces", 5000], ["bracelets", 4000], ["rings", 3000]] as const)("%s: 3 products at ₹%i", (cat, price) => {
    const list = catalogue.list(cat);
    expect(list.map((p) => p.name)).toEqual(["Prod_A", "Prod_B", "Prod_C"]);
    expect(list.every((p) => p.price === price && p.currency === "INR")).toBe(true);
  });
  it("every product is 925 Silver with LB_Dia and has no images", () => {
    for (const p of catalogue.list()) {
      expect(p.material).toBe("925 Silver with LB_Dia");
      expect(p.editorialAssetIds).toEqual([]);
      expect(p.cutoutAssetId).toBeUndefined();
    }
  });
  it("demi-parure has no products", () => {
    expect(catalogue.list("demi-parure")).toEqual([]);
  });
  it("records all nine supplied source folders and the eight enumerated photographs", () => {
    expect(sourceFolders).toHaveLength(9);
    expect(sourceFolders.flatMap((f) => f.files)).toHaveLength(8);
    expect(sourceFolders.find((f) => f.name === "Hero products")?.files[0]?.id).toBe("1pCzu5tZ6ZLKpCP2LHf5H6HRBIF091k5b");
  });
});