import { button, el, picture } from "./book-ui";
import { placeTreat, type Slots } from "./display";
import type { Recipe } from "./state";
import "./window.css";

const positions = ["Left", "Middle", "Right"];

export function shopWindow(
  root: HTMLElement,
  recipes: Recipe[],
  slots: Slots,
  choice: Recipe | undefined,
  save: (next: Slots) => Promise<void>,
  book: (r?: Recipe) => void,
  kitchen: () => void,
) {
  const bakery = el("section", "shop-window");
  const lineup = el("div", "stands");
  const actions = el("div", "shop-actions");
  const title = el("h2", "book-banner", "Bakery Window");
  const find = (id: string | null) => recipes.find((r) => r.id === id);
  const back = button("Kitchen", "sweet back", kitchen);
  const browse = button("Recipe book", "sweet shop-book", () => book(choice));
  bakery.append(back, title, browse, lineup, actions);
  root.replaceChildren(bakery);
  let selected = choice;
  let editing = false;
  let preview: Slots | undefined;
  function action(text: string, ...buttons: HTMLButtonElement[]) {
    const label = el("span", "window-help", text);
    label.setAttribute("role", "status");
    actions.replaceChildren(label, ...buttons);
  }
  function cancel() {
    selected = undefined;
    preview = undefined;
    editing = false;
    render();
  }
  function confirm(index: number, id: string | null) {
    preview = placeTreat(slots, id, index);
    render();
    const old = find(slots[index]);
    const change = !id
      ? "Remove"
      : slots.includes(id)
        ? old
          ? "Swap"
          : "Move"
        : old
          ? "Replace"
          : "Display";
    const message =
      change === "Remove"
        ? "Remove " + old?.name + " from the window?"
        : change === "Replace"
          ? "Replace " + old?.name + "?"
          : "Like this preview?";
    action(
      message,
      button("Cancel", "sweet", cancel),
      button(change, "sweet resume", async () => {
        slots = preview!;
        bakery.inert = true;
        await save(slots);
        bakery.inert = false;
        cancel();
      }),
    );
  }
  function render() {
    lineup.replaceChildren();
    (preview ?? slots).forEach((id, i) => {
      const recipe = find(id);
      const label = positions[i] + " stand";
      const stand = button("", "stand", () => {
        if (selected) confirm(i, selected.id);
        else if (editing && recipe) {
          selected = recipe;
          render();
        } else book(recipe);
      });
      stand.setAttribute(
        "aria-label",
        label + " · " + (recipe?.name ?? "Empty"),
      );
      stand.disabled =
        !!preview ||
        !!(editing && !selected && !recipe) ||
        !!(selected && id === selected.id);
      if (preview && slots[i] !== id) stand.classList.add("preview");
      stand.append(el("span", "pedestal"), el("span", "plate"));
      if (recipe) {
        stand.dataset.food = recipe.food;
        stand.append(picture(recipe));
      } else {
        stand.append(el("span", "empty-stand", preview ? "" : "＋"));
      }
      const card = el("span", "name-card", recipe?.name ?? positions[i]);
      card.classList.toggle("long", !!recipe && recipe.name.length > 16);
      stand.append(card);
      lineup.append(stand);
    });
    if (preview) return;
    if (selected) {
      const at = slots.indexOf(selected.id);
      const controls = [button("Cancel", "sweet", cancel)];
      if (at >= 0)
        controls.unshift(button("Remove", "sweet", () => confirm(at, null)));
      action("Choose a stand for " + selected.name, ...controls);
    } else if (editing)
      action(
        "Pick a treat to move or remove.",
        button("Cancel", "sweet", cancel),
      );
    else if (slots.some(Boolean))
      action(
        "Tap a treat to see its recipe.",
        button("Rearrange", "sweet", () => {
          editing = true;
          render();
        }),
      );
    else
      action(
        recipes.length
          ? "Choose Display in Window in your recipe book."
          : "Bake your first treat to fill the window.",
        button(
          recipes.length ? "Choose a treat" : "Back to kitchen",
          "sweet resume",
          recipes.length ? () => book() : kitchen,
        ),
      );
  }
  render();
}
