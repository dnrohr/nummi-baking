import { companion } from "./companion";
import home from "../art/home.png";
import tools from "../art/appliances.png";
import pans from "../art/baking-pans.png";
import { ingredient, ids, title } from "./ingredients";
import { type Batch, select } from "./state";
import { avatar, type Look } from "./avatar";
import { hints, type Pan, type Food } from "./engine";
import { drawFood } from "./food";
import "./stations.css";
type Go = (route: string) => void;
export function button(label: string, fn: () => void, cls = "sweet") {
  const b = document.createElement("button");
  b.className = cls;
  b.textContent = label;
  b.onclick = fn;
  return b;
}
function spot(
  root: HTMLElement,
  label: string,
  fn: () => void,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const b = button("", fn, "spot");
  b.setAttribute("aria-label", label);
  b.style.cssText =
    "left:" + x + "%;top:" + y + "%;width:" + w + "%;height:" + h + "%";
  root.append(b);
  return b;
}
export function cover(root: HTMLElement, go: Go) {
  root.style.backgroundImage = 'url("' + home + '")';
  spot(root, "Dress Up", () => go("wardrobe"), 0, 6, 14, 24);
  spot(root, "Bake!", () => go("kitchen"), 63, 76, 36, 23);
}
export function shelf(root: HTMLElement, batch: Batch, go: Go, pan: boolean) {
  root.style.backgroundImage = 'url("' + (pan ? pans : tools) + '")';
  spot(root, "Back", () => go("counter"), 0, 0, 9, 14);
  if (pan) {
    const positions = [
      [13, 22, 24, 34],
      [38, 22, 23, 34],
      [62, 22, 26, 34],
      [11, 58, 37, 34],
      [50, 58, 37, 34],
    ];
    const values: Pan[] = ["round", "heart", "loaf", "sheet", "tin"];
    [
      "Cake Pan",
      "Heart Pan",
      "Loaf Pan",
      "Cookie Sheet",
      "Cupcake & Muffin Tin",
    ].forEach((name, i) => {
      const [x, y, w, h] = positions[i];
      const recommended = spot(
        root,
        name,
        () => {
          batch.pan = values[i];
          go("transfer");
        },
        x,
        y,
        w,
        h,
      );
      if (batch.suggestedPan === values[i]) {
        recommended.style.boxShadow =
          "inset 0 0 0 .4cqw #ffce41, 0 0 1cqw #fffcba";
        recommended.style.borderRadius = "3cqw";
        recommended.setAttribute(
          "aria-description",
          "Suggested for this recipe",
        );
      }
    });
  } else {
    const edges = [5, 33, 44, 60, 74, 94];
    ["Mixer", "Whisk", "Wooden Spoon", "Spatula", "Blender"].forEach(
      (name, i) =>
        spot(
          root,
          name,
          () => {
            batch.tool = name;
            go("counter");
          },
          edges[i],
          25,
          edges[i + 1] - edges[i],
          62,
        ),
    );
  }
}
export function kitchen(root: HTMLElement, batch: Batch, look: Look, go: Go) {
  root.innerHTML =
    '<div class="kitchen"><div class="chef"></div><div class="worktop"></div><div class="kitchen-links"></div></div>';
  const stage = root.firstElementChild!;
  stage.querySelector(".chef")!.append(avatar(look));
  const nav = stage.querySelector(".kitchen-links")!;
  for (const [route, label, id] of [
    ["fridge", "Fridge", "rainbowMilk"],
    ["pantry", "Pantry", "flour"],
    ["counter", "Mixing bowl", "bowl"],
  ]) {
    const b = button(label, () => go(route), "station " + route);
    b.prepend(ingredient(id));
    nav.append(b);
  }
  stage.append(
    button("Home", () => go("home"), "sweet back"),
    button("Shop window", () => go("window"), "sweet window-link"),
    button("Requests", () => go("requests"), "sweet requests-link"),
    button("Trophy Shelf", () => go("trophies"), "sweet trophy-link"),
    button("Recipe book", () => go("book"), "sweet history"),
    button("Appliances", () => go("equipment"), "sweet apparatus"),
    button("Recipe hints", () => go("hints"), "sweet hint"),
    button("Dress Up", () => go("wardrobe"), "sweet closet"),
  );
  companion(stage as HTMLElement, "kitchen");
  if (batch.selected.length)
    nav.lastElementChild!.append(" · " + batch.selected.length);
}
export function cupboard(
  root: HTMLElement,
  batch: Batch,
  go: Go,
  cold: boolean,
  unlocked: boolean,
  sound: (s: string) => void,
) {
  root.innerHTML =
    '<section class="cupboard ' +
    (cold ? "cold" : "dry") +
    '"><h1>' +
    (cold ? "Fridge" : "Pantry") +
    '</h1><div class="shelves"></div></section>';
  const section = root.firstElementChild!;
  const list = section.querySelector(".shelves")!;
  const done = button("", () => go("counter"), "sweet to-counter");
  const update = () =>
    (done.textContent =
      "To counter" +
      (batch.selected.length ? " · " + batch.selected.length : ""));
  update();
  section.append(
    button("Kitchen", () => go("kitchen"), "sweet back"),
    button(
      cold ? "Pantry" : "Fridge",
      () => go(cold ? "pantry" : "fridge"),
      "sweet switch",
    ),
    done,
  );
  for (const id of cold ? ids.slice(0, 8) : ids.slice(8, unlocked ? 23 : 22)) {
    const b = button(
      title(id),
      () => {
        select(batch, id);
        sound("pop");
        b.setAttribute("aria-pressed", String(batch.selected.includes(id)));
        update();
      },
      "jar",
    );
    b.setAttribute("aria-pressed", String(batch.selected.includes(id)));
    b.prepend(ingredient(id));
    b.disabled = !!batch.mix[id];
    if (b.disabled) b.title = "Already in the bowl";
    list.append(b);
  }
  if (!cold && !unlocked) {
    const hint = document.createElement("div");
    hint.className = "locked";
    hint.textContent = "★ Get 30/30 for Pixie Dust";
    list.append(hint);
  }
}
export function guide(root: HTMLElement, batch: Batch, go: Go) {
  root.innerHTML =
    '<section class="guides"><h1>What shall we bake?</h1><div></div></section>';
  const section = root.firstElementChild!;
  section.append(
    button("Back", () => go("counter"), "sweet back"),
    button(
      "Free play",
      () => {
        batch.guide = undefined;
        batch.suggestedPan = undefined;
        go("counter");
      },
      "sweet to-counter",
    ),
  );
  for (const key of Object.keys(hints) as Food[]) {
    const b = button(
      title(key),
      () => {
        batch.guide = { ...hints[key] };
        batch.suggestedPan = undefined;
        batch.selected = [
          ...new Set([...batch.selected, ...Object.keys(hints[key])]),
        ];
        go("counter");
      },
      "guide",
    );
    const c = document.createElement("canvas");
    c.width = 600;
    c.height = 400;
    drawFood(c.getContext("2d")!, {
      food: key,
      artVersion: 4,
      pan:
        key === "bread"
          ? "loaf"
          : key === "cookies"
            ? "sheet"
            : key === "cake"
              ? "round"
              : "tin",
      magic: false,
      stage: "perfect",
      mix: hints[key],
      disaster: null,
    });
    b.prepend(c);
    for (const [id, n] of Object.entries(hints[key])) {
      const row = document.createElement("span");
      row.append(ingredient(id), n + " × " + title(id));
      b.append(row);
    }
    section.querySelector("div")!.append(b);
  }
}
