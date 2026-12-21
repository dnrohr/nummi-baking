import type { Note, Voice } from "./score";

export const frequency = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

// Frequency multiples, relative levels and decay times. Shorter-lived high
// partials give each struck note a bright attack and a warmer tail.
type PartialTone = [ratio: number, gain: number, decay: number];
const voices: Record<Exclude<Voice, "snare" | "brush" | "kick">, PartialTone[]> = {
  keys: [[1, .86, 1.15], [2.004, .26, .66], [3, .12, .24], [5.01, .055, .12]],
  bell: [[1, .79, 1.55], [2.01, .14, .58], [3.98, .12, .35], [5.41, .055, .18]],
  flute: [[1, .76, 3], [2, .13, 1.4], [3, .045, 1]],
  pluck: [[1, .85, .55], [2, .28, .26], [3, .21, .19], [5, .085, .13]],
  mallet: [[1, 1, .59], [4.01, .22, .14], [9.1, .052, .055]],
  bass: [[1, 1, 1.1], [2, .36, .61], [3, .18, .27]],
  strings: [[.996, .43, 5], [1.004, .43, 5], [2, .19, 3], [3, .12, 2]],
};

/** Shared by the live player and offline rendering. All times are audio-clock seconds. */
export function ensemble(ctx: BaseAudioContext) {
  const noise = ctx.createBuffer(1, Math.ceil(.25 * ctx.sampleRate), ctx.sampleRate);
  const samples = noise.getChannelData(0);
  let previous = 0;
  for (let i = 0; i < samples.length; i++) {
    const sample = Math.random() - .5;
    samples[i] = sample - previous * .6;
    previous = sample;
  }
  return (note: Note, at: number, bus: GainNode) => {
    const { voice, pitch, length, volume } = note;
    function envelope(source: AudioScheduledSourceNode, peak: number, attack: number, decay: number, release: number) {
      const amp = ctx.createGain();
      const end = at + Math.min(length, decay);
      const tail = Math.min(release, decay * .45);
      amp.gain.setValueAtTime(0, at);
      amp.gain.linearRampToValueAtTime(peak, at + Math.min(attack, length * .45));
      amp.gain.exponentialRampToValueAtTime(peak * Math.exp(-3 * (end - at) / decay), end);
      amp.gain.exponentialRampToValueAtTime(.00001, end + tail);
      source.connect(amp);
      amp.connect(bus);
      source.start(at);
      source.stop(end + tail);
    }
    if (voice === "snare" || voice === "brush") {
      const source = ctx.createBufferSource();
      source.buffer = noise;
      source.playbackRate.value = voice === "brush" ? .98 : .56;
      envelope(source, volume, .003, voice === "brush" ? .077 : .125, .045);
      if (voice === "brush") return;
    }
    if (voice === "kick" || voice === "snare") {
      const osc = ctx.createOscillator();
      const kick = voice === "kick";
      osc.frequency.setValueAtTime(kick ? 146 : 228, at);
      osc.frequency.exponentialRampToValueAtTime(kick ? 51 : 157, at + .07);
      envelope(osc, volume * (kick ? 1 : .45), .003, kick ? .21 : .084, .055);
      return;
    }
    const attack = voice === "strings" ? .14 : voice === "flute" ? .043 : .006;
    const release = voice === "bell" ? .48 : voice === "keys" ? .29 : .115;
    for (const [ratio, gain, decay] of voices[voice]) {
      const osc = ctx.createOscillator();
      const hz = frequency(pitch) * ratio;
      osc.frequency.setValueAtTime(hz * (voice === "flute" ? .99 : 1), at);
      if (voice === "flute") osc.frequency.exponentialRampToValueAtTime(hz, at + attack);
      envelope(osc, volume * gain, attack, decay, release);
    }
  };
}

/** Two quiet, unequal reflections give the instruments a little stereo space. */
export function musicRoom(ctx: BaseAudioContext, destination: AudioNode) {
  const input = ctx.createGain();
  input.connect(destination);
  for (const side of [-1, 1]) {
    const delay = ctx.createDelay(.2);
    delay.delayTime.value = side < 0 ? .084 : .137;
    const gain = ctx.createGain();
    gain.gain.value = side < 0 ? .17 : .12;
    const pan = ctx.createStereoPanner();
    pan.pan.value = side * .8;
    input.connect(delay);
    delay.connect(gain);
    gain.connect(pan);
    pan.connect(destination);
  }
  return input;
}
