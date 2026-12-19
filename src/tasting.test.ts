import { expect, it } from "vitest";
import { record, eaten } from "./tasting";
import { hints } from "./engine";
it("keeps the decorated recipe separate from tasting", () => {
  const marks = [{ brush: 2, points: [[20, 20] as [number, number]] }];
  const r = record({
    pan: "heart",
    name: "Heart",
    mix: hints.cake,
    disaster: null,
    stage: "perfect",
    food: "cake",
    magic: false,
    marks,
  });
  marks.length = 0;
  expect(r.marks).toHaveLength(1);
  expect(r.total).toBe(30);
});
it("eats more for higher scores", () =>
  expect(Array.from({ length: 10 }, (_, i) => eaten(i + 1))).toEqual([
    0.1, 0.1, 0.3, 0.3, 0.5, 0.5, 0.75, 0.75, 0.9, 1,
  ]));
