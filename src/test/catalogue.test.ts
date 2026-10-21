import { describe, expect, it } from "vitest";
import { catalogue, sourceFolders } from "@/config/catalogue";

describe("Verified asset inventory", () => {
  it("keeps unconfirmed product names and prices out of browsing", () => {
    expect(catalogue.list()).toEqual([]);
    expect(catalogue.find("drive-hero-original")).toBeUndefined();
  });
  it("records all nine supplied source folders and the eight enumerated photographs", () => {
    expect(sourceFolders).toHaveLength(9);
    expect(sourceFolders.flatMap((f) => f.files)).toHaveLength(8);
    expect(sourceFolders.find((f) => f.name === "Hero products")?.files[0]?.id).toBe("1pCzu5tZ6ZLKpCP2LHf5H6HRBIF091k5b");
  });
});