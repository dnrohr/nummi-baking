import { analyze, type Mix, type Pan, type Stage, type Food } from "./engine";
export interface Batch {
  mix: Mix;
  selected: string[];
  tool: string;
  progress: number;
  guide?: Mix;
  pan: Pan;
}
export type Point = [number, number];
export interface Mark {
  brush: number;
  points: Point[];
}
export interface Creation {
  discovery?: import("./discoveries").DiscoveryId;
  seconds?: number;
  food: Food;
  name: string;
  stage: Stage;
  disaster: string | null;
  mix: Mix;
  magic: boolean;
  pan: Pan;
  marks: Mark[];
}
export interface Recipe extends Creation {
  expressions?: [string, string];
  id: string;
  scores: number[];
  comments: string[];
  total: number;
  pic?: string;
  legacyIngredients?: string[];
}
export function fresh(guide?: Mix): Batch {
  return {
    mix: {},
    selected: Object.keys(guide ?? {}),
    guide,
    tool: "Whisk",
    progress: 0,
    pan: "round",
  };
}
export function select(batch: Batch, id: string) {
  if (batch.mix[id]) return false;
  if (batch.selected.includes(id))
    batch.selected = batch.selected.filter((v) => v !== id);
  else batch.selected.push(id);
  return true;
}
export function toPan(batch: Batch): Creation {
  const { food, name, magic, disaster } = analyze(batch.mix, batch.pan);
  return {
    food,
    name,
    magic,
    disaster,
    stage: "raw",
    pan: batch.pan,
    mix: { ...batch.mix },
    marks: [],
  };
}
export function replay(recipe: Recipe): Batch {
  return { ...fresh({ ...recipe.mix }), pan: recipe.pan };
}
export function hasPixieDust(recipes: Recipe[]) {
  return recipes.some((r) => r.total === 30);
}
export function addRecipe(recipes: Recipe[], recipe: Recipe) {
  if (recipes.some((r) => r.id === recipe.id)) return false;
  const firstPerfect = recipe.total === 30 && !hasPixieDust(recipes);
  recipes.unshift(recipe);
  return firstPerfect;
}
