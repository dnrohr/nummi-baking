import { expect, it, vi } from "vitest";
import { record, eaten, plate } from "./tasting";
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
it("leaves only one crumb for Tucker and removes bites without shrinking servings", () => {
  const ctx: any = {};
  for (const fn of [
    "clearRect",
    "drawImage",
    "beginPath",
    "ellipse",
    "fill",
    "stroke",
    "fillRect",
    "arc",
    "save",
    "restore",
  ])
    ctx[fn] = vi.fn();
  const food = {} as HTMLCanvasElement;
  plate(ctx, food, 1, true);
  expect(ctx.ellipse).toHaveBeenCalledTimes(1);
  expect(ctx.drawImage).not.toHaveBeenCalled();
  plate(ctx, food, 0.5, false);
  expect(ctx.drawImage).toHaveBeenCalledWith(food, 0, 0);
  expect(ctx.arc).toHaveBeenCalled();
});
