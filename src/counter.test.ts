// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { counter, stirDelta } from "./counter";
import { fresh } from "./state";
import { hints, measures } from "./engine";
import {
  drawContents,
  hasLanded,
  type Flight,
  type Portion,
} from "./counter-ingredients";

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
    click("Remove one Egg");
    expect(batch.mix.eggs).toBeUndefined();
    click("Undo");
    expect(batch.mix.eggs).toBe(1);
    expect(sound).toHaveBeenCalledWith("pop");
  });

  it("labels single eggs correctly as the player adds and removes measures", () => {
    const batch = fresh();
    batch.selected = ["eggs", "dragonEggs"];
    cleanup = counter(root, batch, go, sound);
    for (const egg of ["Egg", "Dragon Egg"]) {
      click("Add " + egg + "s");
      const labels = () =>
        [...root.querySelectorAll(".ms-row-name")].map((el) => el.textContent);
      expect(labels()).toContain("1 " + egg);
      click("Add one " + egg);
      expect(labels()).toContain("2 " + egg + "s");
      click("Remove one " + egg);
      expect(labels()).toContain("1 " + egg);
    }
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
          key === "createRadialGradient" || key === "createLinearGradient"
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

  it("keeps each measure out of the bowl until it lands, and cancels undone flights", () => {
    vi.spyOn(performance, "now").mockReturnValue(1000);
    const gradient = { addColorStop: vi.fn() };
    const ctx = new Proxy(
      {},
      {
        get: (target, key) =>
          key === "createRadialGradient" || key === "createLinearGradient"
            ? () => gradient
            : (Reflect.get(target, key) ?? vi.fn()),
        set: (target, key, value) => Reflect.set(target, key, value),
      },
    ) as CanvasRenderingContext2D;
    vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue(ctx);
    const batch = fresh();
    batch.selected = ["flour", "eggs"];
    cleanup = counter(root, batch, go, sound);
    click("Add Flour");
    click("Add Eggs");
    click("Add Flour");
    expect(batch.mix).toEqual({ flour: 2, eggs: 1 });
    click("Undo");
    expect(batch.mix).toEqual({ flour: 1, eggs: 1 });
    frames.shift()!(1200);
    const bowl = root.querySelector<HTMLCanvasElement>(".ms-canvas")!;
    const flight = root.querySelector<HTMLCanvasElement>(".ms-flight")!;
    expect(bowl.dataset.landedCount).toBe("0");
    expect(flight.dataset.activeFlights).toBe("2");
    frames.shift()!(1496);
    expect(bowl.dataset.landedCount).toBe("2");
    frames.shift()!(1620);
    expect(flight.dataset.activeFlights).toBe("0");
  });

  it("blends progressively when stirring during a pour", () => {
    vi.spyOn(performance, "now").mockReturnValue(1000);
    const gradient = { addColorStop: vi.fn() };
    const radial = vi.fn(() => gradient);
    const ctx = new Proxy(
      {},
      {
        get: (target, key) =>
          key === "createRadialGradient"
            ? radial
            : key === "createLinearGradient"
              ? () => gradient
              : (Reflect.get(target, key) ?? vi.fn()),
        set: (target, key, value) => Reflect.set(target, key, value),
      },
    ) as CanvasRenderingContext2D;
    vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue(ctx);
    const batch = fresh();
    batch.selected = ["flour"];
    cleanup = counter(root, batch, go, sound);
    click("Add Flour");
    click("Tap to stir");
    expect(batch.progress).toBe(25);
    frames.shift()!(1200);
    expect(radial).not.toHaveBeenCalled();
    frames.shift()!(1500);
    expect(radial).toHaveBeenCalled();
    expect(frames.length).toBeGreaterThan(0);
  });

  it("shows a later measure even after six earlier ones were blended", () => {
    const translate = vi.fn(),
      gradient = { addColorStop: vi.fn() };
    const ctx = new Proxy(
      {},
      {
        get: (target, key) =>
          key === "translate"
            ? translate
            : key === "createRadialGradient"
              ? () => gradient
              : (Reflect.get(target, key) ?? vi.fn()),
        set: (target, key, value) => Reflect.set(target, key, value),
      },
    ) as CanvasRenderingContext2D;
    const portions: Portion[] = Array.from({ length: 7 }, (_, slot) => ({
      id: "flour",
      slot,
      blend: slot < 6 ? 1 : 0,
      target: slot < 6 ? 1 : 0,
    }));
    drawContents(ctx, portions, "round", 1000);
    // One translation is for the blended dough, the other for the new flour.
    expect(translate).toHaveBeenCalledTimes(2);
  });

  it("uses the same landing point for normal and short animations", () => {
    const flight: Flight = {
      id: "eggs",
      start: 1000,
      duration: 620,
      origin: { x: 140, y: 200 },
    };
    expect(hasLanded(flight, 1495)).toBe(false);
    expect(hasLanded(flight, 1496)).toBe(true);
    const short = { ...flight, duration: 280 };
    expect(hasLanded(short, 1223)).toBe(false);
    expect(hasLanded(short, 1224)).toBe(true);
  });

  it("keeps shelf position and keyboard focus while adding repeatedly", () => {
    const batch = fresh();
    batch.selected = ["flour", "eggs", "sugar"];
    cleanup = counter(root, batch, go, sound);
    root.querySelector<HTMLElement>(".ms-tiles")!.scrollTop = 90;
    root.querySelector<HTMLButtonElement>('[aria-label="Add Sugar"]')!.focus();
    click("Add Sugar");
    expect(root.querySelector<HTMLElement>(".ms-tiles")!.scrollTop).toBe(90);
    expect(document.activeElement?.getAttribute("aria-label")).toBe(
      "Add Sugar",
    );
    click("Add Sugar");
    expect(batch.mix.sugar).toBe(2);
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

it("undo restores a fully blended batch after adding milk and visiting the kitchen", () => {
  const batch = fresh();
  batch.selected = ["flour", "milk"];
  batch.tool = "Blender";
  cleanup = counter(root, batch, go, sound);
  click("Add Flour");
  click("Tap to stir");
  click("Add Milk");
  expect(batch.progress).toBe(0);
  cleanup();
  cleanup = counter(root, batch, go, sound);
  click("Undo");
  expect(batch.progress).toBe(100);
  expect(root.textContent).toContain("Dry crumbs");
  expect(batch.mix).toEqual({ flour: 1 });
});
