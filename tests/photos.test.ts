import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import path from "node:path";
import { PHOTO_VARIANTS } from "@/lib/photo-variants.generated";
import {
  PRODUCT_PHOTOS,
  normaliseProductName,
  productPhoto,
  productPhotoKey,
} from "@/lib/product-photos";

const PUBLIC_DIR = path.resolve(import.meta.dirname, "..", "public");

describe("normaliseProductName", () => {
  test("strips accents and punctuation", () => {
    expect(normaliseProductName("Tête de robinet 1/2\" LAITON")).toBe(
      "TETE DE ROBINET 1 2 LAITON",
    );
  });
});

describe("productPhotoKey", () => {
  test("scopes keywords to the rayon: CLE is a wrench in Outillage only", () => {
    expect(productPhotoKey("CLE MIXTE 19 mm STD", 5)).toBe("cle");
    // Quincaillerie "CLE" (key) must not fall on the wrench photo.
    expect(productPhotoKey("SERRURE CLE LONG", 4)).toBe("serrure");
  });

  test("matches word starts, not mid-word fragments", () => {
    expect(productPhotoKey("TE LAITON 1/2", 2)).toBe("raccord");
    expect(productPhotoKey("TETE ROBINET 1/2 LAITON", 2)).toBe("robinet");
    expect(productPhotoKey("REGLETTE ETANCHE LED", 6)).toBe("neon");
  });

  test("keeps the droguerie misc without a family photo", () => {
    expect(productPhotoKey("SUPPORT ANTI VIBRATION", 1)).toBeNull();
    expect(productPhotoKey("LOCATION ECHELLE EN BOIS", 8)).toBeNull();
  });
});

describe("productPhoto", () => {
  test("returns a shipped webp file for every family", () => {
    for (const key of PRODUCT_PHOTOS) {
      const count = PHOTO_VARIANTS[key] ?? 1;
      for (let index = 0; index < count; index += 1) {
        const file = index === 0 ? `${key}.webp` : `${key}-${index + 1}.webp`;
        expect(existsSync(path.join(PUBLIC_DIR, "products", file))).toBe(true);
      }
    }
  });

  test("without an id, the original photo is used", () => {
    expect(productPhoto("MARTEAU MENUISIER 600G", 5)).toBe("/products/marteau.webp");
  });

  test("the product id picks a variant and stays stable", () => {
    const first = productPhoto("MARTEAU MENUISIER 600G", 5, 1001);
    expect(first).toBe(productPhoto("MARTEAU MENUISIER 600G", 5, 1001));
    expect(first).toMatch(/^\/products\/marteau(-\d)?\.webp$/);

    // nearby references spread over the available visuals
    const variants = new Set(
      [1001, 1002, 1003, 1004, 1005, 1006, 1007, 1008].map((id) =>
        productPhoto("MARTEAU MENUISIER 600G", 5, id),
      ),
    );
    expect(variants.size).toBe(3);
  });

  test("variant counts stay in sync with the photo library", () => {
    for (const key of PRODUCT_PHOTOS) {
      const count = PHOTO_VARIANTS[key];
      expect(count).toBeGreaterThanOrEqual(1);
      expect(count).toBeLessThanOrEqual(3);
    }
    // a family with only one visual always answers the original photo
    const single = Object.entries(PHOTO_VARIANTS).filter(([, count]) => count === 1).map(([key]) => key);
    for (const key of single) {
      expect(existsSync(path.join(PUBLIC_DIR, "products", `${key}.webp`))).toBe(true);
      expect(existsSync(path.join(PUBLIC_DIR, "products", `${key}-2.webp`))).toBe(false);
    }
  });

  test("no photo for rows without a family", () => {
    expect(productPhoto("SUPPORT ANTI VIBRATION", 1, 42)).toBeNull();
  });
});
