import { expect, it } from "vitest";
import { appearance, lesson, familyOrder, panOrder } from "./appearance";
import { examples, sample } from "./experiments";
import { analyze, hints, stageAt, judge, type Mix } from "./engine";
import { finishBake } from "./discoveries";
import { replay, toPan, type Recipe } from "./state";
import { treatFor } from "./treats";
import { compareTip } from "./compare";

function doubled(mix: Mix) {
  return Object.fromEntries(Object.entries(mix).map(([k, v]) => [k, v * 2]));
}
it("gives all 30 treats a drawing and each serving its own expression", () => {
  const bakes = [
    ...familyOrder.flatMap((_, i) => examples(0, i, [])),
    ...examples(5, 0, []),
    ...examples(6, 0, []),
  ];
  const designs = new Set();
  for (const { bake } of bakes) {
    const art = treatFor(bake);
    expect(art.poses.length).toBe(appearance(bake).portions);
    expect(art.body).not.toMatch(/NaN|undefined/);
    designs.add(JSON.stringify(art));
  }
  expect(designs.size).toBe(30);
});

it("uses current art on a fresh replay without moving the saved decorations", () => {
  for (const artVersion of [undefined, 4] as const) {
    const saved = {
      ...sample("bread", "tin"),
      artVersion,
      marks: [{ brush: 1, points: [[300, 200]] }],
    };
    const next = toPan({ ...replay(saved), mix: saved.mix });
    expect(next).toMatchObject({ artVersion: 5, pan: "tin", marks: [] });
    expect(saved.artVersion).toBe(artVersion);
    expect(saved.marks[0].points).toEqual([[300, 200]]);
  }
});

it("gives every pan a distinct name within each family and keeps the hint ratios", () => {
  const names = new Set<string>();
  for (const food of familyOrder)
    for (const pan of panOrder) {
      const r = sample(food, pan);
      names.add(r.name);
      expect(r.artVersion).toBe(5);
      expect(r.food).toBe(food === "cake" && pan === "tin" ? "cupcakes" : food);
      expect(r.disaster).toBeNull();
      expect(judge(r.mix, r.pan, r.stage, false).total).toBe(30);
      expect(appearance({ ...r, mix: doubled(r.mix) })).toEqual(appearance(r));
      expect(appearance(r).factor).toBeUndefined();
      expect(replay(r)).toMatchObject({
        mix: {},
        guide: r.mix,
        suggestedPan: r.pan,
      });
    }
  expect(names.size).toBe(20);
  expect([...names]).toEqual(
    expect.arrayContaining(["Cupbread", "Cupkies", "Breadwheel", "Love Loaf"]),
  );
});
it("distinguishes each cookie experiment without changing its recipe family", () => {
  const all = [...examples(2, 0, []), ...examples(3, 0, [])];
  const styles = new Set<number>();
  for (const { bake } of all) {
    expect(bake.food).toBe("cookies");
    expect(bake.disaster).toBeNull();
    const look = appearance(bake);
    expect(look).toEqual(appearance({ ...bake, mix: doubled(bake.mix) }));
    styles.add(look.cookie);
  }
  expect(styles.size).toBe(8);
  expect(appearance(all[1].bake).cracking).toBeGreaterThan(0);
  expect(appearance(all[2].bake).spread).toBeGreaterThan(1);
  expect(appearance(all[3].bake).browning).toBeGreaterThan(0);
  expect(appearance(all[4].bake).height).toBeGreaterThan(1);
  expect(appearance(all[6].bake).spread).toBeGreaterThan(1);
  expect(appearance(all[7].bake).moisture).toBeLessThan(0);
  expect(appearance(all[8].bake).browning).toBeLessThan(0);
  expect(all[9].bake.mix).toEqual(hints.cookies);
  expect(compareTip(all[0].bake as Recipe, all[1].bake as Recipe)).toContain(
    "crumbly",
  );
});
it("preserves weighted substitutions, missing flour and extreme recipes", () => {
  const plain = sample("cookies", "sheet");
  expect(
    appearance({
      ...plain,
      mix: { moonFlour: 3, unicornSugar: 1, fairyButter: 2 },
    }),
  ).toEqual(appearance(plain));
  expect(lesson(sample("bread", "loaf", { flour: 0 }))).toMatch(/flour/);
  for (const { bake } of examples(5, 0, [])) {
    expect(bake.disaster).toBe(bake.name);
    expect(bake.discovery).toBeUndefined();
    expect(lesson(bake)).toContain("Too much");
  }
  expect(
    examples(5, 0, []).map(({ bake }) => lesson(bake).split("!")[0]),
  ).toEqual([
    "Too much sugar",
    "Too much yeast",
    "Too much butter",
    "Too much baking powder",
    "Too much Rainbow Dust",
  ]);
});
it("uses the same clock as the oven for every example and for the race", () => {
  for (let i = 0; i < 5; i++)
    expect(examples(4, i, []).map((e) => e.bake.stage)).toEqual([
      "raw",
      "underbaked",
      "rising",
      "perfect",
      "overbaked",
      "burnt",
    ]);
  const race = examples(4, 5, []);
  expect(race[3].second?.stage).toBe("rising");
  expect(race[3].bake.stage).toBe("perfect");
  expect(race[5].second?.stage).toBe("perfect");
  for (const { bake, second } of race)
    expect(second?.stage).toBe(stageAt("bread", bake.seconds!));
});
it("keeps discoveries secret until earned and gives them priority over Pixie Dust", () => {
  const cards = examples(6, 0, []);
  expect(cards.every((c) => c.locked)).toBe(true);
  expect(cards.map((c) => c.bake.discovery)).toEqual([
    "cloud",
    "moonlight",
    "volcano",
    "galaxy",
    "treasure",
  ]);
  const unlocked = examples(6, 0, [cards[0].bake as Recipe]);
  expect(unlocked.filter((c) => c.locked)).toHaveLength(4);
  for (const { bake } of cards) {
    const withDust = {
      ...bake,
      discovery: undefined,
      name: "Dust",
      mix: { ...bake.mix, pixieDust: 1 },
    };
    finishBake(withDust, 20);
    expect(withDust.name).toBe(bake.name);
  }
});
it("uses silly names only when Pixie Dust is in the bowl", () => {
  const ordinary = sample("bread", "tin");
  const magic = sample("bread", "tin", { moonFlour: 5, flour: 0 });
  const pixie = sample("bread", "tin", { pixieDust: 1 });
  expect(pixie.name).not.toBe(ordinary.name);
  expect(pixie.name).not.toBe(magic.name);
  expect(analyze(doubled(pixie.mix), "tin").name).toBe(pixie.name);
  expect(sample("bread", "tin", { pixieDust: 1, yeast: 6 }).name).toBe(
    "Balloon Bread",
  );
});
