// @vitest-environment jsdom
import { it, expect } from "vitest";
import { fresh, select } from "./state";
import { ids, ingredient, title } from "./ingredients";
it("starts clean and selects containers without increasing quantities", () => {
  const b = fresh();
  expect(b.selected).toEqual([]);
  select(b, "milk");
  expect(b.mix).toEqual({});
  select(b, "milk");
  expect(b.selected).toEqual([]);
  select(b, "milk");
  b.mix.milk = 1;
  expect(select(b, "milk")).toBe(false);
  expect(b.selected).toEqual(["milk"]);
  expect(fresh({ milk: 2 }).selected).toEqual(["milk"]);
  expect(fresh().mix).toEqual({});
});
it("uses distinct sprite frames and readable names", () => {
  expect(ids.length).toBe(23);
  expect(
    new Set(
      [...ids, "bowl"].map((id) => ingredient(id).style.backgroundPosition),
    ).size,
  ).toBe(24);
  expect(title("fairyButter")).toEqual("Fairy Butter");
  expect(() => ingredient("unknown")).toThrow();
});
