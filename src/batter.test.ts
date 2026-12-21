import { expect, it } from "vitest";
import { batterAppearance as look } from "./batter";
import { hints } from "./engine";

it("moves through five consistencies with added milk", () => {
  expect([0, 1, 2, 4, 8].map((milk) => look({ flour: 4, milk }).level)).toEqual(
    [0, 1, 2, 3, 4],
  );
  expect(look({ milk: 1 }).level).toBe(4);
  expect(look(hints.cookies).level).toBe(1);
  expect(look(hints.bread).level).toBe(2);
  expect(look(hints.cake).level).toBe(3);
});
it("keeps appearance under scaling and weights cream and magic swaps", () => {
  const mix = { flour: 3, cream: 1, eggs: 1, sugar: 1, candy: 1 };
  expect(look(mix)).toEqual(
    look({ flour: 6, cream: 2, eggs: 2, sugar: 2, candy: 2 }),
  );
  expect(
    look({ moonFlour: 3, cream: 1, eggs: 1, unicornSugar: 1, candy: 1 }),
  ).toEqual({ ...look(mix), magic: true });
  expect(look(mix).pieces).toBeGreaterThan(0);
  expect(look(mix).crystals).toBeGreaterThan(0);
  expect(look({ flour: 1, butter: 1 }).gloss).toBeGreaterThan(
    look({ flour: 1 }).gloss,
  );
  expect(look({ flour: 1, eggs: 1 }).light).not.toBe(look({ flour: 1 }).light);
});
