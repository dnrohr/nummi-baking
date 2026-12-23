import { changeLesson, lesson, shapeLesson, timeLessons } from "./appearance";
import { ingredients, measures, judge } from "./engine";
import { ids, title } from "./ingredients";
import type { Recipe } from "./state";

export function changes(a: Recipe, b: Recipe) {
  return ids
    .map((id) => ({ id, from: a.mix[id] || 0, to: b.mix[id] || 0 }))
    .filter((c) => c.from || c.to)
    .sort((l, r) => Number(l.from === l.to) - Number(r.from === r.to));
}

// Compare whole batches, including extras. The engine separately weights
// cream, yogurt and magical substitutes when comparing the five core parts.
export function compareTip(a: Recipe, b: Recipe) {
  if (a.legacyIngredients || b.legacyIngredients)
    return "Some details are missing from this old page. Compare the pictures and judges’ notes.";
  const all = changes(a, b),
    changed = all.filter((c) => c.from !== c.to);
  const first = all[0];
  const scaled =
    first &&
    first.from &&
    first.to &&
    all.every((c) => c.from * first.to === c.to * first.from);
  const pan = a.pan !== b.pan,
    timing = a.stage !== b.stage;
  if (scaled && changed.length) {
    const size =
      first.to === 2 * first.from
        ? "twice as big"
        : first.to * 2 === first.from
          ? "half as big"
          : first.from < first.to
            ? "bigger"
            : "smaller";
    return (
      "The second batch is " +
      size +
      " with the same proportions." +
      (pan || timing
        ? " The pan or oven stage changed too."
        : " The balance stays the same.")
    );
  }
  if (changed.length === 0) {
    if (pan && timing)
      return "You changed the pan and oven stage. Try changing just the pan next time.";
    if (pan)
      return a.food !== b.food
        ? "Same mix, different pan! The pan helped change what you baked."
        : "Same recipe, different pan! " + shapeLesson(b);
    if (timing)
      return b.stage === "perfect"
        ? "Same mix! You caught the golden moment this time."
        : "Same mix, different oven stage. " + timeLessons[b.stage];
    return "Same mix, pan and oven stage! Try changing just one scoop next time.";
  }
  const left = ingredients(a.mix),
    right = ingredients(b.mix);
  if (!right.flour)
    return "The second mix has no flour to hold it together. Try adding some flour.";
  const sameCore =
    left.flour > 0 &&
    left.core.every(
      (n, i) => Math.abs(n * right.flour - right.core[i] * left.flour) < 1e-7,
    );
  if (changed.length > 1 || pan || timing) {
    if (sameCore && !pan && !timing)
      return "The five main ingredients stayed in proportion. Look for swaps or different extras.";
    return "Several things changed. Try changing just one ingredient to see what it does.";
  }
  const { id, from, to } = changed[0];
  const name = title(id).toLowerCase();
  const intro = !from
    ? "You added " + name + "."
    : !to
      ? "You left out " + name + "."
      : to === 2 * from
        ? "You doubled the " + name + "."
        : "You used " + (to > from ? "more " : "less ") + name + ".";
  if (a.food !== b.food && !b.disaster)
    return intro + " That changed the mix enough to make " + b.food + "!";
  if (b.artVersion != null) {
    if (b.disaster || b.discovery) return intro + " " + lesson(b);
    const effect = changeLesson(id, to > from);
    if (effect) return intro + " " + effect;
  }
  if (b.total > a.total) return intro + " The judges liked that change!";
  if (b.total < a.total) {
    const unit = measures[id];
    const amount =
      unit === "egg"
        ? from +
          " " +
          (id === "dragonEggs" ? "dragon " : "") +
          "egg" +
          (from === 1 ? "" : "s")
        : from +
          " " +
          unit +
          (from === 1
            ? ""
            : unit === "pinch" || unit === "splash"
              ? "es"
              : "s");
    return (
      intro +
      (from ? " Try " + amount + " again." : " Try leaving it out again.")
    );
  }
  return (
    intro +
    " " +
    (judge(b.mix, b.pan, b.stage, false).tip ??
      "Both bakes earned the same score.")
  );
}

export function proportions(r: Recipe) {
  const { core } = ingredients(r.mix);
  const sum = core.reduce((a, b) => a + b, 0);
  if (!sum) return [];
  return core.map((v) => v / sum);
}
