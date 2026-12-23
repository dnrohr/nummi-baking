/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { decorate, paint } from './decorate';
import type { Creation } from './state';

class FakePath {
  moveTo() {} lineTo() {} bezierCurveTo() {} quadraticCurveTo() {}
  ellipse() {} closePath() {} addPath() {}
}
const context = () => new Proxy<Record<string, unknown>>({
  isPointInPath: () => true,
  createLinearGradient: () => ({ addColorStop() {} }),
  createRadialGradient: () => ({ addColorStop() {} }),
}, {
  get(t, k: string) { return k in t ? t[k] : () => {}; },
  set(t, k: string, v) { t[k] = v; return true; },
}) as unknown as CanvasRenderingContext2D;
const sample = (): Creation => ({
  food: 'cake', pan: 'heart', stage: 'perfect', disaster: null,
  magic: false, mix: { flour: 4 }, name: 'Heart Cake', marks: [],
});
function pointer(canvas: HTMLCanvasElement, type: string, x: number, y: number) {
  const e = new MouseEvent(type, { clientX: x, clientY: y, button: 0, bubbles: true, cancelable: true });
  Object.defineProperties(e, { pointerId: { value: 1 }, pointerType: { value: 'mouse' } });
  canvas.dispatchEvent(e);
}
let ctx: CanvasRenderingContext2D;
beforeEach(() => {
  vi.stubGlobal('Path2D', FakePath); ctx = context();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx as never);
  vi.spyOn(HTMLCanvasElement.prototype, 'getBoundingClientRect').mockReturnValue({
    x: 0, y: 0, left: 0, top: 0, right: 600, bottom: 400, width: 600, height: 400,
    toJSON() {},
  });
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); document.body.replaceChildren(); });

describe('decoration workspace', () => {
  it('paints all supported brushes and preserves their coordinates', () => {
    const c = sample();
    c.marks = Array.from({ length: 13 }, (_, brush) => ({ brush, points: [[200, 180], [220, 190]] }));
    expect(() => paint(ctx, c)).not.toThrow();
    expect(c.marks[12].points).toEqual([[200, 180], [220, 190]]);
  });

  it('blocks oven returns for burnt food and while a topper or frosting remains', () => {
    const root = document.createElement('div'), c = sample(), again = vi.fn();
    document.body.append(root);
    const cleanup = decorate(root, c, vi.fn(), vi.fn(), again);
    const back = () => root.querySelector<HTMLButtonElement>('.decorate-oven button')!;
    const tap = (label: string) => root.querySelector<HTMLButtonElement>('button[aria-label="' + label + '"]')!.click();
    const canvas = root.querySelector('canvas')!;
    expect(back().disabled).toBe(false);
    for (const label of ['Pink', 'Gem']) {
      tap(label);
      pointer(canvas, 'pointerdown', 200, 160);
      expect(back().disabled).toBe(true);
      pointer(canvas, 'pointerup', 200, 160);
      back().click();
      expect(again).not.toHaveBeenCalled();
      tap('Undo');
      expect(back().disabled).toBe(false);
      tap('Redo');
      expect(back().disabled).toBe(true);
      tap('Clear all decorations');
      expect(back().disabled).toBe(false);
    }
    back().click();
    expect(again).toHaveBeenCalledOnce();
    cleanup();
    c.stage = 'burnt';
    const finish = decorate(root, c, vi.fn(), vi.fn(), again);
    expect(back().disabled).toBe(true);
    finish();
  });

  it('draws, moves, removes, undoes, redoes and clears in place', () => {
    const root = document.createElement('div'); document.body.append(root);
    const c = sample(), original = c.marks, done = vi.fn(), sound = vi.fn();
    const cleanup = decorate(root, c, done, sound);
    const button = (label: string) => root.querySelector<HTMLButtonElement>('button[aria-label="' + label + '"]')!;
    const canvas = root.querySelector('canvas')!;
    expect(root.querySelectorAll('.decorate-swatch').length).toBe(13);
    expect(button('Undo').disabled).toBe(true);
    button('Blue').click();
    pointer(canvas, 'pointerdown', 250, 160);
    pointer(canvas, 'pointermove', 270, 170);
    pointer(canvas, 'pointerup', 270, 170);
    expect(c.marks).toBe(original);
    expect(c.marks[0]).toEqual({ brush: 3, points: [[250, 160], [270, 170]] });
    button('Move').click();
    pointer(canvas, 'pointerdown', 250, 160);
    pointer(canvas, 'pointermove', 260, 165);
    pointer(canvas, 'pointerup', 260, 165);
    expect(c.marks[0].points).toEqual([[260, 165], [280, 175]]);
    button('Remove').click();
    pointer(canvas, 'pointerdown', 260, 165);
    expect(c.marks).toHaveLength(0);
    button('Undo').click();
    expect(c.marks).toHaveLength(1);
    button('Redo').click();
    expect(c.marks).toHaveLength(0);
    button('Undo').click();
    button('Clear all decorations').click();
    expect(c.marks).toHaveLength(0);
    button('Undo').click();
    expect(c.marks).toHaveLength(1);
    root.querySelector<HTMLButtonElement>('.decorate-done')!.click();
    expect(done).toHaveBeenCalledOnce();
    cleanup(); expect(root.children).toHaveLength(0);
  });

  it('places a topper once and cancels an unfinished stroke', () => {
    const root = document.createElement('div'); document.body.append(root);
    const c = sample();
    const cleanup = decorate(root, c, vi.fn(), vi.fn());
    root.querySelector<HTMLButtonElement>('button[aria-label="Gem"]')!.click();
    const canvas = root.querySelector('canvas')!;
    pointer(canvas, 'pointerdown', 200, 160);
    pointer(canvas, 'pointermove', 240, 170);
    pointer(canvas, 'pointerup', 240, 170);
    expect(c.marks).toEqual([{ brush: 11, points: [[240, 170]] }]);
    pointer(canvas, 'pointerdown', 300, 180);
    pointer(canvas, 'pointercancel', 300, 180);
    expect(c.marks).toHaveLength(1);
    cleanup();
  });
});
