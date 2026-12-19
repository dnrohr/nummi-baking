// @vitest-environment jsdom
import { expect, it, vi, beforeEach, afterEach } from "vitest";
import { changes, compareTip, proportions } from "./compare";
import { analyze, judge, hints, type Mix } from "./engine";
import { bookView } from "./book";
import type { Recipe } from "./state";
vi.mock("./decorate", () => ({ paint: vi.fn() }));
function cookie(mix: Mix = hints.cookies): Recipe {
  return {
    id: "recipe",
    ...analyze(mix, "sheet"),
    ...judge(mix, "sheet", "perfect", false),
    mix,
    pan: "sheet",
    stage: "perfect",
    marks: [],
  };
}
const a = cookie(),
  b = cookie({ ...a.mix, butter: 4 });
it("distinguishes a doubled ingredient from an entire scaled batch", () => {
  expect(compareTip(a, b)).toMatch(/doubled the butter.*2 pats/);
  const c = cookie({ flour: 6, sugar: 2, butter: 4, salt: 2 });
  expect(compareTip(a, c)).toMatch(/twice as big.*same proportions/);
  expect(proportions(c)).toEqual(proportions(a));
  expect(compareTip(c, a)).toContain("half as big");
  expect(proportions(cookie({ moonFlour: 1, cream: 1 }))).toEqual([
    0.5, 0.325, 0, 0.175, 0,
  ]);
  expect(proportions(cookie({ salt: 5 }))).toEqual([]);
});
it("recognizes changes in pan, stage, added and removed ingredients", () => {
  expect(compareTip(a, { ...a, pan: "round" })).toContain("different pan");
  expect(compareTip(a, { ...a, stage: "burnt" })).toContain(
    "different oven stage",
  );
  expect(compareTip(a, { ...b, stage: "burnt" })).toContain("Several things");
  expect(compareTip(a, cookie({ milk: 1 }))).toContain("no flour");
  expect(
    changes(a, cookie({ ...a.mix, sugar: 0, candy: 1 })).slice(0, 2),
  ).toEqual([
    { id: "sugar", from: 1, to: 0 },
    { id: "candy", from: 0, to: 1 },
  ]);
});
beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    {} as CanvasRenderingContext2D,
  );
});
afterEach(() => vi.restoreAllMocks());
function setup(recipes: Recipe[]) {
  const root = document.createElement("div"),
    again = vi.fn();
  bookView(root, recipes, 0, vi.fn(), again, vi.fn());
  const click = (css: string) =>
    root.querySelector<HTMLButtonElement>(css)!.click();
  return { root, again, click };
}
it("compares any two, swaps sides, explains proportions and replays either bake", () => {
  const { root, again, click } = setup([b, a, { ...a, name: "Third" }]);
  click(".book-compare");
  expect(root.textContent).toContain("doubled the butter");
  expect(root.querySelectorAll(".changed")).toHaveLength(1);
  click(".comparison-tip button");
  expect(root.querySelectorAll(".ratio-bar")).toHaveLength(10);
  const select = root.querySelector("select")!;
  select.value = "0";
  select.dispatchEvent(new Event("change"));
  expect([...root.querySelectorAll("select")].map((s) => s.value)).toEqual([
    "0",
    "1",
  ]);
  root
    .querySelectorAll<HTMLButtonElement>(".bake-card button")
    .forEach((btn) => btn.click());
  expect(again.mock.calls).toEqual([[b], [a]]);
  click(".return-book");
  expect(root.querySelector("input")!.value).toBe(b.name);
});
it("doesn't invent comparisons for incomplete prototype recipes", () => {
  const { root, click } = setup([
    a,
    { ...b, legacyIngredients: ["some butter"] },
  ]);
  click(".book-compare");
  expect(root.textContent).toContain("missing");
  expect(root.querySelector(".comparison-tip button")).toBeNull();
});
it("shows clues with no bakes and makes a historical discovery replayable by its saved recipe", () => {
  const empty = setup([]);
  empty.click(".book-secrets");
  expect(empty.root.querySelectorAll(".mystery")).toHaveLength(5);
  const old = cookie({
    moonFlour: 3,
    butter: 2,
    sugar: 1,
    salt: 1,
    edibleStars: 1,
  });
  old.name = "Our special snack";
  const { root, click, again } = setup([old]);
  click(".book-secrets");
  expect(root.querySelectorAll(".mystery")).toHaveLength(4);
  click(".magic-card:nth-child(3)");
  expect(root.textContent).toContain(old.name);
  click(".magic-note button");
  expect(again).toHaveBeenCalledWith(old);
});
