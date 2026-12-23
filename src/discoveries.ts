import { analyze, type Food } from "./engine";
import type { Creation, Recipe } from "./state";

interface Secret {
  id: string;
  food: Food;
  name: string;
  pair: readonly [string, string];
  clue: string;
}

export const secrets = [
  {
    id: "volcano",
    food: "cake",
    name: "Rainbow Volcano Cake",
    pair: ["rainbowDust", "unicornSugar"],
    clue: "Which sugar would a unicorn mix with rainbow dust?",
  },
  {
    id: "cloud",
    food: "bread",
    name: "Floating Cloud Bread",
    pair: ["moonFlour", "marshmallows"],
    clue: "Fold soft, fluffy marshmallows into dough made with flour from the moon.",
  },
  {
    id: "moonlight",
    food: "cookies",
    name: "Moonlight Cookies",
    pair: ["moonFlour", "edibleStars"],
    clue: "What happens when flour from the moon meets edible stars?",
  },
  {
    id: "galaxy",
    food: "cupcakes",
    name: "Unicorn Galaxy Cupcakes",
    pair: ["fairyButter", "rainbowDust"],
    clue: "Which butter would a fairy sprinkle with dust from a rainbow?",
  },
  {
    id: "treasure",
    food: "muffins",
    name: "Dragon’s Treasure Muffins",
    pair: ["dragonEggs", "candy"],
    clue: "A dragon guards its eggs and a treasure chest full of candy.",
  },
] as const satisfies readonly Secret[];
export type DiscoveryId = (typeof secrets)[number]["id"];

export function discover(bake: Creation) {
  if (bake.stage !== "perfect" || bake.disaster) return;
  return secrets.find(
    (s) => s.food === bake.food && s.pair.every((k) => bake.mix[k] > 0),
  );
}

// Each takeout is provisional until serving. A second trip can lose a discovery.
export function finishBake(bake: Creation, elapsed: number) {
  bake.seconds = elapsed;
  const secret = discover(bake);
  if (secret) {
    bake.discovery = secret.id;
    bake.name = secret.name;
  } else if (bake.discovery) {
    delete bake.discovery;
    bake.name = analyze(bake.mix, bake.pan).name;
  }
}

// Original prototype records contain guessed stages and partial ingredient lists.
export function discoveries(recipes: readonly Recipe[]) {
  const found = new Map<DiscoveryId, Recipe>();
  for (const r of recipes) {
    if (r.legacyIngredients) continue;
    const id = r.discovery ?? discover(r)?.id;
    if (id) found.set(id, r); // newest first, so keep the first-ever discovery
  }
  return found;
}
