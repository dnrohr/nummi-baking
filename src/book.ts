import type { Recipe } from "./state";
import { ingredient, title } from "./ingredients";
import { measures } from "./engine";
import { paint } from "./decorate";
import "./book.css";

const paths = {
  back: "M19 5 L8 16 L19 27 M9 16 H28",
  next: "M13 5 L24 16 L13 27 M23 16 H4",
  home: "M3 15 L16 4 L29 15 M7 13 V28 H25 V13 M13 28 V19 H19 V28",
  star: "M16 3 L20 12 L30 13 L22 20 L24 29 L16 24 L8 29 L10 20 L2 13 L12 12Z",
  bake: "M5 11 Q5 6 10 6 H22 Q27 6 27 11 V27 H5Z M8 14 H24 V23 H8Z M10 10 H12 M16 10 H18 M22 10 H24",
} as const;
function icon(name: keyof typeof paths): SVGSVGElement {
  const node = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  node.setAttribute("viewBox", "0 0 32 32");
  node.setAttribute("aria-hidden", "true");
  node.innerHTML = `<path d="${paths[name]}" fill="${name === "star" ? "#ffc94e" : "none"}" stroke="currentColor" stroke-width="${name === "star" ? "2" : "3"}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return node;
}
function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  cls = "",
  content?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (content !== undefined) node.textContent = content;
  return node;
}
function button(
  label: string,
  cls: string,
  fn: () => void,
  glyph?: keyof typeof paths,
): HTMLButtonElement {
  const b = el("button", cls);
  b.type = "button";
  if (glyph) b.append(icon(glyph));
  b.append(el("span", "", label));
  b.addEventListener("click", fn);
  return b;
}
const stages: Record<Recipe["stage"], string> = {
  raw: "Raw",
  underbaked: "Underbaked",
  rising: "Rising",
  perfect: "Golden",
  overbaked: "Overbaked",
  burnt: "Burnt",
};
const pans: Record<Recipe["pan"], string> = {
  round: "Round pan",
  heart: "Heart pan",
  loaf: "Loaf pan",
  sheet: "Baking sheet",
  tin: "Cupcake tin",
};
const judges = ["Mom", "Annie", "Tucker"];
const units: Record<string, string> = {
  egg: "eggs",
  splash: "splashes",
  pat: "pats",
  spoon: "spoons",
  scoop: "scoops",
  pinch: "pinches",
  piece: "pieces",
  shake: "shakes",
};

function picture(r: Recipe): HTMLElement {
  const frame = el("div", "recipe-picture");
  const draw = () => {
    const canvas = el("canvas");
    canvas.width = 600;
    canvas.height = 400;
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "Illustration of the saved bake");
    frame.replaceChildren(canvas);
    const ctx = canvas.getContext("2d");
    if (ctx) paint(ctx, r);
  };
  // The original game saved pictures as data URLs. Restrict image sources to that format.
  if (r.pic && /^data:image\/(png|jpeg|webp|gif);base64,/i.test(r.pic)) {
    const img = el("img");
    img.alt = "Saved picture of the bake";
    img.addEventListener("error", draw, { once: true });
    img.src = r.pic;
    frame.append(img);
  } else draw();
  return frame;
}

/** Opens the saved recipe book. Callbacks own persistence and navigation. */
export function bookView(
  root: HTMLElement,
  recipes: Recipe[],
  index: number,
  home: () => void,
  again: (r: Recipe) => void,
  rename: (r: Recipe, name: string, committed?: () => void) => void,
): void {
  let current = Math.max(
    0,
    Math.min(Math.trunc(index) || 0, recipes.length - 1),
  );
  const scene = el("section", "recipe-book-scene");
  scene.setAttribute("aria-label", "Recipe book");
  root.replaceChildren(scene);

  const render = () => {
    scene.replaceChildren();
    const header = el("header", "recipe-book-header");
    const heading = el("div", "recipe-book-sign");
    heading.append(
      el("small", "", "The bakery collection"),
      el("h2", "", "Recipe Book"),
    );
    header.append(heading);
    scene.append(header);
    const r = recipes[current];
    if (!r) {
      const empty = el("div", "recipe-book-empty");
      empty.append(
        icon("star"),
        el("h3", "", "Your first recipe belongs here"),
        el("p", "", "Save a bake after judging to add it to your book."),
      );
      scene.append(empty);
      const footer = el("footer", "recipe-book-footer");
      footer.append(button("Home", "recipe-book-action", home, "home"));
      scene.append(footer);
      return;
    }
    const spread = el("div", "recipe-book-spread");
    const left = el("section", "recipe-book-page recipe-book-left");
    left.setAttribute("aria-label", "Recipe details");
    left.append(
      el(
        "div",
        "recipe-book-kicker",
        `Recipe ${current + 1} of ${recipes.length}`,
      ),
    );
    const form = el("form", "recipe-name-form");
    const label = el("label", "", "Recipe name");
    const input = el("input");
    input.type = "text";
    input.maxLength = 30;
    input.value = r.name;
    input.setAttribute("aria-label", "Recipe name");
    label.append(input);
    const save = el("button", "recipe-name-save", "Save name");
    save.type = "submit";
    form.append(label, save);
    const saveName = (explicit = false) => {
      const name = input.value.trim().slice(0, 30);
      if (name && name !== r.name) {
        if (explicit) {
          save.textContent = "Saving…";
          rename(r, name, () => {
            if (input.value === name) save.textContent = "Saved!";
          });
        } else rename(r, name);
        r.name = name;
      }
      input.value = r.name;
    };
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      saveName(true);
    });
    input.addEventListener("input", () => {
      save.textContent = "Save name";
    });
    left.append(form, picture(r));
    const facts = el("div", "recipe-book-facts");
    facts.append(
      el("span", "", stages[r.stage] ?? "Baked"),
      el("span", "", pans[r.pan] ?? "Pan"),
    );
    if (r.magic) facts.append(el("span", "", "Magical"));
    left.append(facts);

    const right = el("section", "recipe-book-page recipe-book-right");
    right.setAttribute("aria-label", "Ingredients and judging");
    const ingredientSection = el("section", "recipe-book-ingredients");
    ingredientSection.append(el("h3", "", "Ingredients"));
    const list = el("ul", "recipe-book-ingredient-list");
    if (r.legacyIngredients?.length) {
      for (const name of r.legacyIngredients) list.append(el("li", "", name));
    } else {
      for (const [id, amount] of Object.entries(r.mix)) {
        if (
          !Object.hasOwn(measures, id) ||
          !Number.isFinite(amount) ||
          amount <= 0
        )
          continue;
        const unit = measures[id],
          plural = amount === 1 ? unit : (units[unit] ?? unit);
        const item = el("li");
        item.append(
          ingredient(id),
          el(
            "span",
            "",
            unit === "egg"
              ? id === "dragonEggs"
                ? `${amount} dragon ${plural}`
                : `${amount} ${plural}`
              : `${amount} ${plural} of ${title(id)}`,
          ),
        );
        list.append(item);
      }
    }
    if (!list.children.length)
      list.append(el("li", "", "No ingredients recorded"));
    ingredientSection.append(list);
    right.append(ingredientSection);
    const results = el("section", "recipe-book-results");
    const resultHeading = el("div", "recipe-results-heading");
    resultHeading.append(el("h3", "", "Judges’ notes"));
    const total = el("strong", "recipe-book-total", `${r.total}/30`);
    if (r.total === 30) total.prepend(icon("star"));
    resultHeading.append(total);
    results.append(resultHeading);
    judges.forEach((judge, i) => {
      const row = el("div", "recipe-judge-note");
      const head = el("strong", "", `${judge} · ${r.scores[i] ?? 0}/10`);
      row.append(head, el("span", "", r.comments[i] ?? "No note recorded"));
      results.append(row);
    });
    right.append(results);
    spread.append(left, right);
    scene.append(spread);
    const footer = el("footer", "recipe-book-footer");
    const nav = el("div", "recipe-book-nav");
    const move = (to: number) => {
      saveName();
      current = to;
      render();
    };
    const prev = button(
      "Previous",
      "recipe-book-action recipe-book-page-button",
      () => move(current - 1),
      "back",
    );
    prev.disabled = current === 0;
    const next = button(
      "Next",
      "recipe-book-action recipe-book-page-button",
      () => move(current + 1),
      "next",
    );
    next.disabled = current >= recipes.length - 1;
    nav.append(
      prev,
      el("span", "recipe-page-count", `${current + 1} / ${recipes.length}`),
      next,
    );
    const actions = el("div", "recipe-book-actions");
    actions.append(
      button(
        "Home",
        "recipe-book-action",
        () => {
          saveName();
          home();
        },
        "home",
      ),
      button(
        "Bake Again",
        "recipe-book-action recipe-book-again",
        () => {
          saveName();
          again(r);
        },
        "bake",
      ),
    );
    footer.append(nav, actions);
    scene.append(footer);
  };
  render();
}
