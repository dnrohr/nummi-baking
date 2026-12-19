import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { plate } from "./bites";
import type { FoodSpec } from "./food";

class TestPath {
  ops: [string, ...number[]][] = [];
  moveTo(...v: number[]) { this.ops.push(["move", ...v]); }
  lineTo(...v: number[]) { this.ops.push(["line", ...v]); }
  bezierCurveTo(...v: number[]) { this.ops.push(["curve", ...v]); }
  quadraticCurveTo(...v: number[]) { this.ops.push(["quad", ...v]); }
  closePath() { this.ops.push(["close"]); }
}
function context() {
  const ops: { method: string; args: unknown[]; composite: unknown }[] = [];
  const props: Record<string, unknown> = {
    globalCompositeOperation: "source-over",
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const ctx = new Proxy(props, {
    get(t, k: string) {
      if (k in t) return t[k];
      return (...args: unknown[]) => ops.push({ method: k, args, composite: t.globalCompositeOperation });
    },
    set(t, k: string, v) { t[k] = v; return true; },
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, ops };
}
const canvas = {} as HTMLCanvasElement;
const spec: FoodSpec = {
  food: "cake", pan: "heart", stage: "perfect", magic: true,
  disaster: null, mix: { rainbowDust: 1, unicornSugar: 1 }, discovery: "volcano",
};
beforeEach(() => vi.stubGlobal("Path2D", TestPath));
afterEach(() => vi.unstubAllGlobals());

describe("serving bites", () => {
  it("keeps the whole original serving at the same scale before the first bite", () => {
    const { ctx, ops } = context();
    plate(ctx, canvas, 0, false, spec);
    expect(ops.map(o => o.method)).toEqual(["clearRect", "drawImage"]);
    expect(ops[1].args).toEqual([canvas, 0, 0]);
  });

  it("cuts scalloped bites from the entire composited serving and paints its exposed crumb", () => {
    const { ctx, ops } = context();
    plate(ctx, canvas, .5, false, spec);
    expect(ops.find(o => o.method === "drawImage")?.args).toEqual([canvas, 0, 0]);
    const cut = ops.find(o => o.method === "fill" && o.composite === "destination-out");
    expect(cut?.args[0]).toBeInstanceOf(TestPath);
    const mask = cut?.args[0] as TestPath;
    expect(mask.ops.filter(([op]) => op === "curve").length).toBeGreaterThan(5);
    expect(ops.some(o => o.method === "stroke" && o.composite === "source-atop")).toBe(true);
    expect(ops.filter(o => o.method === "ellipse").length).toBeGreaterThan(20);
    expect(ops.some(o => o.method === "translate")).toBe(true);
  });

  it("leaves exactly one crumb for Tucker and never resizes the food", () => {
    const { ctx, ops } = context();
    plate(ctx, canvas, 1, true, spec);
    expect(ops.some(o => o.method === "drawImage")).toBe(false);
    expect(ops.filter(o => o.method === "translate")).toHaveLength(1);
    expect(ops.filter(o => o.method === "fill" && o.args[0] instanceof TestPath)).toHaveLength(1);
    expect(ops.some(o => o.method === "scale")).toBe(false);
  });

  it("handles invalid or out-of-range fractions safely", () => {
    for (const f of [NaN, -1, 0]) {
      const { ctx, ops } = context(); plate(ctx, canvas, f, false);
      expect(ops.map(o => o.method)).toEqual(["clearRect", "drawImage"]);
    }
    const { ctx, ops } = context(); plate(ctx, canvas, 9, true);
    expect(ops.some(o => o.method === "drawImage")).toBe(false);
  });
});
