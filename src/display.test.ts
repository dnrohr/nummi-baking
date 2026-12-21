import { it, expect } from "vitest";
import { slotsFor, placeTreat, type Slots } from "./display";
import type { Recipe } from "./state";

it("recovers old or missing display slots without duplicating a treat", () => {
  const recipes = [{ id: "a" }, { id: "b" }] as Recipe[];
  expect(slotsFor(undefined, recipes)).toEqual([null, null, null]);
  expect(slotsFor(["a", "a", "b"], recipes)).toEqual(["a", null, "b"]);
  expect(slotsFor(["b", "missing", "a", "b"], recipes)).toEqual([
    "b",
    null,
    "a",
  ]);
});
it("previews moves, swaps, replacements and removal without changing the saved slots", () => {
  const slots: Slots = ["a", "b", null];
  expect(placeTreat(slots, "a", 1)).toEqual(["b", "a", null]);
  expect(placeTreat(slots, "b", 2)).toEqual(["a", null, "b"]);
  expect(placeTreat(slots, "c", 0)).toEqual(["c", "b", null]);
  expect(placeTreat(slots, null, 0)).toEqual([null, "b", null]);
  expect(slots).toEqual(["a", "b", null]);
});
