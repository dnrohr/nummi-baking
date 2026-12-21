export interface BakeryAudio {
  unlock(): void;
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
const melody = [72, 0, 76, 79, 76, 0, 74, 72, 69, 0, 72, 76, 74, 0, 67, 0,
  72, 0, 76, 79, 81, 79, 76, 0, 74, 76, 72, 69, 67, 0, 72, 0];
const bass = [48, 45, 53, 55, 48, 45, 53, 55];
const frequency = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

/** Creates a quiet, gesture-unlocked synthesizer with independent music and effects. */
export function createAudio(): BakeryAudio {
  let ctx: AudioContext | undefined;
  let musicBus: GainNode | undefined, effectsBus: GainNode | undefined;
  let music = true, fx = true, paused = false;
  let timer: ReturnType<typeof setInterval> | undefined;
  let next = 0, step = 0;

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
  const tick = () => {
    if (!ctx || !musicBus || paused || !music) return;
    if (next < ctx.currentTime) next = ctx.currentTime + .035;
    while (next < ctx.currentTime + .16) {
      const note = melody[step % melody.length];
      if (note) tone(note, next, .25, .12, 'sine', musicBus);
      if (step % 4 === 0) {
        const low = bass[Math.floor(step / 4) % bass.length];
        tone(low, next, .42, .10, 'triangle', musicBus);
        tone(low + 7, next + .12, .22, .035, 'sine', musicBus);
      }
      next += .285; step = (step + 1) % melody.length;
    }
  };
  const update = () => {
    if (!ctx || !musicBus || !effectsBus) return;
    const now = ctx.currentTime;
    musicBus.gain.setTargetAtTime(music && !paused ? .18 : 0, now, .025);
    effectsBus.gain.setTargetAtTime(fx && !paused ? .24 : 0, now, .025);
    if (music && !paused && timer === undefined) {
      next = now + .035;
      tick();
      timer = setInterval(tick, 80);
    } else if ((!music || paused) && timer !== undefined) {
      clearInterval(timer); timer = undefined;
    }
  };
  return {
    unlock() {
      if (!ctx) {
        if (typeof window === 'undefined') return;
        const AudioCtor = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtor) return;
        try {
          ctx = new AudioCtor();
          musicBus = ctx.createGain(); effectsBus = ctx.createGain();
          musicBus.gain.value = 0; effectsBus.gain.value = 0;
          musicBus.connect(ctx.destination); effectsBus.connect(ctx.destination);
          update();
        } catch { ctx = undefined; musicBus = undefined; effectsBus = undefined; return; }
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
      if (timer !== undefined) { clearInterval(timer); timer = undefined; }
      const old = ctx;
      ctx = undefined; musicBus = undefined; effectsBus = undefined; next = 0; step = 0;
      if (old && old.state !== 'closed') void old.close().catch(() => {});
    },
  };
}
