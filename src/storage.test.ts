// @vitest-environment jsdom
import { it, expect, vi, afterEach } from "vitest";
import { IDBFactory } from "fake-indexeddb";
import { importOriginal, loadGame } from "./storage";
afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});
it("handles malformed saves without losing a usable book", () => {
  localStorage.unicornlook = "{";
  localStorage.unicornbook = "[null,{}]";
  expect(importOriginal()).toMatchObject({ look: { d: 3 }, recipes: [] });
});
it("migrates old recipes, keeps old data, then uses saved changes", async () => {
  vi.stubGlobal("indexedDB", new IDBFactory());
  localStorage.unicornlook = '{"d":1}';
  localStorage.unicornbook = JSON.stringify([
    {
      food: 1,
      stage: 1,
      name: "Rolls",
      pic: "data:image/png;base64,xx",
      scores: [10, 10, 10],
      comments: ["a", "b", "c"],
      total: 30,
      ingredients: ["3 × Milk", "5 × Flour"],
    },
  ]);
  const fail = vi.fn(),
    game = await loadGame(fail);
  expect(game.profile.look.d).toBe(1);
  expect(game.profile.recipes[0]).toMatchObject({
    mix: { milk: 3, flour: 5 },
    food: "bread",
    stage: "perfect",
    pan: "loaf",
    total: 30,
  });
  game.profile.recipes[0].name = "Mini rolls";
  game.profile.music = false;
  game.save();
  game.close();
  const other = await loadGame(fail);
  expect(other.profile.recipes[0].name).toBe("Mini rolls");
  expect(other.profile.music).toBe(false);
  expect(localStorage.unicornbook).toContain("Rolls");
  expect(fail).not.toHaveBeenCalled();
  other.close();
});
it("allows play without persistent storage and reports save failures", async () => {
  vi.stubGlobal("indexedDB", undefined);
  const fail = vi.fn(),
    game = await loadGame(fail);
  game.profile.look.d = 2;
  const continued = vi.fn();
  expect(await game.save(continued)).toBe(false);
  expect(continued).not.toHaveBeenCalled();
  expect(fail).toHaveBeenCalled();
  expect(game.profile.look.d).toBe(2);
});
