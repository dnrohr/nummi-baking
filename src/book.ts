import type { Recipe, Creation } from "./state";
import { experimentsView } from "./experiments";
import { lesson } from "./appearance";
import { ingredient, title } from "./ingredients";
import { measures } from "./engine";
import {
  button,
  el,
  icon,
  picture,
  judges,
  units,
  pans,
  stages,
} from "./book-ui";
import { collectionView, compareView } from "./book-extras";
import "./book.css";

/** Opens the saved recipe book. Callbacks own persistence and navigation. */
export function bookView(
  root: HTMLElement,
  recipes: Recipe[],
  index: number,
  home: () => void,
  again: (r: Creation) => void,
  rename: (r: Recipe, name: string, committed?: () => void) => void,
  display?: (r?: Recipe) => void,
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
    const collection = button(
      "Magical Collection",
      "recipe-book-action book-secrets",
      () => {
        commitName();
        collectionView(scene, recipes, render, again);
      },
      "star",
    );
    let commitName = () => {};
    const lab = button(
      "Baking Experiments",
      "recipe-book-action book-lab",
      () => {
        commitName();
        experimentsView(scene, recipes, render, again);
      },
    );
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
      if (display)
        footer.append(
          button("Shop window", "recipe-book-action", () => display()),
        );
      scene.append(footer, collection, lab);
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
    commitName = saveName;
    scene.append(collection, lab);
    if (recipes.length > 1)
      scene.append(
        button("Compare", "recipe-book-action book-compare", () => {
          saveName();
          compareView(scene, recipes, current, render, again);
        }),
      );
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
    if (r.seconds != null)
      facts.append(el("span", "", r.seconds.toFixed(1) + " s"));
    if (r.artVersion != null) left.append(el("div", "book-lesson", lesson(r)));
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
    if (display)
      actions.prepend(
        button("Shop window", "recipe-book-action", () => {
          saveName();
          display();
        }),
        button(
          "Display in Window",
          "recipe-book-action pin-treat",
          () => {
            saveName();
            display(r);
          },
          "star",
        ),
      );
    footer.append(nav, actions);
    scene.append(footer);
  };
  render();
}
