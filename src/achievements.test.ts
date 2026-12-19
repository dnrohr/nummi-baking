// @vitest-environment jsdom
import { expect, it, vi } from "vitest";
import { earnedIds, newPrizes, trophies } from "./achievements";
import { trophyShelf, celebration } from "./trophies";
import { type Recipe } from "./state";
import { hints } from "./engine";
import { secrets } from "./discoveries";
import { wardrobe, defaultLook, wearableRewards } from "./avatar";

function sample(id: string, overrides: Partial<Recipe> = {}): Recipe {
  return {
    id,
    name: "My bake",
    stage: "perfect",
    pan: "round",
    food: "cake",
    scores: [8, 7, 10],
    total: 25,
    comments: [],
    mix: hints.cake,
    magic: false,
    marks: [],
    disaster: null,
    ...overrides,
  };
}
it("combines new rewards and never re-awards them, even after a reload", () => {
  const perfect = sample("1", { scores: [10, 10, 10], total: 30 });
  const first = newPrizes([], perfect);
  expect(first.badges.map((t) => t.id)).toEqual(["first", "annie", "golden"]);
  expect(newPrizes([perfect], perfect)).toEqual({ badges: [] });
  expect(
    newPrizes([structuredClone(perfect)], { ...perfect, id: "2" }).badges,
  ).toEqual([]);
  const root = document.createElement("main"),
    done = vi.fn();
  celebration(root, first, perfect, done);
  expect(root.querySelectorAll(".new-badge")).toHaveLength(3);
  expect(root.textContent).toContain("Pixie Dust");
  root.querySelector("button")!.click();
  expect(done).toHaveBeenCalledOnce();
});
it("credits history, counts distinct families, discoveries, disasters and recipe milestones", () => {
  const book = secrets.map((s) =>
    sample(s.id, { food: s.food, discovery: s.id }),
  );
  expect(earnedIds(book)).toEqual([
    "first",
    "tucker",
    "master",
    "magic",
    "unicorn",
  ]);
  const repeat = Array.from({ length: 5 }, (_, i) =>
    sample("miss" + i, { disaster: "Crater Cake" }),
  );
  expect(earnedIds(repeat)).not.toContain("scientist");
  const disasters = secrets.map((s) =>
    sample(s.food, { food: s.food, disaster: s.food + " trouble" }),
  );
  const all = [...book, ...disasters, ...repeat];
  expect(earnedIds(all.slice(1))).not.toContain("collector");
  expect(earnedIds(all)).toEqual(
    expect.arrayContaining(["collector", "scientist", "disaster"]),
  );
  expect(trophies(book).find((t) => t.id === "collector")?.count).toBe(5);
});
it("shows progress on the shelf and opens all eight earned wardrobe choices", () => {
  const root = document.createElement("main"),
    go = vi.fn();
  const old = sample("older", {
    mix: { moonFlour: 3, butter: 2, sugar: 1, edibleStars: 1 },
    food: "cookies",
    pan: "sheet",
    magic: true,
  });
  expect(earnedIds([old])).toContain("magic");
  expect(
    newPrizes([old], { ...old, discovery: "moonlight", id: "next" }).secret,
  ).toBeUndefined();
  trophyShelf(root, [old], go);
  expect(root.querySelectorAll(".award")).toHaveLength(10);
  root.querySelector<HTMLButtonElement>(".award:nth-child(7)")!.click();
  root.querySelector<HTMLButtonElement>(".trophy-note button")!.click();
  expect(go).toHaveBeenCalledWith("wardrobe");
  wardrobe(root, defaultLook, vi.fn(), vi.fn(), Object.keys(wearableRewards));
  for (const item of Object.values(wearableRewards))
    expect(
      root.querySelector('[data-value="' + item.value + '"]'),
    ).toBeTruthy();
});
