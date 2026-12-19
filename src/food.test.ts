import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { drawFood, topPath, type FoodSpec } from './food';
import type { DiscoveryId } from './discoveries';

type Op = [string, ...number[]];
class TestPath {
  ops: Op[] = [];
  moveTo(...p: number[]) { this.ops.push(['moveTo', ...p]); }
  lineTo(...p: number[]) { this.ops.push(['lineTo', ...p]); }
  bezierCurveTo(...p: number[]) { this.ops.push(['bezierCurveTo', ...p]); }
  quadraticCurveTo(...p: number[]) { this.ops.push(['quadraticCurveTo', ...p]); }
  ellipse(x: number, y: number, a: number, b: number, rotation: number, start: number, end: number, ccw = false) {
    this.ops.push(['ellipse', x, y, a, b, rotation, start, end, Number(ccw)]);
  }
  closePath() { this.ops.push(['closePath']); }
  addPath(p: TestPath) { this.ops.push(...p.ops); }
}

function recordingContext() {
  const calls: string[] = [], colors = new Set<string>();
  let depth = 0, invalid = false;
  const check = (args: unknown[]) => {
    if (args.some(a => typeof a === 'number' && !Number.isFinite(a))) invalid = true;
  };
  const gradient = () => ({ addColorStop: (position: number) => { check([position]); } });
  const base: Record<string, unknown> = {
    save: () => { depth++; }, restore: () => { depth--; if (depth < 0) invalid = true; },
    createLinearGradient: (...args: unknown[]) => { check(args); return gradient(); },
    createRadialGradient: (...args: unknown[]) => { check(args); return gradient(); },
  };
  const ctx = new Proxy(base, {
    get(t, key: string) {
      if (key in t) return t[key];
      return (...args: unknown[]) => {
        calls.push(key); check(args);
        for (const a of args) if (a instanceof TestPath) {
          if (a.ops.some(op => op.slice(1).some(n => typeof n !== 'number' || !Number.isFinite(n)))) invalid = true;
        }
      };
    },
    set(t, key: string, value) {
      t[key] = value;
      if ((key === 'fillStyle' || key === 'strokeStyle') && typeof value === 'string') colors.add(value);
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, calls, colors, valid: () => !invalid && depth === 0 };
}

const base: FoodSpec = { food: 'cake', pan: 'round', stage: 'perfect', disaster: null, magic: false, mix: {} };
const foods: FoodSpec['food'][] = ['cake', 'bread', 'cookies', 'cupcakes', 'muffins'];
const pans: FoodSpec['pan'][] = ['round', 'heart', 'loaf', 'sheet', 'tin'];
const stages: FoodSpec['stage'][] = ['raw', 'rising', 'underbaked', 'perfect', 'overbaked', 'burnt'];
const disasters = ['Crater Cake', 'Balloon Bread', 'Cookie Puddle', 'Cupcake Volcanoes', 'Glitter Muffin'];

beforeEach(() => vi.stubGlobal('Path2D', TestPath));
afterEach(() => vi.unstubAllGlobals());

describe('food illustrations', () => {
  it('keeps the clipping contour deterministic and responds to pan and stage', () => {
    const path = (s: FoodSpec) => JSON.stringify((topPath(s) as unknown as TestPath).ops);
    expect(path(base)).toBe(path({ ...base, time: 99 }));
    expect(path(base)).not.toBe(path({ ...base, pan: 'heart' }));
    expect(path(base)).not.toBe(path({ ...base, stage: 'raw' }));
    expect(path({ ...base, food: 'bread', pan: 'sheet' })).not.toBe(path({ ...base, food: 'bread', pan: 'loaf' }));
  });

  it('provides holes in crater and volcano surfaces', () => {
    for (const [food, disaster] of [['cake', 'Crater Cake'], ['cupcakes', 'Cupcake Volcanoes']] as const) {
      const p = topPath({ ...base, food, disaster }) as unknown as TestPath;
      expect(p.ops.some(op => op[0] === 'ellipse' && op.at(-1) === 1)).toBe(true);
    }
  });

  it('lifts cake as the oven progresses through underbaked and rising', () => {
    const heights = ['raw', 'underbaked', 'rising', 'perfect'].map(stage => {
      const p = topPath({ ...base, stage: stage as FoodSpec['stage'] }) as unknown as TestPath;
      return p.ops.find(op => op[0] === 'ellipse')![2];
    });
    expect(heights).toEqual([...heights].sort((a, b) => b - a));
    expect(new Set(heights).size).toBe(4);
  });

  it('renders all foods, pans, stages, and disasters with finite coordinates and balanced state', () => {
    for (const food of foods) for (const pan of pans) for (const stage of stages) {
      const r = recordingContext();
      drawFood(r.ctx, { ...base, food, pan, stage, disaster: disasters[foods.indexOf(food)] });
      expect(r.valid(), food + '/' + pan + '/' + stage).toBe(true);
      expect(r.calls).toContain('fill');
      expect(r.calls).toContain('clip');
    }
  });

  it('uses magic ingredients and makes browning visibly distinct', () => {
    const plain = recordingContext(), magic = recordingContext(), burnt = recordingContext();
    drawFood(plain.ctx, base);
    drawFood(burnt.ctx, { ...base, stage: 'burnt' });
    drawFood(magic.ctx, { ...base, magic: true, mix: {
      rainbowMilk: 1, fairyButter: 1, dragonEggs: 1, rainbowDust: 1,
      unicornSugar: 1, moonFlour: 1, edibleStars: 1, pixieDust: 1,
    } });
    expect([...plain.colors]).not.toEqual([...burnt.colors]);
    expect(magic.colors.size).toBeGreaterThan(plain.colors.size);
    expect(magic.valid()).toBe(true);
  });

  it('draws the five discoveries with their own silhouettes and finishes', () => {
    const variants: [DiscoveryId, FoodSpec['food'], FoodSpec['mix']][] = [
      ['volcano', 'cake', { rainbowDust: 1, unicornSugar: 2 }],
      ['cloud', 'bread', { moonFlour: 4, marshmallows: 2 }],
      ['moonlight', 'cookies', { moonFlour: 3, edibleStars: 1 }],
      ['galaxy', 'cupcakes', { fairyButter: 4, rainbowDust: 1 }],
      ['treasure', 'muffins', { dragonEggs: 2, candy: 2 }],
    ];
    for (const [discovery, food, mix] of variants) {
      const s: FoodSpec = { ...base, food, mix, magic: true, discovery };
      const r = recordingContext();
      drawFood(r.ctx, s);
      expect(r.valid(), discovery).toBe(true);
      expect(r.calls).toContain('fill');
      const normal = recordingContext();
      drawFood(normal.ctx, { ...s, discovery: undefined });
      expect([r.calls, [...r.colors]], discovery).not.toEqual([normal.calls, [...normal.colors]]);
      if (discovery === 'cloud' || discovery === 'moonlight') {
        const path = (spec: FoodSpec) => JSON.stringify((topPath(spec) as unknown as TestPath).ops);
        expect(path(s)).not.toBe(path({ ...s, discovery: undefined }));
      }
    }
  });

  it('keeps disasters ahead of discoveries and shows extra butter spreading cookies', () => {
    const path = (spec: FoodSpec) => topPath(spec) as unknown as TestPath;
    const cookie: FoodSpec = { ...base, food: 'cookies', pan: 'round', mix: { flour: 3, butter: 2 } };
    const normal = path(cookie).ops.find(op => op[0] === 'ellipse')!;
    const spread = path({ ...cookie, mix: { flour: 3, butter: 4 } }).ops.find(op => op[0] === 'ellipse')!;
    expect(spread[3]).toBeGreaterThan(normal[3]);
    expect(spread[4]).toBeLessThan(normal[4]);
    const disaster = { ...cookie, disaster: 'Cookie Puddle' };
    expect(path({ ...disaster, discovery: 'moonlight' }).ops).toEqual(path(disaster).ops);
  });

  it('renders distinct mix-ins without changing the frosting contour', () => {
    const s: FoodSpec = { ...base, food: 'muffins', pan: 'tin' };
    const mixed = recordingContext(), plain = recordingContext();
    drawFood(mixed.ctx, { ...s, mix: { flour: 4, marshmallows: 2, candy: 2, sprinkles: 1, gummyWorms: 1 } });
    drawFood(plain.ctx, s);
    expect(mixed.colors.has('rgba(187,126,100,.48)')).toBe(true);
    expect(mixed.calls.length).toBeGreaterThan(plain.calls.length);
    expect((topPath(s) as unknown as TestPath).ops).toEqual(
      (topPath({ ...s, mix: { marshmallows: 2 } }) as unknown as TestPath).ops,
    );
  });
});
