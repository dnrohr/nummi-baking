// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { counter, stirDelta } from "./counter";
import { fresh } from "./state";
import { hints, measures } from "./engine";

let root: HTMLElement;
let cleanup: (() => void) | undefined;
let frames: FrameRequestCallback[];
const go = vi.fn(),
  sound = vi.fn();

beforeEach(() => {
  root = document.createElement("main");
  document.body.append(root);
  frames = [];
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    frames.push(callback);
    return frames.length;
  });
  vi.stubGlobal("cancelAnimationFrame", vi.fn());
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  go.mockClear();
  sound.mockClear();
});
afterEach(() => {
  cleanup?.();
  cleanup = undefined;
  root.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
function click(label: string) {
  const buttons = [...root.querySelectorAll("button")];
  const found = buttons.find(
    (b) => b.getAttribute("aria-label") === label || b.textContent === label,
  );
  if (!found) throw Error("Button not found: " + label);
  found.click();
}

describe("mixing station", () => {
  it("guides an empty bowl and opens the ingredient shelves", () => {
    const batch = fresh();
    cleanup = counter(root, batch, go, sound);
    expect(root.textContent).toMatch(/Visit the fridge or pantry/);
    expect(root.querySelector<HTMLButtonElement>(".ms-next")?.disabled).toBe(
      true,
    );
    click("Fridge");
    click("Pantry");
    click("Back to kitchen");
    expect(go.mock.calls.map(([route]) => route)).toEqual([
      "fridge",
      "pantry",
      "kitchen",
    ]);
  });

  it("adds and removes scoops, resets stirring on changes, and undoes actions", () => {
    const batch = fresh();
    batch.selected = ["flour", "eggs"];
    cleanup = counter(root, batch, go, sound);
    click("Add Flour");
    click("Add Eggs");
    expect(batch.mix).toEqual({ flour: 1, eggs: 1 });
    click("Tap to stir");
    expect(batch.progress).toBe(25);
    click("Add one Flour");
    expect(batch.progress).toBe(0);
    expect(batch.mix.flour).toBe(2);
    click("Undo");
    expect(batch.mix.flour).toBe(1);
    click("Remove one Eggs");
    expect(batch.mix.eggs).toBeUndefined();
    click("Undo");
    expect(batch.mix.eggs).toBe(1);
    expect(sound).toHaveBeenCalledWith("pop");
  });

  it("offers a keyboard-friendly stir, tool selection and pan navigation", () => {
    const batch = fresh();
    batch.selected = ["flour"];
    batch.tool = "Blender";
    cleanup = counter(root, batch, go, sound);
    click("Add Flour");
    click("Tool: Blender · Change");
    expect(go).toHaveBeenCalledWith("equipment");
    click("Stir the bowl");
    expect(batch.progress).toBe(100);
    expect(
      root.querySelector("[role=progressbar]")?.getAttribute("aria-valuenow"),
    ).toBe("100");
    click("Pick a pan");
    expect(go).toHaveBeenCalledWith("pans");
    click("Stir the bowl");
    expect(batch.progress).toBe(100);
  });

  it("shows guide amounts, routes to hints, and retains the bowl on return", () => {
    const batch = fresh(hints.bread);
    batch.mix = { flour: 2 };
    batch.progress = 40;
    cleanup = counter(root, batch, go, sound);
    expect(root.textContent).toContain("2/5 Flour");
    expect(root.textContent).toContain("0/3 Milk");
    click("Hints");
    expect(go).toHaveBeenCalledWith("hints");
    cleanup();
    cleanup = undefined;
    expect(root.children.length).toBe(0);
    cleanup = counter(root, batch, go, sound);
    expect(
      root.querySelector("[role=progressbar]")?.getAttribute("aria-valuenow"),
    ).toBe("40");
  });

  it("handles the illustrated ingredient effects and mixed textures in a canvas", () => {
    const gradient = { addColorStop: vi.fn() };
    const ctx = new Proxy(
      {},
      {
        get: (target, key) =>
          key === "createRadialGradient"
            ? () => gradient
            : (Reflect.get(target, key) ?? vi.fn()),
        set: (target, key, value) => Reflect.set(target, key, value),
      },
    ) as CanvasRenderingContext2D;
    vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue(ctx);
    const batch = fresh();
    batch.selected = Object.keys(measures);
    cleanup = counter(root, batch, go, sound);
    for (const id of [
      "eggs",
      "milk",
      "butter",
      "flour",
      "gummyWorms",
      "rainbowMilk",
      "pixieDust",
    ]) {
      click(
        "Add " +
          id
            .replace(/^./, (c) => c.toUpperCase())
            .replace(/[A-Z]/g, (c, i) => (i ? " " + c : c)),
      );
    }
    expect(frames.length).toBeGreaterThan(0);
    expect(() => frames[0](performance.now() + 350)).not.toThrow();
    batch.progress = 90;
    if (frames.length > 1)
      expect(() => frames[1](performance.now() + 500)).not.toThrow();
  });

  it("draws a distinct moving utensil for each selected tool", () => {
    const signatures = new Set<string>();
    const gradient = { addColorStop: vi.fn() };
    vi.spyOn(performance, "now").mockReturnValue(1000);
    for (const tool of [
      "Whisk",
      "Wooden Spoon",
      "Mixer",
      "Spatula",
      "Blender",
    ]) {
      const calls: unknown[] = [];
      const ctx = new Proxy(
        {},
        {
          get: (target, key) => {
            if (
              key === "createRadialGradient" ||
              key === "createLinearGradient"
            )
              return () => gradient;
            return (
              Reflect.get(target, key) ??
              ((...args: unknown[]) => calls.push([key, ...args]))
            );
          },
          set: (target, key, value) => Reflect.set(target, key, value),
        },
      ) as CanvasRenderingContext2D;
      vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue(ctx);
      const batch = fresh();
      batch.mix = { flour: 2, milk: 1 };
      batch.tool = tool;
      frames = [];
      cleanup = counter(root, batch, go, sound);
      click("Tap to stir");
      frames.shift()!(1000);
      const canvas = root.querySelector("canvas")!;
      expect(canvas.dataset.stirringTool).toBe(tool);
      signatures.add(JSON.stringify(calls));
      calls.length = 0;
      frames.shift()!(1200);
      expect(canvas.dataset.stirringTool).toBe(tool);
      expect(calls.length).toBeGreaterThan(0);
      frames.shift()!(1800);
      expect(canvas.dataset.stirringTool).toBeUndefined();
      cleanup();
      cleanup = undefined;
    }
    expect(signatures.size).toBe(5);
  });

  it("wraps circular stir movement across the angle boundary", () => {
    expect(stirDelta(Math.PI - 0.1, -Math.PI + 0.1)).toBeCloseTo(0.2);
    expect(stirDelta(-Math.PI + 0.1, Math.PI - 0.1)).toBeCloseTo(0.2);
    expect(stirDelta(0, 1)).toBe(1);
  });
});
