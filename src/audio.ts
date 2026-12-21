import { frequency } from "./instruments";
import { musicPlayer } from "./music";
import { soundtrack, type MusicScene } from "./score";

export interface BakeryAudio {
  unlock(): void;
  scene(next: MusicScene): void;
  nextSong(): void;
  songName(): string;
  settings(music: boolean, effects: boolean): void;
  sound(kind: string): void;
  pause(paused: boolean): void;
  stop(): void;
}

type Note = readonly [number, number, number];
// MIDI pitch, delay in seconds, duration in seconds.
const effects: Record<string, readonly Note[]> = {
  tap: [[76, 0, .065]],
  plop: [[69,0,.1],[57,.06,.13],[45,.13,.18]],
  boing: [[52,0,.13],[67,.07,.13],[76,.13,.13],[67,.21,.14],[72,.29,.16]],
  splat: [[65,0,.1],[61,.065,.12],[48,.13,.21]],
  eruption: [[54,0,.19],[71,.06,.09],[76,.17,.1],[83,.23,.12],[79,.35,.16]],
  pop: [[67, 0, .07], [79, .045, .1]],
  pour: [[72, 0, .13], [74, .07, .13], [76, .14, .16]],
  mix: [[67, 0, .09], [70, .07, .09], [74, .14, .11]],
  ding: [[79, 0, .22], [86, .07, .25]],
  bark: [[53, 0, .09], [57, .13, .12]],
  sparkle: [[79, 0, .12], [83, .06, .15], [88, .13, .25]],
  chime: [[72, 0, .22], [76, .1, .22], [79, .2, .25], [84, .32, .38]],
};
/** Creates a quiet, gesture-unlocked synthesizer with independent music and effects. */
export function createAudio(): BakeryAudio {
  let ctx: AudioContext | undefined;
  let effectsBus: GainNode | undefined;
  let player: ReturnType<typeof musicPlayer> | undefined;
  let scene: MusicScene = "home";
  let music = true, fx = true, paused = false;

  const tone = (midi: number, at: number, duration: number, volume: number, type: OscillatorType, bus: GainNode, bark = false) => {
    if (!ctx) return;
    const osc = ctx.createOscillator(), amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency(midi) * (bark ? 1.22 : 1), at);
    if (bark) osc.frequency.exponentialRampToValueAtTime(frequency(midi) * .72, at + duration);
    amp.gain.setValueAtTime(.0001, at);
    amp.gain.exponentialRampToValueAtTime(volume, at + Math.min(.018, duration / 4));
    amp.gain.exponentialRampToValueAtTime(.0001, at + duration);
    osc.connect(amp); amp.connect(bus);
    osc.onended = () => { osc.disconnect(); amp.disconnect(); };
    osc.start(at); osc.stop(at + duration + .025);
  };
  const update = () => {
    if (!ctx || !effectsBus) return;
    player?.enable(music && !paused);
    effectsBus.gain.setTargetAtTime(fx && !paused ? .24 : 0, ctx.currentTime, .025);
  };
  return {
    scene(next) { scene = next; player?.scene(next); },
    nextSong() { player?.next(); },
    songName() { return player?.name() ?? soundtrack[scene][0].name; },
    unlock() {
      if (!ctx) {
        if (typeof window === 'undefined') return;
        const AudioCtor = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtor) return;
        try {
          ctx = new AudioCtor();
          effectsBus = ctx.createGain();
          effectsBus.gain.value = 0;
          effectsBus.connect(ctx.destination);
          player = musicPlayer(ctx);
          player.scene(scene);
          update();
        } catch {
          if (ctx) void ctx.close().catch(() => {});
          ctx = undefined; effectsBus = undefined; player = undefined;
          return;
        }
      }
      if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
    },
    settings(m, e) { music = m; fx = e; update(); },
    sound(kind) {
      if (!ctx || !effectsBus || !fx || paused || !Object.hasOwn(effects, kind)) return;
      const at = ctx.currentTime + .012;
      for (const [pitch, delay, duration] of effects[kind]) {
        tone(pitch, at + delay, duration, kind === 'bark' ? .28 : .2, kind === 'bark' ? 'triangle' : 'sine', effectsBus, kind === 'bark');
      }
    },
    pause(p) { paused = p; update(); },
    stop() {
      player?.enable(false);
      const old = ctx;
      ctx = undefined; player = undefined; effectsBus = undefined;
      if (old && old.state !== 'closed') void old.close().catch(() => {});
    },
  };
}
