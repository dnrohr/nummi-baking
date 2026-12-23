import {
  disasterTip,
  hints,
  ingredients,
  panNames,
  type Food,
  type Pan,
  type Stage,
  type Mix,
} from "./engine";
import type { DiscoveryId } from "./discoveries";

export interface BakeSpec {
  food: Food;
  pan: Pan;
  stage: Stage;
  mix: Mix;
  disaster: string | null;
  magic: boolean;
  discovery?: DiscoveryId;
  artVersion?: 4 | 5;
  seconds?: number;
}

export const panOrder: Pan[] = ["loaf", "round", "heart", "tin", "sheet"];
export const familyOrder: Food[] = ["bread", "cookies", "cake", "muffins"];
export const familyIndex = (f: Food) =>
  familyOrder.indexOf(f === "cupcakes" ? "cake" : f);
const limit = (n: number) => Math.max(-1, Math.min(1, n));
const factors = ["flour", "liquid", "eggs", "fat", "sugar", "leaven"] as const;
type Factor = (typeof factors)[number];
export interface BakeAppearance {
  height: number;
  spread: number;
  moisture: number;
  browning: number;
  cracking: number;
  cookie: number;
  factor: Factor | undefined;
  direction: number;
  portions: number;
}

// Estimate batch size from the median of the recipe's core proportions.
// In 4:2:1 cookies, butter and sugar still agree, isolating the extra flour.
export function appearance(s: BakeSpec): BakeAppearance {
  const p = ingredients(s.mix),
    ref = ingredients(hints[s.food]);
  const shares = ref.core
    .flatMap((n, i) => (n ? [p.core[i] / n] : []))
    .sort((a, b) => a - b);
  if (shares.length === 2 && ref.leaven) {
    shares.push(p.leaven / ref.leaven);
    shares.sort((a, b) => a - b);
  }
  const scale =
    shares[Math.floor(shares.length / 2)] || p.flour / ref.flour || 1;
  const d = (k: Factor) =>
    limit((p[k] / scale - ref[k]) / Math.max(1, ref[k] * 0.35));
  const [flour, liquid, eggs, fat, sugar, leaven] = factors.map(d);
  const factor = factors.reduce<Factor | undefined>(
    (best, k) =>
      Math.abs(d(k)) > (best ? Math.abs(d(best)) : 0.08) ? k : best,
    undefined,
  );
  const direction = factor ? Math.sign(d(factor)) : 0;
  // Each row maps the low and high amounts to frames on the cookie sheet.
  const variations: Partial<Record<Factor, [number, number]>> = {
    flour: [4, 0],
    fat: [1, 5],
    sugar: [2, 6],
    eggs: [7, 3],
  };
  const cookie = (factor && variations[factor]?.[direction > 0 ? 1 : 0]) ?? 7;
  const moisture = limit(
    0.7 * liquid + 0.45 * fat - 0.55 * flour + 0.15 * eggs,
  );
  const crumb = limit(0.55 * flour - 0.45 * fat - 0.4 * liquid);
  return {
    height:
      1 +
      0.21 *
        limit(
          0.72 * leaven +
            0.55 * eggs +
            0.42 * flour -
            0.4 * liquid -
            0.65 * fat -
            0.22 * sugar,
        ),
    spread:
      1 +
      0.16 *
        limit(
          0.58 * fat +
            0.48 * liquid -
            0.58 * flour +
            0.29 * sugar -
            0.25 * eggs,
        ),
    moisture,
    browning: limit(0.7 * sugar + 0.15 * fat - 0.16 * flour),
    cracking: Math.max(0, crumb + 0.18 * leaven),
    cookie,
    factor,
    direction,
    portions: portions(s),
  };
}

function portions(s: BakeSpec) {
  if (s.disaster) return s.food === "cupcakes" ? 3 : 1;
  if (s.discovery) return s.discovery === "moonlight" ? 3 : 1;
  return s.pan === "tin" ||
    (s.pan === "sheet" && ["cookies", "muffins"].includes(s.food))
    ? 3
    : 1;
}

const lessons: Record<Factor, [string, string]> = {
  flour: [
    "Less flour lets the dough spread wider.",
    "Extra flour makes it thick and crumbly.",
  ],
  fat: [
    "Less butter or cream leaves a drier crumb.",
    "Extra fat helps the dough spread.",
  ],
  sugar: [
    "Less sugar leaves a paler crust.",
    "Extra sugar makes the edges brown more.",
  ],
  eggs: ["Fewer eggs give it less lift.", "Extra egg makes it puffier."],
  liquid: [
    "Less liquid makes a stiffer mix.",
    "More liquid makes a looser mix.",
  ],
  leaven: [
    "Less leavening means less rise.",
    "Extra leavening makes it puff up.",
  ],
};
export const timeLessons: Record<Stage, string> = {
  raw: "The mix is still raw. Give it more oven time.",
  underbaked: "Still soft and pale. Wait for golden edges.",
  rising: "It’s rising! Give it a little longer.",
  perfect: "Golden edges! You caught the right moment.",
  overbaked: "The edges are getting dark. Take it out sooner.",
  burnt: "The crust burned. Try a shorter bake.",
};
const shapes: Record<Pan, string> = {
  loaf: "The loaf pan gives your bake tall sides.",
  round: "The round pan makes one big circle.",
  heart: "The heart pan gives your bake a point and two curves.",
  tin: "The little wells make separate treats.",
  sheet: "The baking sheet leaves room to spread.",
};
export function shapeLesson(s: BakeSpec) {
  if (s.pan === "tin" && s.food === "bread")
    return "Bread dough rose into little rolls in the cupcake tin!";
  if (s.pan === "tin" && s.food === "cookies")
    return "The tin held the dough in little cookie cups!";
  return shapes[s.pan];
}
export function changeLesson(id: string, more: boolean) {
  const group: Record<string, Factor> = {
    flour: "flour",
    moonFlour: "flour",
    sugar: "sugar",
    unicornSugar: "sugar",
    eggs: "eggs",
    dragonEggs: "eggs",
    milk: "liquid",
    rainbowMilk: "liquid",
    butter: "fat",
    fairyButter: "fat",
    yeast: "leaven",
    bakingPowder: "leaven",
    bakingSoda: "leaven",
  };
  return group[id] && lessons[group[id]][more ? 1 : 0];
}
export function lesson(s: BakeSpec) {
  if (s.disaster) {
    return (
      disasterTip(s.food, ingredients(s.mix), s.mix) ??
      "Try one small change to the recipe."
    );
  }
  if (s.discovery)
    return {
      cloud: "Moon Flour and marshmallows lifted the loaf!",
      moonlight: "Moon Flour and Edible Stars made crescents!",
      volcano: "Unicorn Sugar and Rainbow Dust erupted!",
      galaxy: "Fairy Butter and Rainbow Dust made a galaxy!",
      treasure: "Dragon Eggs and candy grew jeweled scales!",
    }[s.discovery];
  if (s.stage !== "perfect") return timeLessons[s.stage];
  const { factor, direction } = appearance(s);
  if (factor) return lessons[factor][direction > 0 ? 1 : 0];
  if (s.mix.pixieDust > 0)
    return "Pixie Dust gave your " + panNames[s.food][s.pan] + " a silly name!";
  return shapeLesson(s);
}
