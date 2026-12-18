// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Recipe } from "./state";
import { bookView } from "./book";
import { paint } from "./decorate";

vi.mock("./decorate", () => ({ paint: vi.fn() }));
const sample = (id: string): Recipe => ({
  id,
  name: `Bake ${id}`,
  food: "cake",
  stage: "perfect",
  disaster: null,
  magic: true,
  pan: "heart",
  mix: { flour: 4, eggs: 2, sugar: 1 },
  marks: [],
  scores: [10, 10, 10],
  comments: ["Lovely!", "Golden!", "Woof!"],
  total: 30,
});
afterEach(() => vi.restoreAllMocks());
function setup(recipes: Recipe[], index = 0) {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    {} as CanvasRenderingContext2D,
  );
  const root = document.createElement("main"),
    home = vi.fn(),
    again = vi.fn(),
    rename = vi.fn();
  bookView(root, recipes, index, home, again, rename);
  return { root, home, again, rename };
}
describe("recipe book", () => {
  it("provides an empty state and home navigation", () => {
    const { root, home } = setup([]);
    expect(root.textContent).toContain("Your first recipe belongs here");
    root.querySelector("button")!.click();
    expect(home).toHaveBeenCalledOnce();
  });
  it("shows the bake, ingredients, all scores, stage, pan and perfect star", () => {
    const r = sample("one");
    const { root } = setup([r]);
    expect(paint).toHaveBeenCalledWith(expect.anything(), r);
    expect(root.textContent).toContain("Golden");
    expect(root.textContent).toContain("Heart pan");
    expect(root.textContent).toContain("4 scoops of Flour");
    expect(root.textContent).toContain("2 eggs");
    expect(root.textContent).not.toContain("eggs Eggs");
    for (const s of [
      "Mom · 10/10",
      "Annie · 10/10",
      "Tucker · 10/10",
      "Lovely!",
      "Golden!",
      "Woof!",
      "30/30",
    ])
      expect(root.textContent).toContain(s);
    expect(root.querySelector(".recipe-book-total svg")).toBeTruthy();
    expect(
      root.querySelector<HTMLButtonElement>(".recipe-book-page-button")!
        .disabled,
    ).toBe(true);
  });
  it("browses, saves names before leaving and sends the selected recipe to callbacks", () => {
    const a = sample("one"),
      b = sample("two");
    const { root, rename, again, home } = setup([a, b]);
    const input = root.querySelector("input")!;
    input.value = "  Morning Cake  ";
    root
      .querySelectorAll<HTMLButtonElement>(".recipe-book-page-button")[1]
      .click();
    expect(rename).toHaveBeenCalledWith(a, "Morning Cake");
    expect(root.querySelector("input")!.value).toBe("Bake two");
    root.querySelector<HTMLButtonElement>(".recipe-book-again")!.click();
    expect(again).toHaveBeenCalledWith(b);
    root
      .querySelector<HTMLButtonElement>(".recipe-book-actions button")!
      .click();
    expect(home).toHaveBeenCalledOnce();
    root
      .querySelectorAll<HTMLButtonElement>(".recipe-book-page-button")[0]
      .click();
    expect(root.querySelector("input")!.value).toBe("Morning Cake");
  });
  it("renders legacy ingredients and safe pictures, with names as text", () => {
    const r = {
      ...sample("one"),
      name: "<img onerror=alert(1)>",
      legacyIngredients: ["2 × Flour"],
      pic: "data:image/png;base64,AAAA",
    };
    const { root } = setup([r]);
    expect(root.querySelector("input")!.value).toBe(r.name);
    expect(root.querySelectorAll("img")).toHaveLength(1);
    expect(root.textContent).toContain("2 × Flour");
    root.querySelector("img")!.dispatchEvent(new Event("error"));
    expect(root.querySelector("canvas")).toBeTruthy();
  });
  it("clamps indexes and rejects empty names and unsafe image sources", () => {
    const r = { ...sample("one"), pic: "javascript:alert(1)" };
    const { root, rename } = setup([r], 99);
    expect(root.querySelector("img")).toBeNull();
    const input = root.querySelector("input")!;
    input.value = "   ";
    root
      .querySelector("form")!
      .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    expect(rename).not.toHaveBeenCalled();
    expect(input.value).toBe("Bake one");
  });
});
it("confirms a name only after the storage transaction completes", () => {
  const { root, rename } = setup([sample("one")]);
  root.querySelector("input")!.value = "Galaxy Cookies";
  root
    .querySelector("form")!
    .dispatchEvent(new Event("submit", { cancelable: true }));
  expect(root.querySelector(".recipe-name-save")!.textContent).toBe("Saving…");
  rename.mock.calls[0][2]();
  expect(root.querySelector(".recipe-name-save")!.textContent).toBe("Saved!");
});
