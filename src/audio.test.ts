import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createAudio } from './audio';

class Param {
  value = 0;
  setValueAtTime = vi.fn();
  linearRampToValueAtTime = vi.fn();
  exponentialRampToValueAtTime = vi.fn();
  setTargetAtTime = vi.fn();
}
class Gain {
  gain = new Param();
  connect = vi.fn(); disconnect = vi.fn();
}
class Oscillator {
  type = 'sine'; frequency = new Param(); onended: (() => void) | null = null;
  playbackRate = new Param();
  connect = vi.fn(); disconnect = vi.fn(); start = vi.fn(); stop = vi.fn();
}
class MockContext {
  static instances: MockContext[] = [];
  sampleRate = 44100;
  state = 'suspended'; currentTime = 0; destination = {};
  gains: Gain[] = []; oscillators: Oscillator[] = [];
  constructor() { MockContext.instances.push(this); }
  createGain() { const gain = new Gain(); this.gains.push(gain); return gain; }
  createBuffer() { return {getChannelData: () => new Float32Array(32)}; }
  createBufferSource() { return new Oscillator(); }
  createDelay() { return {delayTime: new Param(), connect: vi.fn()}; }
  createStereoPanner() { return {pan: new Param(), connect: vi.fn()}; }
  createOscillator() { const osc = new Oscillator(); this.oscillators.push(osc); return osc; }
  resume = vi.fn(async () => { this.state = 'running'; });
  close = vi.fn(async () => { this.state = 'closed'; });
}
beforeEach(() => {
  vi.useFakeTimers(); MockContext.instances = [];
  vi.stubGlobal('window', { AudioContext: MockContext });
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('bakery audio', () => {
  it('creates no context or sound until explicitly unlocked', () => {
    const audio = createAudio();
    audio.sound('ding'); audio.settings(true, true); audio.pause(false);
    expect(MockContext.instances).toHaveLength(0);
    audio.unlock();
    const ctx = MockContext.instances[0];
    expect(ctx.resume).toHaveBeenCalledOnce();
    expect(ctx.oscillators.length).toBeGreaterThan(0);
    expect(vi.getTimerCount()).toBe(1);
    audio.unlock(); expect(MockContext.instances).toHaveLength(1);
    audio.stop(); expect(vi.getTimerCount()).toBe(0); expect(ctx.close).toHaveBeenCalledOnce();
  });
  it('keeps music and effects independent and honors pause', () => {
    const audio = createAudio();
    audio.settings(false, true); audio.unlock();
    const ctx = MockContext.instances[0];
    expect(ctx.oscillators).toHaveLength(0);
    expect(vi.getTimerCount()).toBe(0);
    audio.sound('bark');
    expect(ctx.oscillators).toHaveLength(2);
    expect(ctx.oscillators[0].frequency.exponentialRampToValueAtTime).toHaveBeenCalled();
    audio.pause(true); audio.sound('ding');
    expect(ctx.oscillators).toHaveLength(2);
    audio.settings(true, false); audio.pause(false);
    const musicCount = ctx.oscillators.length;
    expect(musicCount).toBeGreaterThan(2);
    audio.sound('pop'); expect(ctx.oscillators).toHaveLength(musicCount);
    audio.pause(true); expect(vi.getTimerCount()).toBe(0);
    audio.stop();
  });
  it('supports all effects and ignores unknown kinds', () => {
    const audio = createAudio(); audio.settings(false, true); audio.unlock();
    const ctx = MockContext.instances[0];
    for (const kind of ['tap','pop','pour','mix','ding','bark','sparkle','chime']) {
      const before = ctx.oscillators.length; audio.sound(kind);
      expect(ctx.oscillators.length).toBeGreaterThan(before);
    }
    const count = ctx.oscillators.length;
    audio.sound('unknown'); expect(ctx.oscillators).toHaveLength(count);
    audio.stop(); audio.stop();
  });
  it('rotates playlists and keeps the same transport between cooking stations', () => {
    const audio = createAudio();
    audio.scene('wardrobe');
    expect(audio.songName()).toBe('Ribbon Waltz');
    audio.unlock();
    const ctx = MockContext.instances[0];
    ctx.currentTime = 24;
    vi.advanceTimersByTime(65);
    expect(audio.songName()).toBe('Sneaker Parade');
    audio.pause(true);
    audio.nextSong();
    expect(audio.songName()).toBe('Starlight Satin');
    expect(vi.getTimerCount()).toBe(0);
    audio.pause(false);
    audio.scene('kitchen');
    expect(audio.songName()).toBe('Whisk It!');
    const count = ctx.oscillators.length;
    audio.scene('kitchen');
    expect(ctx.oscillators).toHaveLength(count);
    audio.nextSong();
    expect(audio.songName()).toBe('Buttercup Café');
    audio.scene('wardrobe');
    expect(audio.songName()).toBe('Ribbon Waltz');
    audio.scene('kitchen');
    expect(audio.songName()).toBe('Tucker’s Tiptoe');
    expect(vi.getTimerCount()).toBe(1);
    audio.stop();
  });
  it('stops scheduling after the reveal and respects music off across scenes', () => {
    const audio = createAudio();
    audio.unlock();
    const ctx = MockContext.instances[0];
    audio.settings(false, true);
    const count = ctx.oscillators.length;
    audio.scene('tasting');
    audio.scene('scores');
    expect(ctx.oscillators).toHaveLength(count);
    audio.settings(true, false);
    audio.scene('tasting');
    ctx.currentTime = .4;
    vi.advanceTimersByTime(65);
    const roll = ctx.oscillators.length;
    audio.scene('scores');
    expect(ctx.oscillators.length).toBeGreaterThan(roll);
    ctx.currentTime = 2.7;
    vi.advanceTimersByTime(65);
    expect(vi.getTimerCount()).toBe(0);
    audio.scene('kitchen');
    expect(vi.getTimerCount()).toBe(1);
    audio.stop();
  });
  it('does nothing when Web Audio is unavailable', () => {
    vi.stubGlobal('window', {});
    const audio = createAudio();
    expect(() => { audio.unlock(); audio.sound('tap'); audio.pause(true); audio.stop(); }).not.toThrow();
  });
});
