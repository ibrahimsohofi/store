import { describe, expect, test } from "bun:test";
import { parseCatalogueParams } from "@/lib/catalogue";
import {
  activeFilterCount,
  catalogueHref,
  hasActiveFilters,
  type CatalogueUrlState,
} from "@/lib/catalogue-links";

const emptyState: CatalogueUrlState = {
  q: "",
  category: "",
  stock: "all",
  sort: "pertinence",
  min: "",
  max: "",
  page: 1,
};

describe("parseCatalogueParams", () => {
  test("uses safe defaults for missing or invalid values", () => {
    const params = parseCatalogueParams({});
    expect(params).toEqual({
      q: "",
      categorySlug: "",
      stock: "all",
      min: null,
      max: null,
      sort: "pertinence",
      page: 1,
    });

    const junk = parseCatalogueParams({
      sort: "drop_table",
      stock: "maybe",
      page: "-4",
      min: "abc",
      max: "-2",
    });
    expect(junk.sort).toBe("pertinence");
    expect(junk.stock).toBe("all");
    expect(junk.page).toBe(1);
    expect(junk.min).toBeNull();
    expect(junk.max).toBeNull();
  });

  test("keeps valid values and reads first element of arrays", () => {
    const params = parseCatalogueParams({
      q: ["ampoule", "ignored"],
      category: "electricite",
      stock: "in",
      sort: "price_asc",
      min: "10",
      max: "99,5",
      page: "3",
    });
    expect(params.q).toBe("ampoule");
    expect(params.categorySlug).toBe("electricite");
    expect(params.stock).toBe("in");
    expect(params.sort).toBe("price_asc");
    expect(params.min).toBe(10);
    expect(params.max).toBe(99.5);
    expect(params.page).toBe(3);
  });

  test("truncates long search strings", () => {
    const params = parseCatalogueParams({ q: "x".repeat(200) });
    expect(params.q.length).toBe(80);
  });
});

describe("catalogueHref", () => {
  test("returns the bare catalogue URL when nothing is set", () => {
    expect(catalogueHref(emptyState)).toBe("/catalogue");
  });

  test("serializes only non-default values", () => {
    const href = catalogueHref(
      { ...emptyState, q: " ampoule ", category: "electricite", stock: "in" },
      { sort: "price_desc", page: 2 },
    );
    expect(href).toBe(
      "/catalogue?q=ampoule&category=electricite&stock=in&sort=price_desc&page=2",
    );
  });

  test("drops defaults when a filter is reset", () => {
    const state: CatalogueUrlState = {
      ...emptyState,
      category: "peinture",
      stock: "out",
      sort: "name_asc",
      min: "5",
      max: "50",
      page: 4,
    };
    expect(catalogueHref(state, { category: "", stock: "all", sort: "pertinence", page: 1 })).toBe(
      "/catalogue?min=5&max=50",
    );
  });
});

describe("activeFilterCount", () => {
  test("counts search, rayon, availability and price range", () => {
    expect(activeFilterCount(emptyState)).toBe(0);
    expect(activeFilterCount({ ...emptyState, q: "marteau" })).toBe(1);
    expect(activeFilterCount({ ...emptyState, category: "outillage", stock: "low" })).toBe(2);
    expect(activeFilterCount({ ...emptyState, min: "10", max: "20" })).toBe(1);
    expect(hasActiveFilters({ ...emptyState, sort: "price_asc" })).toBe(false);
  });
});
