import { el, button, picture, stages, pans, units, judges } from "./book-ui";
import { discoveries, secrets } from "./discoveries";
import { lesson } from "./appearance";
import { changes, compareTip, proportions } from "./compare";
import { ingredient, title } from "./ingredients";
import { measures, hints } from "./engine";
import type { Recipe } from "./state";
import "./book-extras.css";

function page(
  scene: HTMLElement,
  heading: string,
  back: () => void,
  theme: string,
) {
  const body = el("section", "book-extra " + theme);
  body.append(
    button("Recipe book", "recipe-book-action return-book", back, "back"),
    el("h2", "book-banner", heading),
  );
  scene.replaceChildren(body);
  return body;
}
type Replay = (r: Recipe) => void;

export function collectionView(
  scene: HTMLElement,
  recipes: Recipe[],
  back: () => void,
  again: Replay,
) {
  const body = page(scene, "Magical Collection", back, "magic-library");
  const found = discoveries(recipes);
  const shelf = el("div", "magic-shelf");
  const detail = el("section", "magic-note");
  detail.setAttribute("aria-live", "polite");
  const latest =
    recipes.find((r) => r.discovery)?.discovery ?? found.keys().next().value;
  const cards = secrets.map((secret, index) => {
    const recipe = found.get(secret.id);
    const item = button("", "magic-card" + (recipe ? "" : " mystery"), () =>
      select(index),
    );
    const shape = recipe ?? {
      artVersion: 5 as const,
      name: secret.name,
      food: secret.food,
      stage: "perfect",
      disaster: null,
      magic: true,
      mix: hints[secret.food],
      pan: (["round", "loaf", "sheet", "tin", "tin"] as const)[index],
      marks: [],
      discovery: secret.id,
    };
    // Show the collectible art even if the first successful bake predates this update.
    const art = picture({ ...shape, discovery: secret.id });
    art.setAttribute("aria-hidden", "true");
    item.append(
      art,
      el("span", "", recipe ? secret.name : "Mystery " + title(secret.food)),
    );
    shelf.append(item);
    return item;
  });
  function select(i: number) {
    const s = secrets[i],
      r = found.get(s.id);
    cards.forEach((card, j) =>
      card.setAttribute("aria-pressed", String(i === j)),
    );
    detail.replaceChildren();
    if (r) {
      const list = el("div", "magic-measures");
      for (const { id, to } of changes(r, r)) {
        const row = el("span");
        row.append(ingredient(id), el("b", "", to + " × " + title(id)));
        list.append(row);
      }
      const note = el("div", "magic-found");
      note.append(
        el("small", "", pans[r.pan] + " · " + r.total + "/30"),
        el("h3", "", r.name),
        list,
      );
      detail.append(
        note,
        button(
          "Bake Again",
          "recipe-book-action recipe-book-again",
          () => again(r),
          "bake",
        ),
      );
    } else {
      const note = el("div");
      note.append(
        el("small", "", "Clue " + (i + 1) + " · " + title(s.food)),
        el("h3", "", s.clue),
        el(
          "p",
          "",
          "Try these two ingredients together and take the bake out when it’s golden.",
        ),
      );
      const pair = el("div", "magic-pair");
      for (const key of s.pair) {
        const token = el("div");
        token.append(ingredient(key), el("b", "", title(key)));
        pair.append(token);
      }
      detail.append(note, pair);
    }
  }
  body.append(
    el("p", "found-count", found.size + " of 5 discovered"),
    shelf,
    detail,
  );
  select(
    Math.max(
      0,
      secrets.findIndex((s) => s.id === latest),
    ),
  );
}

export function compareView(
  scene: HTMLElement,
  recipes: Recipe[],
  current: number,
  back: () => void,
  again: Replay,
) {
  const body = page(scene, "Compare your bakes", back, "comparison");
  const picks = [current === 0 ? 1 : current, current === 0 ? 0 : current - 1];
  const spread = el("div", "comparison-pages");
  const note = el("section", "comparison-tip");
  note.setAttribute("aria-live", "polite");
  body.append(spread, note);
  let why = false;

  function card(i: number) {
    const r = recipes[picks[i]];
    const side = el("section", "bake-card");
    const select = el("select");
    select.setAttribute(
      "aria-label",
      i === 0 ? "First recipe" : "Second recipe",
    );
    recipes.forEach((recipe, j) => {
      const option = new Option(
        recipes.length - j + ". " + recipe.name,
        String(j),
      );
      option.selected = picks[i] === j;
      select.add(option);
    });
    select.onchange = () => {
      const next = Number(select.value);
      if (next === picks[1 - i]) picks[1 - i] = picks[i];
      picks[i] = next;
      render();
      spread.querySelectorAll("select")[i].focus();
    };
    const facts = el("div", "compare-facts");
    facts.append(
      el("b", "", r.total + "/30"),
      el(
        "span",
        "",
        r.legacyIngredients
          ? "Older recipe"
          : pans[r.pan] +
              " · " +
              stages[r.stage] +
              (r.seconds != null ? " · " + r.seconds.toFixed(1) + " s" : ""),
      ),
    );
    const scores = el("div", "compare-scores");
    judges.forEach((name, j) =>
      scores.append(el("span", "", name + " " + r.scores[j])),
    );
    const play = button(
      "Bake Again",
      "recipe-book-action recipe-book-again",
      () => again(r),
      "bake",
    );
    play.setAttribute(
      "aria-label",
      "Bake " + (i === 0 ? "first" : "second") + " recipe again",
    );
    side.append(select, picture(r), facts, scores, play);
    return side;
  }
  function render() {
    const [a, b] = picks.map((i) => recipes[i]);
    const legacy = !!(a.legacyIngredients || b.legacyIngredients);
    if (legacy) why = false;
    const middle = el("div", "comparison-middle");
    const grid = el("div", "change-list");
    grid.tabIndex = 0;
    if (legacy) {
      middle.append(el("h3", "", "Judges’ notes"));
      for (const r of [a, b])
        grid.append(
          el("strong", "", r.name),
          el("p", "", r.comments.join(" ")),
        );
    } else if (why) {
      middle.append(el("h3", "", "Your mix by share"));
      const ratios = [proportions(a), proportions(b)];
      ["flour", "milk", "eggs", "butter", "sugar"].forEach((id, j) => {
        const row = el("div", "ratio-row");
        const name = el(
          "b",
          "",
          ["Flour", "Liquid", "Eggs", "Fat", "Sugar"][j],
        );
        name.prepend(ingredient(id));
        const bars = ratios.map((shares) => {
          const bar = el(
            "span",
            "ratio-bar",
            shares.length ? Math.round(100 * shares[j]) + "%" : "—",
          );
          bar.style.setProperty("--share", 100 * (shares[j] || 0) + "%");
          return bar;
        });
        row.append(bars[0], name, bars[1]);
        grid.append(row);
      });
      grid.append(
        el(
          "p",
          "",
          "Each bar shows a share of the five main ingredients. Cream and yogurt count as both liquid and fat.",
        ),
      );
    } else {
      middle.append(el("h3", "", "What changed?"));
      for (const c of changes(a, b)) {
        const unit = measures[c.id];
        const row = el(
          "div",
          "change-row" + (c.from === c.to ? "" : " changed"),
        );
        const key = el("b", "", title(c.id));
        key.prepend(ingredient(c.id));
        if (unit !== "egg") key.append(el("small", "", units[unit] ?? unit));
        row.append(
          el("span", "", String(c.from)),
          key,
          el(
            "span",
            "",
            String(c.to) + (c.from === c.to ? "" : c.from < c.to ? " ↑" : " ↓"),
          ),
        );
        grid.append(row);
      }
    }
    middle.append(grid);
    spread.replaceChildren(card(0), middle, card(1));
    const effects =
      why && a.artVersion != null && b.artVersion != null
        ? "First bake · " + lesson(a) + "  Second bake · " + lesson(b)
        : compareTip(a, b);
    note.replaceChildren(el("p", "", effects));
    if (!legacy)
      note.append(
        button(why ? "Amounts" : "Why?", "recipe-book-action", () => {
          why = !why;
          render();
          note.querySelector("button")!.focus();
        }),
      );
  }
  render();
}
