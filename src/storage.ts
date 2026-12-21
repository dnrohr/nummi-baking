import { slotsFor, type Slots } from "./display";
import { loadRequests, type RequestProgress } from "./challenges";
import { defaultLook, normalizeLook, type Look } from "./avatar";
import type { Recipe } from "./state";
import { ids, title } from "./ingredients";
import type { Food, Stage } from "./engine";
export interface Profile extends RequestProgress {
  look: Look;
  recipes: Recipe[];
  displaySlots: Slots;
  music: boolean;
  effects: boolean;
  reduced: boolean;
}
export function initial(): Profile {
  return {
    ...loadRequests({}),
    look: { ...defaultLook },
    recipes: [],
    displaySlots: [null, null, null],
    music: true,
    effects: true,
    reduced: false,
  };
}
function legacy(key: string) {
  try {
    return JSON.parse(localStorage.getItem("unicorn" + key) || "null");
  } catch {
    return null;
  }
}
export function importOriginal(): Profile {
  const profile = initial();
  profile.look = normalizeLook(legacy("look"));
  const old = legacy("book");
  if (!Array.isArray(old)) return profile;
  old.forEach((r, i) => {
    if (
      !r ||
      !Array.isArray(r.ingredients) ||
      !Array.isArray(r.comments) ||
      !Array.isArray(r.scores) ||
      r.scores.length !== 3
    )
      return;
    const food =
      (["cake", "bread", "cookies", "cupcakes", "muffins"] as Food[])[r.food] ||
      "cake";
    const mix: Record<string, number> = {};
    for (const line of r.ingredients) {
      const m = String(line).match(/^(\d+)\s*[×x]\s*(.+)$/);
      const key = ids.find((id) => title(id) === m?.[2]);
      if (m && key) mix[key] = Number(m[1]);
    }
    profile.recipes.push({
      id: "original-" + i,
      name: String(r.name || "My bake"),
      pic: /^data:image\/(png|jpeg|webp);base64,/.test(r.pic)
        ? r.pic
        : undefined,
      food,
      stage:
        (["underbaked", "perfect", "burnt"] as Stage[])[r.stage] || "perfect",
      mix,
      pan:
        food === "cookies"
          ? "sheet"
          : food === "bread"
            ? "loaf"
            : food === "cupcakes" || food === "muffins"
              ? "tin"
              : "round",
      marks: [],
      magic: false,
      disaster: null,
      scores: r.scores.map(Number),
      total: Number(r.total),
      comments: r.comments.map(String),
      legacyIngredients: r.ingredients.map(String),
    });
  });
  return profile;
}
export async function loadGame(onError: () => void) {
  let db: IDBDatabase | undefined;
  let profile = importOriginal();
  // Navigation that advertises a saved change waits for this transaction.
  // Storage errors are recoverable, since play can continue in memory.
  function save(committed?: () => void): Promise<boolean> {
    return new Promise((resolve) => {
      const failure = () => {
        onError();
        resolve(false);
      };
      if (!db) {
        failure();
        return;
      }
      try {
        const tx = db.transaction("bakery", "readwrite");
        tx.objectStore("bakery").put(profile, "player");
        tx.onabort = failure;
        tx.oncomplete = () => {
          resolve(true);
          committed?.();
        };
      } catch {
        failure();
      }
    });
  }
  try {
    db = await new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open("unicorn-baking", 1);
      req.onupgradeneeded = () => req.result.createObjectStore("bakery");
      req.onsuccess = () => resolve(req.result);
      req.onerror = req.onblocked = () => reject();
    });
    const store = db.transaction("bakery").objectStore("bakery");
    const saved = await new Promise<Profile | undefined>((resolve, reject) => {
      const req = store.get("player");
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject();
    });
    if (saved && Array.isArray(saved.recipes))
      profile = {
        ...profile,
        ...saved,
        ...loadRequests(saved),
        displaySlots: slotsFor(saved.displaySlots, saved.recipes),
        look: normalizeLook(saved.look),
      };
    else save();
  } catch {
    db?.close();
    db = undefined;
    onError();
  }
  return { profile, save, close: () => db?.close() };
}
