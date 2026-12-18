import type { Mix, Pan, Stage, Food } from "./engine";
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
