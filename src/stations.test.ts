// @vitest-environment jsdom
import { it, expect, vi } from "vitest";
import { fresh } from "./state";
import { cover, shelf, cupboard, kitchen } from "./stations";
import { defaultLook } from "./avatar";
it("retains the original two cover controls and kitchen access", () => {
  const root = document.createElement("main"),
    go = vi.fn();
  cover(root, go);
  expect(root.style.backgroundImage).toContain("home.png");
  root.querySelectorAll("button").forEach((b) => b.click());
  expect(go.mock.calls).toEqual([["wardrobe"], ["kitchen"]]);
  kitchen(root, fresh(), defaultLook, go);
  expect(root.querySelector(".baker-avatar")).toBeTruthy();
  root.querySelector<HTMLButtonElement>(".counter")!.click();
  expect(go).toHaveBeenLastCalledWith("counter");
});
it("selects without adding and shows Pixie Dust only after unlocking", () => {
  const root = document.createElement("main"),
    batch = fresh();
  cupboard(root, batch, vi.fn(), true, false, vi.fn());
  const eggs = root.querySelector<HTMLButtonElement>(".jar")!;
  eggs.click();
  expect(batch.selected).toEqual(["eggs"]);
  expect(batch.mix).toEqual({});
  eggs.click();
  expect(batch.selected).toEqual([]);
  cupboard(root, batch, vi.fn(), false, false, vi.fn());
  expect(root.querySelectorAll(".jar")).toHaveLength(14);
  cupboard(root, batch, vi.fn(), false, true, vi.fn());
  expect(root.querySelectorAll(".jar")).toHaveLength(15);
});
it("chooses every pan and appliance", () => {
  const batch = fresh(),
    go = vi.fn();
  for (const pan of [true, false]) {
    const root = document.createElement("main");
    shelf(root, batch, go, pan);
    const choices = Array.from(root.querySelectorAll("button"))
      .slice(1)
      .map((b) => {
        b.click();
        return pan ? batch.pan : batch.tool;
      });
    expect(choices).toEqual(
      pan
        ? ["round", "heart", "loaf", "sheet", "tin"]
        : ["Mixer", "Whisk", "Wooden Spoon", "Spatula", "Blender"],
    );
  }
});
