// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { oven } from "./oven";
import { drawFood } from "./food";
import { analyze, hints, judge } from "./engine";
import type { Creation } from "./state";

vi.mock("./food", () => ({ drawFood: vi.fn() }));
let root: HTMLElement;
let frames: Map<number, FrameRequestCallback>;
let id: number;
let stop: (() => void) | undefined;
const done = vi.fn(),
  sound = vi.fn();
const makeCreation = (): Creation => ({
  food: "cake",
  name: "Cake",
  pan: "round",
  stage: "raw",
  disaster: null,
  magic: false,
  mix: { ...hints.cake },
  marks: [],
});
function step(time: number) {
  const current = [...frames.values()];
  frames.clear();
  for (const callback of current) callback(time);
}

beforeEach(() => {
  root = document.createElement("main");
  document.body.append(root);
  frames = new Map();
  id = 0;
  vi.stubGlobal(
    "Path2D",
    class {
      addPath() {}
      ellipse() {}
      moveTo() {}
      bezierCurveTo() {}
      closePath() {}
    },
  );
  vi.stubGlobal("requestAnimationFrame", (fn: FrameRequestCallback) => {
    frames.set(++id, fn);
    return id;
  });
  vi.stubGlobal("cancelAnimationFrame", (key: number) => {
    frames.delete(key);
  });
  const gradient = { addColorStop: vi.fn() };
  const ctx = new Proxy(
    {},
    {
      get: (target, key) =>
        key === "createLinearGradient" || key === "createRadialGradient"
          ? () => gradient
          : (Reflect.get(target, key) ?? vi.fn()),
      set: (target, key, value) => Reflect.set(target, key, value),
    },
  ) as CanvasRenderingContext2D;
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx);
  done.mockClear();
  sound.mockClear();
  vi.mocked(drawFood).mockClear();
});
afterEach(() => {
  stop?.();
  stop = undefined;
  root.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("oven", () => {
  it("resumes the same cake twice, counting only time in the oven", () => {
    const c = makeCreation();
    const takeOut = () =>
      root.querySelector<HTMLButtonElement>(".oven-takeout")!.click();
    stop = oven(root, c, done, sound).stop;
    step(0);
    step(6000);
    takeOut();
    expect(c.stage).toBe("underbaked");
    stop = oven(root, c, done, sound).stop;
    expect(root.querySelector("[role=status]")?.textContent).toBe("Baking");
    step(56000);
    step(70000);
    takeOut();
    expect(c).toMatchObject({ stage: "perfect", seconds: 20 });
    expect(judge(c.mix, c.pan, c.stage, false).total).toBe(30);
    stop = oven(root, c, done, sound).stop;
    step(93000);
    step(104000);
    takeOut();
    expect(c).toMatchObject({ stage: "burnt", seconds: 31 });
    expect(sound.mock.calls.filter(([name]) => name === "ding")).toHaveLength(
      1,
    );
    expect(frames.size).toBe(0);
  });

  it("loses a magical name and picture after a golden bake goes back too long", () => {
    const c = makeCreation();
    c.mix = { ...c.mix, sugar: 0, unicornSugar: 4, rainbowDust: 1 };
    stop = oven(root, c, done, sound).stop;
    step(0);
    step(20000);
    root.querySelector<HTMLButtonElement>(".oven-takeout")!.click();
    expect(c.discovery).toBe("volcano");
    stop = oven(root, c, done, sound).stop;
    step(24000);
    expect(drawFood).toHaveBeenLastCalledWith(
      expect.anything(),
      expect.objectContaining({ discovery: "volcano" }),
    );
    step(30000);
    root.querySelector<HTMLButtonElement>(".oven-takeout")!.click();
    expect(c.discovery).toBeUndefined();
    expect(c.name).toBe(analyze(c.mix, c.pan).name);
    expect(c.stage).toBe("overbaked");
  });
  it("updates the food and live stage through baking without a countdown", () => {
    const creation = makeCreation();
    const screen = oven(root, creation, done, sound);
    stop = screen.stop;
    expect(root.querySelector("[role=status]")?.textContent).toBe("Warming up");
    step(0);
    step(4000);
    expect(creation.stage).toBe("underbaked");
    step(11000);
    expect(creation.stage).toBe("rising");
    step(16000);
    expect(creation.stage).toBe("perfect");
    expect(root.querySelector("[role=status]")?.textContent).toBe(
      "Golden and ready",
    );
    expect(sound).toHaveBeenCalledWith("ding");
    expect(drawFood).toHaveBeenLastCalledWith(
      expect.anything(),
      expect.objectContaining({ stage: "perfect", food: "cake" }),
    );
    step(25000);
    expect(creation.stage).toBe("overbaked");
    step(31000);
    expect(creation.stage).toBe("burnt");
    expect(root.textContent).not.toMatch(/\d+\s*(seconds|sec|s)\b/i);
  });

  it("takes out food at any time and cleans up once", () => {
    const creation = makeCreation();
    const screen = oven(root, creation, done, sound);
    stop = screen.stop;
    step(0);
    step(4500);
    const button = root.querySelector<HTMLButtonElement>(".oven-takeout")!;
    button.click();
    button.click();
    expect(creation.stage).toBe("underbaked");
    expect(done).toHaveBeenCalledTimes(1);
    expect(root.querySelector(".oven-scene")).toBeNull();
    expect(frames.size).toBe(0);
  });

  it("freezes while paused and resumes without counting paused time", () => {
    const creation = makeCreation();
    const screen = oven(root, creation, done, sound);
    stop = screen.stop;
    step(0);
    step(4000);
    expect(creation.stage).toBe("underbaked");
    screen.pause(true);
    expect(frames.size).toBe(0);
    screen.pause(false);
    step(90000);
    expect(creation.stage).toBe("underbaked");
    step(97000);
    expect(creation.stage).toBe("rising");
    root.querySelector<HTMLButtonElement>(".oven-takeout")!.click();
    expect(creation.seconds).toBe(11);
  });

  it("pauses for blur and visibility and respects a manual pause", () => {
    const creation = makeCreation();
    const screen = oven(root, creation, done, sound);
    stop = screen.stop;
    step(0);
    step(4000);
    window.dispatchEvent(new Event("blur"));
    expect(frames.size).toBe(0);
    window.dispatchEvent(new Event("focus"));
    expect(frames.size).toBe(1);
    step(80000);
    expect(creation.stage).toBe("underbaked");
    const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    document.dispatchEvent(new Event("visibilitychange"));
    expect(frames.size).toBe(0);
    screen.pause(true);
    hidden.mockReturnValue(false);
    document.dispatchEvent(new Event("visibilitychange"));
    expect(frames.size).toBe(0);
    screen.pause(false);
    expect(frames.size).toBe(1);
    screen.stop();
    window.dispatchEvent(new Event("focus"));
    expect(frames.size).toBe(0);
    expect(done).not.toHaveBeenCalled();
  });
});

it("plays the disaster cue once and preserves early removal time", () => {
  const c = { ...makeCreation(), disaster: "Crater Cake" };
  stop = oven(root, c, done, sound).stop;
  step(0);
  step(10600);
  step(13200);
  step(13400);
  expect(sound.mock.calls.filter(([name]) => name === "plop")).toHaveLength(1);
  root.querySelector<HTMLButtonElement>(".oven-takeout")!.click();
  expect(c.seconds).toBeCloseTo(13.4);
  expect(c.stage).toBe("rising");
  stop = oven(root, c, done, sound).stop;
  step(17000);
  step(18100);
  expect(sound.mock.calls.filter(([name]) => name === "plop")).toHaveLength(1);
});
it("suppresses dramatic motion and extra audio with short animations", () => {
  root.classList.add("reduced");
  const c = { ...makeCreation(), disaster: "Crater Cake" };
  stop = oven(root, c, done, sound).stop;
  step(0);
  step(13400);
  expect(sound).not.toHaveBeenCalledWith("plop");
  expect(drawFood).toHaveBeenLastCalledWith(
    expect.anything(),
    expect.objectContaining({ disaster: "Crater Cake", stage: "rising" }),
  );
});
