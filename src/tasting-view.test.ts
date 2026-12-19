// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { record, tasting } from "./tasting";
import { fresh, toPan } from "./state";
import { paint } from "./decorate";
vi.mock("./decorate", () => ({ paint: vi.fn() }));
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.clearAllMocks();
});
it.each(["skip", "normal", "short"])(
  "serves one decorated drawing three times and reveals the same verdict in %s mode",
  (mode) => {
    vi.useFakeTimers();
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
    const stop = tasting(root, recipe, done, sound, mode === "short");
    expect(paint).toHaveBeenCalledTimes(1);
    expect(root.querySelectorAll(".guest canvas")).toHaveLength(3);
    expect(
      new Set(ctx.drawImage.mock.calls.slice(0, 3).map((args) => args[0])).size,
    ).toBe(1);
    const button = root.querySelector("button")!;
    if (mode === "skip") button.click();
    if (mode === "normal") vi.advanceTimersByTime(3400);
    expect(root.querySelector(".scored")).toBeTruthy();
    expect(root.querySelector(".guest-1 .bubble")?.textContent).toBe(
      "Really gross!",
    );
    expect(root.querySelector(".guest-2 .tucker-words")?.textContent).toBe("More, please!");
    expect(root.querySelectorAll(".guest-2 .thought-dot")).toHaveLength(3);
    expect(sound).toHaveBeenCalledWith("bark");
    expect(recipe.scores[2]).toBe(10);
    expect(root.querySelector(".verdict")?.textContent).toMatch(/flour/);
    expect(button.textContent).toContain(recipe.total + "/30");
    expect(done).not.toHaveBeenCalled();
    button.click();
    stop();
    expect(done).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  },
);
