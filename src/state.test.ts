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
import { addRecipe, hasPixieDust, replay, toPan, type Recipe } from "./state";
import { hints } from "./engine";
it("carries measured proportions and pan through a bake and replays as a fresh hint", () => {
  const b = fresh();
  b.mix = { ...hints.cake };
  b.pan = "heart";
  const created = toPan(b);
  b.mix.flour = 20;
  expect(created).toMatchObject({
    food: "cake",
    pan: "heart",
    name: "Heart Cake",
    stage: "raw",
    mix: { flour: 4 },
  });
  const saved = {
    ...created,
    id: "a",
    scores: [10, 10, 10],
    total: 30,
    comments: [],
  };
  const next = replay(saved);
  expect(next.mix).toEqual({});
  expect(next.guide).toEqual(hints.cake);
  expect(next.pan).toBe("heart");
  expect(next.guide).not.toBe(saved.mix);
});
it("stores a disaster, never duplicates entries and celebrates just the first perfect score", () => {
  const book: Recipe[] = [];
  const miss = {
    ...toPan({ ...fresh(), mix: { eggs: 1 } }),
    id: "a",
    scores: [7, 2, 10],
    total: 19,
    comments: [],
  };
  expect(addRecipe(book, miss)).toBe(false);
  expect(hasPixieDust(book)).toBe(false);
  const perfect = {
    ...miss,
    ...toPan({ ...fresh(), mix: hints.cake }),
    id: "b",
    scores: [10, 10, 10],
    total: 30,
  };
  expect(addRecipe(book, perfect)).toBe(true);
  expect(addRecipe(book, perfect)).toBe(false);
  expect(addRecipe(book, { ...perfect, id: "c" })).toBe(false);
  expect(book.map((r) => r.id)).toEqual(["c", "b", "a"]);
  expect(hasPixieDust(book)).toBe(true);
});
