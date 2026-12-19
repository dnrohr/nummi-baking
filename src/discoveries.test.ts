import { expect, it } from "vitest";
import { analyze, hints, judge, type Mix, type Pan, type Food } from "./engine";
import { discoveries, discover, finishBake, secrets } from "./discoveries";
import { type Creation } from "./state";

const examples: Record<Food, [Mix, Pan]> = {
  cake: [{ ...hints.cake, sugar: 0, unicornSugar: 4, rainbowDust: 1 }, "round"],
  bread: [{ ...hints.bread, flour: 0, moonFlour: 5, marshmallows: 1 }, "loaf"],
  cookies: [
    { ...hints.cookies, flour: 0, moonFlour: 3, edibleStars: 1 },
    "sheet",
  ],
  cupcakes: [
    { ...hints.cupcakes, butter: 0, fairyButter: 4, rainbowDust: 1 },
    "tin",
  ],
  muffins: [{ ...hints.muffins, eggs: 0, dragonEggs: 2, candy: 1 }, "tin"],
};
for (const secret of secrets)
  it("discovers " + secret.name + " only for a matching golden bake", () => {
    const [mix, pan] = examples[secret.food];
    for (const scale of [1, 2]) {
      const amounts = Object.fromEntries(
        Object.entries(mix).map(([k, n]) => [k, n * scale]),
      );
      const bake: Creation = {
        mix: amounts,
        ...analyze(amounts, pan),
        pan,
        marks: [],
        stage: "perfect",
      };
      expect(bake.food).toBe(secret.food);
      expect(discover(bake)).toBe(secret);
      for (const k of secret.pair)
        expect(
          discover({ ...bake, mix: { ...amounts, [k]: 0 } }),
        ).toBeUndefined();
      for (const stage of [
        "raw",
        "underbaked",
        "rising",
        "overbaked",
        "burnt",
      ] as const)
        expect(discover({ ...bake, stage })).toBeUndefined();
      expect(discover({ ...bake, disaster: "Oh no!" })).toBeUndefined();
      const old = {
        ...bake,
        ...judge(amounts, pan, "perfect", false),
        id: "before",
        name: "My own name",
      };
      finishBake(bake, 19.3);
      expect(bake).toMatchObject({
        discovery: secret.id,
        name: secret.name,
        seconds: 19.3,
      });
      expect(
        discoveries([{ ...old, id: "new", discovery: secret.id }, old]).get(
          secret.id,
        ),
      ).toBe(old);
      expect(
        discoveries([{ ...old, legacyIngredients: ["unknown"] }]).size,
      ).toBe(0);
      expect(old.name).toBe("My own name");
    }
  });
it("doesn't require a perfect score", () => {
  const [mix, pan] = examples.cookies;
  const unsalted = { ...mix, salt: 0 };
  expect(judge(unsalted, pan, "perfect", false).total).toBeLessThan(30);
  expect(
    discover({
      mix: unsalted,
      ...analyze(unsalted, pan),
      pan,
      marks: [],
      stage: "perfect",
    })?.id,
  ).toBe("moonlight");
});
