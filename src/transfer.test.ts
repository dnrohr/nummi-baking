/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { batterAppearance } from './batter';
import { drawTransfer, transfer } from './transfer';
import type { Creation } from './state';

class FakePath {
  moveTo() {} lineTo() {} bezierCurveTo() {} quadraticCurveTo() {}
  ellipse() {} closePath() {} addPath() {}
}
const context = () => new Proxy<Record<string, unknown>>({
  createLinearGradient: () => ({ addColorStop() {} }),
  createRadialGradient: () => ({ addColorStop() {} }),
}, {
  get(t, k: string) { return k in t ? t[k] : () => {}; },
  set(t, k: string, v) { t[k] = v; return true; },
}) as unknown as CanvasRenderingContext2D;
const sample = (): Creation => ({
  food: 'cake', pan: 'heart', stage: 'raw', disaster: null, magic: false,
  mix: { flour: 4 }, name: 'Heart Cake', marks: [],
});
let frames: Map<number, FrameRequestCallback>, next: number, time: number;
function advance() {
  for (let i = 0; i < 40; i++) {
    time += 50;
    const callbacks = [...frames.values()]; frames.clear();
    callbacks.forEach(f => f(time));
  }
}
beforeEach(() => {
  frames = new Map(); next = 1; time = 0;
  vi.stubGlobal('Path2D', FakePath);
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { const id = next++; frames.set(id, f); return id; });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
  vi.spyOn(performance, 'now').mockImplementation(() => time);
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context() as never);
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); document.body.replaceChildren(); });

describe('pan filling station', () => {
  it('draws every pan in empty, filling and overflow states', () => {
    for (const pan of ['round', 'heart', 'loaf', 'sheet', 'tin'] as const)
      for (const amount of [0, .4, .92, 1.17])
        expect(() => drawTransfer(context(), pan, amount, batterAppearance({moonFlour:1,milk:2}), amount === .4, 20)).not.toThrow();
  });

  it('fills with one tap, then allows baking', () => {
    const root = document.createElement('div'), c = sample(), done = vi.fn(), back = vi.fn(), sound = vi.fn();
    const clean = transfer(root, c, done, back, sound);
    const bake = root.querySelector<HTMLButtonElement>('.transfer-bake')!;
    const pour = root.querySelector<HTMLButtonElement>('.transfer-pour')!;
    expect(bake.disabled).toBe(true);
    pour.click(); expect(bake.disabled).toBe(true);
    advance();
    expect(bake.disabled).toBe(false);
    expect(root.querySelector('[role=progressbar]')!.getAttribute('aria-valuenow')).toBe('92');
    expect(root.querySelector('.transfer-overflow')).toBeNull();
    bake.click(); bake.click(); expect(done).toHaveBeenCalledOnce(); expect(back).not.toHaveBeenCalled();
    clean(); expect(root.children).toHaveLength(0);
  });

  it('shows overflow for a disaster and leaves the recipe unchanged', () => {
    const root = document.createElement('div'), c = { ...sample(), disaster: 'Crater Cake', name: 'Crater Cake' };
    const clean = transfer(root, c, vi.fn(), vi.fn(), vi.fn());
    root.querySelector<HTMLButtonElement>('.transfer-pour')!.click(); advance();
    expect(root.querySelector('.transfer-overflow')).not.toBeNull();
    expect(root.querySelector('[role=progressbar]')!.getAttribute('aria-valuenow')).toBe('117');
    root.querySelector<HTMLButtonElement>('.transfer-bake')!.click();
    expect(c.disaster).toBe('Crater Cake'); expect(c.name).toBe('Crater Cake');
    clean();
  });

  it('cancels the animation when going back', () => {
    const root = document.createElement('div'), back = vi.fn();
    const clean = transfer(root, sample(), vi.fn(), back, vi.fn());
    root.querySelector<HTMLButtonElement>('.transfer-pour')!.click();
    expect(frames.size).toBe(1);
    root.querySelector<HTMLButtonElement>('.transfer-back')!.click();
    expect(back).toHaveBeenCalledOnce(); clean(); expect(frames.size).toBe(0);
  });
});
