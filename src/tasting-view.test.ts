// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { record, tasting } from "./tasting";
import { fresh, toPan } from "./state";
import { paint } from "./decorate";
// The detailed masks and crumb count are tested against a drawing context in bites.test.ts.
vi.mock("./bites", () => ({
  plate: vi.fn(
    (
      ctx: CanvasRenderingContext2D,
      original: HTMLCanvasElement,
      fraction: number,
    ) => {
      if (fraction < 1) ctx.drawImage(original, 0, 0);
    },
  ),
}));
import { plate } from "./bites";
vi.mock("./decorate", () => ({ paint: vi.fn() }));
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});
it.each(["skip", "normal", "short", "system", "manual"])(
  "serves one decorated drawing three times and reveals the same verdict in %s mode",
  (mode) => {
    vi.useFakeTimers();
    if (mode === "system")
      vi.stubGlobal("matchMedia", () => ({ matches: true }));
    const ctx = {
      drawImage: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      beginPath: vi.fn(),
      ellipse: vi.fn(),
      arc: vi.fn(),
      clearRect: vi.fn(),
      fillRect: vi.fn(),
      stroke: vi.fn(),
      fill: vi.fn(),
    };
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
      ctx as unknown as CanvasRenderingContext2D,
    );
    const root = document.createElement("main"),
      done = vi.fn(),
      sound = vi.fn();
    const recipe = record(toPan({ ...fresh(), pan: "loaf", mix: { milk: 2 } }));
    const music = vi.fn();
    const stop = tasting(
      root,
      recipe,
      done,
      sound,
      mode === "manual" ? "manual" : mode === "short",
      music,
    );
    expect(root.querySelectorAll(".score-stand")).toHaveLength(3);
    expect(
      Array.from(root.querySelectorAll<HTMLElement>(".score-stand")).map(
        (stand) => stand.style.getPropertyValue("--arrival"),
      ),
    ).toEqual(["0ms", "220ms", "440ms"]);
    expect(paint).toHaveBeenCalledTimes(1);
    expect(plate).toHaveBeenCalledWith(
      ctx,
      expect.any(HTMLCanvasElement),
      0,
      true,
      recipe,
    );
    expect(root.querySelectorAll(".guest canvas")).toHaveLength(3);
    expect(
      new Set(ctx.drawImage.mock.calls.slice(0, 3).map((args) => args[0])).size,
    ).toBe(1);
    const button = root.querySelector("button")!;
    expect(root.querySelectorAll(".queasy-cheeks")).toHaveLength(2);
    expect(root.querySelector(".guest-2 .queasy-drop")).toBeNull();
    if (mode === "manual") {
      vi.advanceTimersByTime(5000);
      expect(root.querySelector(".scored")).toBeNull();
      expect(music).not.toHaveBeenCalled();
      button.click();
    }
    if (mode === "skip") button.click();
    if (mode === "normal") {
      vi.advanceTimersByTime(2239);
      expect(root.querySelectorAll(".reacted .queasy-cheeks")).toHaveLength(0);
      vi.advanceTimersByTime(180);
      expect(root.querySelectorAll(".reacted .queasy-cheeks")).toHaveLength(1);
      vi.advanceTimersByTime(780);
      expect(music.mock.calls).toEqual([["tasting"]]);
      vi.advanceTimersByTime(1);
    }
    expect(music.mock.calls).toEqual(
      mode === "short" || mode === "system" || mode === "manual"
        ? [["scores"]]
        : [["tasting"], ["scores"]],
    );
    expect(root.querySelector(".scored")).toBeTruthy();
    expect(root.querySelector(".guest-1 .bubble")?.textContent).toBe(
      "Really gross!",
    );
    expect(root.querySelectorAll(".reacted .queasy-mouth")).toHaveLength(2);
    expect(root.querySelector(".guest-2 .tucker-words")?.textContent).toBe(
      "More, please!",
    );
    expect(root.querySelectorAll(".guest-2 .thought-dot")).toHaveLength(3);
    expect(sound).toHaveBeenCalledWith("bark");
    expect(recipe.scores[2]).toBe(10);
    expect(plate).toHaveBeenCalledWith(
      ctx,
      expect.any(HTMLCanvasElement),
      1,
      true,
      recipe,
    );
    expect(root.querySelector(".tasting")?.classList.contains("instant")).toBe(
      mode !== "normal",
    );
    if (mode === "normal") {
      vi.advanceTimersByTime(900);
      expect(sound.mock.calls.filter(([kind]) => kind === "tap")).toHaveLength(
        3,
      );
    } else {
      expect(sound.mock.calls.filter(([kind]) => kind === "tap")).toHaveLength(
        0,
      );
    }
    expect(root.querySelector(".verdict")?.textContent).toMatch(/flour/);
    expect(button.textContent).toContain(recipe.total + "/30");
    expect(done).not.toHaveBeenCalled();
    button.click();
    stop();
    expect(done).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  },
);
