import type { Recipe } from "./state";

export type Slots = [string | null, string | null, string | null];
export function slotsFor(saved: unknown, recipes: Recipe[]): Slots {
  const available = new Set(recipes.map((r) => r.id));
  const slots: Slots = [null, null, null];
  if (Array.isArray(saved))
    slots.forEach((_, i) => {
      if (typeof saved[i] === "string" && available.delete(saved[i]))
        slots[i] = saved[i];
    });
  return slots;
}

// Preview a move on a copy. A displayed treat trades places with the destination.
export function placeTreat(
  slots: Slots,
  id: string | null,
  index: number,
): Slots {
  const next: Slots = [...slots];
  const from = id === null ? -1 : slots.indexOf(id);
  if (from >= 0) next[from] = slots[index];
  next[index] = id;
  return next;
}
