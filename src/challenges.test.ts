import { expect, it } from "vitest";
import {
  challenges,
  checkRequest,
  loadRequests,
  type RequestId,
} from "./challenges";
import { hints, type Mix, type Pan } from "./engine";
import { fresh, toPan } from "./state";
import { record } from "./tasting";

const examples: Record<RequestId, [Mix, Pan]> = {
  heart: [hints.cake, "heart"],
  party: [{ ...hints.cupcakes, sprinkles: 1 }, "tin"],
  flowers: [hints.muffins, "tin"],
  crunch: [hints.cookies, "sheet"],
  loaf: [hints.bread, "loaf"],
  impress: [hints.cake, "round"],
  giant: [hints.cookies, "round"],
  balloon: [{ flour: 5, milk: 3, yeast: 4 }, "loaf"],
  boom: [{ ...hints.cupcakes, bakingPowder: 2 }, "tin"],
};
function bake(id: RequestId) {
  const [mix, pan] = examples[id];
  const creation = toPan({ ...fresh(), mix, pan });
  creation.stage = "perfect";
  if (id === "flowers") creation.marks.push({ brush: 1, points: [[40, 40]] });
  return record(creation);
}
for (const c of challenges) {
  it(
    c.name + " can be earned, failed and replayed without duplicate stickers",
    () => {
      const state = loadRequests({ activeChallenge: c.id });
      const wrong = bake(c.id === "crunch" ? "loaf" : "crunch");
      expect(checkRequest(state, wrong)?.outcome).toBe("retry");
      expect(state.activeChallenge).toBe(c.id);
      const recipe = bake(c.id);
      expect(checkRequest(state, recipe)?.outcome).toBe("new");
      expect(checkRequest(state, recipe)).toBeUndefined();
      state.activeChallenge = c.id;
      expect(checkRequest(state, recipe)?.outcome).toBe("repeat");
      expect(state).toEqual({
        activeChallenge: null,
        completedChallenges: [c.id],
      });
    },
  );
}
it("requires actual decorations, ingredients, score, pan and doneness", () => {
  for (const id of [
    "flowers",
    "party",
    "crunch",
    "loaf",
    "impress",
    "giant",
  ] as const) {
    const c = challenges.find((c) => c.id === id)!;
    expect(
      c.matches({
        ...bake(id),
        stage: "burnt",
        mix: {},
        marks: [],
        scores: [7, 1, 10],
        pan: "sheet",
      }),
    ).toBe(false);
    expect(c.matches({ ...bake(id), disaster: "Test" })).toBe(false);
  }
});
it("normalizes missing, duplicate and unknown sticker records", () => {
  expect(loadRequests({})).toEqual({
    activeChallenge: null,
    completedChallenges: [],
  });
  expect(
    loadRequests({ completedChallenges: ["boom", "boom", "x" as RequestId] })
      .completedChallenges,
  ).toEqual(["boom"]);
});
