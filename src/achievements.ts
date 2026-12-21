import { discoveries, secrets, type DiscoveryId } from "./discoveries";
import type { Recipe } from "./state";

// A player's book is the source of truth, including recipes saved before badges.
export function trophies(recipes: readonly Recipe[]) {
  const finds = discoveries(recipes).size;
  const families = new Set(recipes.map((r) => r.food)).size;
  const disasters = new Set(
    recipes.filter((r) => r.disaster).map((r) => r.disaster),
  ).size;
  const best = recipes.reduce((score, r) => Math.max(score, r.total || 0), 0);
  const annie = recipes.reduce(
    (score, r) => Math.max(score, r.scores[1] || 0),
    0,
  );
  const awards = [
    [
      "first",
      "First Bake",
      "Finish your first bake.",
      "Wooden spoon badge",
      recipes.length,
      1,
    ],
    [
      "disaster",
      "Beautiful Disaster",
      "Bake a funny disaster.",
      "Mischievous star bracelet",
      disasters,
      1,
    ],
    [
      "annie",
      "Annie Approved",
      "Earn a 10 from Annie.",
      "Golden heart earrings",
      annie,
      10,
    ],
    [
      "tucker",
      "Tucker’s Favorite",
      "Bring five bakes to the judges.",
      "Paw-print headband",
      recipes.length,
      5,
    ],
    [
      "master",
      "Master Baker",
      "Bake bread, cookies, cake, cupcakes and muffins.",
      "Chef’s hat",
      families,
      5,
    ],
    ["golden", "Golden Touch", "Earn a perfect score.", "Pixie Dust", best, 30],
    [
      "magic",
      "Magic Maker",
      "Discover your first secret recipe.",
      "Sparkling moon necklace",
      finds,
      1,
    ],
    [
      "scientist",
      "Mad Scientist",
      "Make all five different disasters.",
      "Rainbow spiral glasses",
      disasters,
      5,
    ],
    [
      "collector",
      "Recipe Collector",
      "Save 15 bakes in your book.",
      "Cupcake headband",
      recipes.length,
      15,
    ],
    [
      "unicorn",
      "Unicorn Legend",
      "Discover all five secret recipes.",
      "Golden unicorn crown",
      finds,
      secrets.length,
    ],
  ] as const;
  return awards.map(([id, name, goal, reward, count, target]) => ({
    id,
    name,
    goal,
    reward,
    count: Math.min(count, target),
    target,
    earned: count >= target,
  }));
}
export type Trophy = ReturnType<typeof trophies>[number];
export function earnedIds(recipes: readonly Recipe[]) {
  return trophies(recipes)
    .filter((t) => t.earned)
    .map((t) => t.id);
}
export interface Prizes {
  request?: import("./challenges").RequestResult;
  badges: Trophy[];
  secret?: DiscoveryId;
}
export function newPrizes(previous: readonly Recipe[], recipe: Recipe): Prizes {
  if (previous.some((r) => r.id === recipe.id)) return { badges: [] };
  const before = new Set(earnedIds(previous));
  const badges = trophies([recipe, ...previous]).filter(
    (t) => t.earned && !before.has(t.id),
  );
  const secret =
    recipe.discovery && !discoveries(previous).has(recipe.discovery)
      ? recipe.discovery
      : undefined;
  return { badges, secret };
}
