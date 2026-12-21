import { type Creation, type Recipe, fresh, toPan } from "./state";
import {
  hints,
  stageAt,
  bakeSeconds,
  type Food,
  type Mix,
  type Pan,
} from "./engine";
import { lesson, panOrder, familyOrder, timeLessons } from "./appearance";
import { discoveries, finishBake, secrets } from "./discoveries";
import { button, el, pans, picture, stages } from "./book-ui";
import { ingredient, title } from "./ingredients";
import "./experiments.css";

export function sample(
  food: Food,
  pan: Pan,
  change: Mix = {},
  seconds?: number,
) {
  const mix = { ...hints[food], ...change };
  for (const key of Object.keys(mix)) if (!mix[key]) delete mix[key];
  const r = toPan({ ...fresh(), mix, pan });
  const time = seconds ?? bakeSeconds[r.food];
  r.stage = stageAt(r.food, time);
  finishBake(r, time);
  return r;
}
interface Example {
  bake: Creation;
  label?: string;
  clue: string;
  icon?: string;
  second?: Creation;
  locked?: boolean;
}
const topics = [
  "Pans",
  "Cupcake tin",
  "More",
  "Less",
  "Oven",
  "Disasters",
  "Magic",
];
const titles = [
  "One Dough, Five Pans",
  "One Tin, Five Recipes",
  "Extra Ingredients",
  "What If We Use Less?",
  "Is It Ready Yet?",
  "Baking Disasters!",
  "A Pinch of Magic!",
];
const foods: Food[] = ["cookies", "bread", "cake", "cupcakes", "muffins"];
const typical: Record<Food, Pan> = {
  bread: "loaf",
  cookies: "sheet",
  cake: "round",
  cupcakes: "tin",
  muffins: "tin",
};
const secretRecipes = [
  sample("cake", "round", { sugar: 0, unicornSugar: 4, rainbowDust: 1 }),
  sample("bread", "loaf", { flour: 0, moonFlour: 5, marshmallows: 1 }),
  sample("cookies", "sheet", { flour: 0, moonFlour: 3, edibleStars: 1 }),
  sample("cupcakes", "tin", { butter: 0, fairyButter: 4, rainbowDust: 1 }),
  sample("muffins", "tin", { eggs: 0, dragonEggs: 2, candy: 1 }),
];

export function examples(
  topic: number,
  variant: number,
  recipes: Recipe[],
): Example[] {
  const found = discoveries(recipes);
  const secret = (id: number): Example => {
    const bake = secretRecipes[id],
      pair = secrets[id];
    const locked = !found.has(pair.id);
    return {
      bake,
      locked,
      clue: locked ? "Find the secret pair" : pair.pair.map(title).join(" + "),
    };
  };
  if (topic === 0)
    return panOrder.map((pan) => ({
      bake: sample(familyOrder[variant], pan),
      clue: pans[pan],
    }));
  if (topic === 1)
    return [
      { bake: sample("bread", "tin"), clue: "Shiny, scored rolls" },
      { bake: sample("cake", "tin"), clue: "Smooth little domes" },
      { bake: sample("cookies", "tin"), clue: "Crisp cookie cups" },
      { bake: sample("muffins", "tin"), clue: "Craggy golden tops" },
      secret(4),
    ];
  if (topic === 2 || topic === 3) {
    const more = topic === 2;
    const batch = (
      label: string,
      clue: string,
      change: Mix = {},
      icon?: string,
    ): Example => ({
      bake: sample("cookies", "sheet", change),
      label,
      clue,
      icon,
    });
    return [
      batch("Classic", "Crisp edge, soft middle"),
      batch(
        more ? "+1 scoop of flour" : "Less flour",
        more ? "Thick and crumbly" : "Thin and spread out",
        { flour: more ? 4 : 2 },
        "flour",
      ),
      batch(
        more ? "+1 pat of butter" : "Less butter",
        more ? "Wide and flat" : "Dry and crumbly",
        { butter: more ? 3 : 1 },
        "butter",
      ),
      batch(
        more ? "+1 scoop of sugar" : "No added sugar",
        more ? "Crispy and golden" : "Pale and less sweet",
        { sugar: more ? 2 : 0 },
        "sugar",
      ),
      more
        ? batch("+1 egg", "Puffy and cakey", { eggs: 1 }, "eggs")
        : {
            ...batch("No egg", "Back to Classic!", {}, "eggs"),
            second: sample("cookies", "sheet", { eggs: 1 }),
          },
    ];
  }
  if (topic === 4) {
    if (variant === foods.length)
      return [0, 8, 13, 16, 22, 27, 31, 35].map((seconds) => {
        const bake = sample("cake", "round", {}, seconds),
          second = sample("bread", "loaf", {}, seconds);
        return {
          bake,
          second,
          label: seconds + "s",
          clue:
            bake.stage === second.stage
              ? "Both " + stages[bake.stage].toLowerCase()
              : bake.stage === "perfect"
                ? "Cake is ready!"
                : second.stage === "perfect"
                  ? "Bread still ready"
                  : "Cake is burning!",
        };
      });
    const food = foods[variant],
      target = bakeSeconds[food];
    return [0, 0.375, 0.625, 1, 1.31, 1.625].map((f) => {
      const seconds = Math.round(f * target),
        bake = sample(food, typical[food], {}, seconds);
      return {
        bake,
        label: seconds + "s",
        clue:
          bake.stage === "perfect" ? "Golden and ready" : stages[bake.stage],
      };
    });
  }
  if (topic === 5)
    return [
      {
        bake: sample("cake", "round", { sugar: 12 }),
        clue: "Too much sugar",
        icon: "sugar",
      },
      {
        bake: sample("bread", "loaf", { yeast: 4 }),
        clue: "Too much yeast",
        icon: "yeast",
      },
      {
        bake: sample("cookies", "sheet", { butter: 5 }),
        clue: "Too much butter",
        icon: "butter",
      },
      {
        bake: sample("cupcakes", "tin", { bakingPowder: 2 }),
        clue: "Too much baking powder",
        icon: "bakingPowder",
      },
      {
        bake: sample("muffins", "tin", { rainbowDust: 3 }),
        clue: "Too much Rainbow Dust",
        icon: "rainbowDust",
      },
    ];
  return [1, 2, 0, 3, 4].map((i) => ({
    ...secret(i),
    second: sample(secrets[i].food, typical[secrets[i].food]),
  }));
}

export function experimentsView(
  scene: HTMLElement,
  recipes: Recipe[],
  back: () => void,
  again: (r: Creation) => void,
) {
  const root = el("section", "experiment");
  root.setAttribute("aria-label", "Baking Experiments");
  scene.replaceChildren(root);
  const heading = el("h2");
  heading.setAttribute("aria-live", "polite");
  const rows = el("div", "experiment-rows");
  const nav = el("nav");
  const selector = el("select");
  selector.setAttribute("aria-label", "Compare recipes");
  const home = button("Recipe book", "sweet", back, "back");
  root.append(home, heading, selector, rows, nav);
  let topic = 0;
  function detail(item: Example, trigger: HTMLButtonElement) {
    const r = item.bake;
    const box = el("section", "experiment-detail");
    function close() {
      box.remove();
      root.inert = false;
      trigger.focus();
    }
    const art = el("div", "experiment-art");
    if (item.second) art.append(picture(item.second));
    art.append(picture(r));
    const words = el("div", "experiment-words");
    const row = el("div", "experiment-actions");
    row.append(button("Back to shelf", "sweet", close, "back"));
    if (item.locked) {
      art.lastElementChild?.classList.add("undiscovered");
      const secret = secrets.find((s) => s.id === r.discovery)!;
      words.append(
        el("h2", "", "Mystery " + title(r.food)),
        el("p", "", secret.clue),
        el("p", "", "Take it out when golden to reveal the recipe!"),
      );
    } else {
      if (item.second && topic === 4)
        words.append(
          el(
            "p",
            "race-hint",
            "Bread · " + stages[item.second.stage] + " at " + r.seconds + "s",
          ),
        );
      words.append(
        el("h2", "", r.name),
        el("p", "", topic === 4 ? timeLessons[r.stage] : lesson(r)),
        el(
          "strong",
          "",
          pans[r.pan] + " · " + r.seconds + "s · " + stages[r.stage],
        ),
      );
      const list = el("ul");
      for (const [k, n] of Object.entries(r.mix)) {
        const li = el("li", "", n + " × " + title(k));
        li.prepend(ingredient(k));
        list.append(li);
      }
      words.append(list);
      row.append(
        button(
          item.second ? "Try " + r.name : "Try this recipe",
          "sweet",
          () => again(r),
          "bake",
        ),
      );
      if (item.second) {
        const other = item.second;
        row.append(
          button(
            "Try " + (topic === 3 ? "with egg" : other.name),
            "sweet",
            () => again(other),
          ),
        );
      }
    }
    box.append(art, words, row);
    root.inert = true;
    scene.append(box);
    row.querySelector("button")!.focus();
  }
  function render() {
    const variant = selector.selectedIndex < 0 ? 0 : selector.selectedIndex;
    heading.textContent =
      topic === 0
        ? [
            "One Dough, Five Pans",
            "Cookie Shapes",
            "Five Ways to Cake",
            "Five Muffin Shapes",
          ][variant]
        : topic === 4 && variant === foods.length
          ? "Bread & Cake Race!"
          : titles[topic];
    const cards = examples(topic, variant, recipes);
    const n = Math.ceil(cards.length / 2);
    rows.replaceChildren();
    for (const items of [cards.slice(0, n), cards.slice(n)]) {
      const shelf = el("div", "experiment-row");
      for (const item of items) {
        const r = item.bake;
        const tile = button("", "experiment-card", () => detail(item, tile));
        const dish = el("span", "experiment-dish");
        if (item.second) {
          dish.append(picture(item.second));
          if (topic !== 4) dish.append(el("b", "", "→"));
        }
        const art = picture(r);
        if (item.locked) art.classList.add("undiscovered");
        dish.append(art);
        if (item.second && topic === 4) {
          for (const [i, side] of [item.second, r].entries()) {
            if (side.stage === "perfect")
              dish.children[i].append(el("b", "race-ready", "✓"));
          }
        }
        dish.setAttribute("aria-hidden", "true");
        const tag = el("span", "experiment-tag");
        if (item.icon) tag.append(ingredient(item.icon));
        const lines = el("span");
        lines.append(
          el(
            "strong",
            "",
            item.locked ? "Mystery " + title(r.food) : (item.label ?? r.name),
          ),
          el("small", "", item.clue),
        );
        tag.append(lines);
        if (
          topic === 4 &&
          (r.stage === "perfect" || item.second?.stage === "perfect")
        )
          tile.classList.add("golden");
        tile.append(dish, tag);
        shelf.append(tile);
      }
      rows.append(shelf);
    }
  }
  function open(i: number) {
    topic = i;
    [...nav.children].forEach((b, j) =>
      b.setAttribute("aria-pressed", String(j === i)),
    );
    selector.replaceChildren();
    selector.hidden = i !== 0 && i !== 4;
    if (!selector.hidden) {
      const options = i === 0 ? familyOrder : foods;
      for (const name of options)
        selector.append(el("option", "", title(name)));
      if (i === 4) selector.append(el("option", "", "Bread vs Cake"));
    }
    render();
  }
  selector.onchange = render;
  topics.forEach((name, i) => nav.append(button(name, "sweet", () => open(i))));
  open(0);
  home.focus();
}
