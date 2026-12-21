import type { Recipe } from "./state";
interface Challenge {
  id: string;
  judge: "Mom" | "Annie" | "Tucker";
  name: string;
  goal: string;
  hint: string;
  sticker: string;
  matches: (recipe: Recipe) => boolean;
}
export const challenges = [
  {
    id: "heart",
    judge: "Mom",
    name: "With love",
    goal: "Bake a heart-shaped cake",
    hint: "Use the Cake hints and choose the Heart Pan.",
    sticker: "Pink heart",
    matches: (r) => !r.disaster && r.food === "cake" && r.pan === "heart",
  },
  {
    id: "party",
    judge: "Mom",
    name: "Birthday party",
    goal: "Mix sprinkles into cupcakes",
    hint: "Add sprinkles from the pantry to cupcake batter and use the tin.",
    sticker: "Birthday present",
    matches: (r) => !r.disaster && r.food === "cupcakes" && r.mix.sprinkles > 0,
  },
  {
    id: "flowers",
    judge: "Mom",
    name: "Pretty as a flower",
    goal: "Decorate muffins",
    hint: "Try the Muffins hints and add frosting or a topper after baking.",
    sticker: "Flower",
    matches: (r) => !r.disaster && r.food === "muffins" && r.marks.length > 0,
  },
  {
    id: "crunch",
    judge: "Annie",
    name: "Perfect crunch",
    goal: "Bake golden cookies on a sheet",
    hint: "Choose Cookie Sheet and take them out at Golden and ready.",
    sticker: "Cookie",
    matches: (r) =>
      !r.disaster &&
      r.food === "cookies" &&
      r.stage === "perfect" &&
      r.pan === "sheet",
  },
  {
    id: "loaf",
    judge: "Annie",
    name: "Rise and shine",
    goal: "Bake golden yeast bread in a loaf pan",
    hint: "Add yeast, use the Loaf Pan and watch for the golden stage.",
    sticker: "Golden loaf",
    matches: (r) =>
      !r.disaster &&
      r.food === "bread" &&
      r.pan === "loaf" &&
      r.mix.yeast > 0 &&
      r.stage === "perfect",
  },
  {
    id: "impress",
    judge: "Annie",
    name: "Impress me!",
    goal: "Earn 10 from Annie for cake",
    hint: "Match the Cake hints, including salt, then take the cake out when golden.",
    sticker: "Sparkling star",
    matches: (r) => !r.disaster && r.food === "cake" && r.scores[1] === 10,
  },
  {
    id: "giant",
    judge: "Tucker",
    name: "Biggest cookie EVER",
    goal: "Bake a giant cookie in a round pan",
    hint: "Use the Cookies hints with ordinary ingredients and the round Cake Pan.",
    sticker: "Giant cookie",
    matches: (r) =>
      !r.magic && !r.disaster && r.food === "cookies" && r.pan === "round",
  },
  {
    id: "balloon",
    judge: "Tucker",
    name: "Up, up and away!",
    goal: "Make Balloon Bread",
    hint: "Try 5 flour, 3 milk and 4 yeast in the Loaf Pan.",
    sticker: "Balloon",
    matches: (r) => r.disaster === "Balloon Bread",
  },
  {
    id: "boom",
    judge: "Tucker",
    name: "BOOM!",
    goal: "Make Cupcake Volcanoes",
    hint: "Follow the Cupcakes hints with one extra pinch of baking powder in the tin.",
    sticker: "Volcano",
    matches: (r) => r.disaster === "Cupcake Volcanoes",
  },
] as const satisfies readonly Challenge[];
export type RequestId = (typeof challenges)[number]["id"];
export type RequestProgress = {
  activeChallenge: RequestId | null;
  completedChallenges: RequestId[];
};
export type RequestResult = {
  request: (typeof challenges)[number];
  outcome: "new" | "repeat" | "retry";
};
export const requestById = (id: unknown) => challenges.find((c) => c.id === id);

export function loadRequests(saved: Partial<RequestProgress>): RequestProgress {
  const done = Array.isArray(saved.completedChallenges)
    ? saved.completedChallenges
    : [];
  return {
    activeChallenge: requestById(saved.activeChallenge)?.id ?? null,
    completedChallenges: challenges
      .filter((c) => done.includes(c.id))
      .map((c) => c.id),
  };
}

// Called only for the newly judged bake. Old recipe names and scores stay untouched.
export function checkRequest(
  progress: RequestProgress,
  recipe: Recipe,
): RequestResult | undefined {
  const request = requestById(progress.activeChallenge);
  if (!request) return;
  if (!request.matches(recipe)) return { request, outcome: "retry" };
  progress.activeChallenge = null;
  if (progress.completedChallenges.includes(request.id))
    return { request, outcome: "repeat" };
  progress.completedChallenges.push(request.id);
  return { request, outcome: "new" };
}
