import { requestReward } from "./requests";
import { trophies, type Trophy, type Prizes } from "./achievements";
import { wearableRewards } from "./avatar";
import { rewardIcon } from "./reward-art";
import { el, button, picture } from "./book-ui";
import { ingredient } from "./ingredients";
import type { Recipe } from "./state";
import "./trophies.css";

function medal(t: Trophy) {
  const badge = el("span", "medal medal-" + t.id);
  badge.setAttribute("aria-hidden", "true");
  if (t.id === "golden") badge.append(ingredient("pixieDust"));
  else if (t.id === "first") {
    badge.innerHTML =
      '<svg viewBox="0 0 60 60"><g transform="rotate(34 30 30)" stroke="#9a4c26" stroke-width="1.8"><path d="M27 21L26 50Q30 56 34 50L33 21" fill="#f19d46"/><ellipse cx="30" cy="18" rx="10" ry="13" fill="#ffbd6c"/><ellipse cx="30" cy="17" rx="6" ry="8" fill="#ce7132" stroke="#fa993d"/><path d="M22 17Q22 9 28 8M29 34V48" stroke="#fff2b7" fill="none" stroke-linecap="round"/></g></svg>';
  } else {
    const r = wearableRewards[t.id];
    badge.innerHTML = rewardIcon("badge-" + t.id, r.key, r.value);
  }
  return badge;
}

export function trophyShelf(
  root: HTMLElement,
  recipes: Recipe[],
  go: (route: string) => void,
) {
  const list = trophies(recipes);
  const scene = el("section", "trophy-room");
  const rack = el("div", "badge-rack");
  const note = el("section", "trophy-note");
  note.setAttribute("aria-live", "polite");
  const items = list.map((t, i) => {
    const item = button("", "award" + (t.earned ? " earned" : ""), () =>
      select(i),
    );
    const progress = el(
      "span",
      "award-count",
      t.earned ? "★ Earned" : t.count + " / " + t.target,
    );
    progress.style.setProperty("--progress", (100 * t.count) / t.target + "%");
    item.append(medal(t), el("b", "", t.name), progress);
    rack.append(item);
    return item;
  });
  function select(index: number) {
    const t = list[index];
    items.forEach((b, i) =>
      b.setAttribute("aria-pressed", String(i === index)),
    );
    const desc = el("div");
    desc.append(
      el("b", "", t.goal),
      el("p", "", (t.earned ? "You earned " : "Reward · ") + t.reward),
    );
    note.replaceChildren(desc);
    if (t.earned && t.id in wearableRewards)
      note.append(button("Dress Up", "sweet", () => go("wardrobe")));
    else if (t.earned && t.id === "golden")
      note.append(button("Pantry", "sweet", () => go("pantry")));
    else note.append(button("Recipe book", "sweet", () => go("book"), "star"));
  }
  scene.append(
    button("Kitchen", "sweet back", () => go("kitchen")),
    el("h2", "book-banner", "Trophy Shelf"),
    el(
      "span",
      "trophy-tally",
      list.filter((t) => t.earned).length + " / " + list.length + " earned",
    ),
    rack,
    note,
  );
  root.replaceChildren(scene);
  select(
    Math.max(
      0,
      list.findIndex((t) => !t.earned),
    ),
  );
}

export function celebration(
  root: HTMLElement,
  prizes: Prizes,
  recipe: Recipe,
  done: () => void,
) {
  const scene = el("section", "celebration prize");
  const panel = el("div", "celebration-panel");
  const heading = el(
    "h2",
    "book-banner",
    prizes.request
      ? prizes.request.request.name
      : prizes.secret
        ? "New discovery!"
        : prizes.badges.length === 1
          ? "New badge!"
          : "New badges!",
  );
  const group = el("div", "prize-group");
  if (prizes.request) group.append(requestReward(prizes.request));
  if (prizes.secret) {
    const box = el("div", "new-secret");
    box.append(picture(recipe), el("strong", "", recipe.name));
    group.append(box);
  }
  if (prizes.badges.length) {
    const list = el("div", "new-badges");
    for (const t of prizes.badges) {
      const row = el("div", "new-badge");
      const label = el("div");
      label.append(el("b", "", t.name), el("span", "", t.reward));
      row.append(medal(t), label);
      list.append(row);
    }
    group.append(list);
  }
  const hint = el(
    "p",
    "",
    "Find your badges on the Trophy Shelf in the kitchen.",
  );
  if (prizes.secret)
    hint.textContent = "Find your secret recipe in the Magical Collection.";
  if (prizes.request)
    hint.textContent =
      prizes.request.outcome === "retry"
        ? "Your request is still open. Bake again or choose Free play in Requests."
        : "See your stickers on the Requests board in the kitchen.";
  panel.append(heading, group, hint, button("Done", "sweet resume", done));
  scene.append(panel);
  root.replaceChildren(scene);
}
