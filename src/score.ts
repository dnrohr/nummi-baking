// Each column is an eighth note. Capitals start at middle C, lowercase
// letters are an octave up. A dash holds the note and a dot leaves space.
const notes: Record<string, number> = {
  C: 60, D: 62, E: 64, F: 65, G: 67, A: 69, B: 71,
  c: 72, d: 74, e: 76, f: 77, g: 79, a: 81, b: 83,
};

// Bass, then a close voicing for the accompaniment, with common tones
// kept in place between chord changes.
const chords = {
  C:  [48, 60, 64, 67], C6: [48, 60, 64, 69], C7: [48, 58, 64, 67],
  Dm: [50, 60, 65, 69], D7: [50, 60, 66, 69], Em: [52, 59, 64, 67],
  E7: [52, 59, 62, 68], F: [41, 60, 65, 69], Fm: [41, 60, 65, 68],
  G: [43, 59, 62, 67], G7: [43, 59, 62, 65], Am: [45, 60, 64, 69],
};
type Chord = keyof typeof chords;
type Groove = "skip" | "waltz" | "pop" | "lullaby" | "bossa" | "swing" | "tiptoe";
export type Voice = "bell" | "flute" | "pluck" | "keys" | "mallet" | "bass" |
  "strings" | "kick" | "brush" | "snare";
export interface Note {
  voice: Voice;
  pitch: number;
  at: number;
  length: number;
  volume: number;
}
export interface Song {
  name: string;
  seconds: number;
  events: Note[];
}
interface Tune {
  name: string;
  bpm: number;
  transpose: number;
  groove: Groove;
  lead: Voice;
  harmony: Chord[];
  melody: string[];
}

const title: Tune = {
  name: "Rainbow on the Rise", bpm: 108, transpose: 0, groove: "skip", lead: "bell",
  harmony: [
    "C","Em","F","G7", "C","Am","Dm","G",
    "F","Em","Dm","G7", "C","F","G7","C6",
  ],
  melody: [
    "G.ce--dc","B-G-E--.","A.cf--ec","d--B.G..",
    "G.ce--ga","e-c-A--.","F.Adc-AG","B---..GA",
    "c--A.f-e","dBG-E--.","A-cA.F-A","B-d-f--d",
    "e-Gce--d","c-A.f-ec","d-BG.A-B","c---..EG",
  ],
};
const ribbon: Tune = {
  name: "Ribbon Waltz", bpm: 120, transpose: 2, groove: "waltz", lead: "flute",
  harmony: [
    "C","G","Am","Em", "F","C","D7","G7",
    "C","G","Am","Em", "F","Dm","G7","C",
  ],
  melody: [
    "e--dcG","d-B-G-","c-BAE-","G---.E",
    "F-A-c-","G-E-c-","A--GAD","B---.G",
    "e--dce","g-d-B-","a-gedc","B---.G",
    "A-c-f-","e-d-A-","B--AGB","c---..",
  ],
};
const sneakers: Tune = {
  name: "Sneaker Parade", bpm: 116, transpose: -3, groove: "pop", lead: "pluck",
  harmony: [
    "Am","F","C","G", "Am","F","C","G",
    "Dm","Em","F","G", "Am","F","G","C",
  ],
  melody: [
    "A.Ac-.e.","..c-A-GA","G.GE-.G.","d-B-..GE",
    "A.Ac-.eg","..f-ec-A","G.GE-.GA","B-d-.G..",
    "F-.A.c-d","B-.G.e-d","c-.A.c-f","d--.g-.e",
    "a-a.ge.c","..f-e-cA","G.Bd-.BA","c--.GE..",
  ],
};
const satin: Tune = {
  name: "Starlight Satin", bpm: 88, transpose: -2, groove: "lullaby", lead: "keys",
  harmony: [
    "F","C","G","Am", "F","C","Dm","G",
    "Am","Em","F","C", "Dm","G7","C","C7",
  ],
  melody: [
    "A--c-e","G----.","B--d-c","A----.",
    "A--c-f","e--.cG","F--A-c","B----.",
    "e--a-g","e--d-B","c--f-e","G----.",
    "A--c-A","G--F-D","E----.","..G-c-",
  ],
};
const whisk: Tune = {
  name: "Whisk It!", bpm: 106, transpose: 2, groove: "bossa", lead: "mallet",
  harmony: [
    "C6","C6","Dm","G7", "Em","Am","Dm","G7",
    "F","Fm","Em","Am", "Dm","G7","C6","G7",
  ],
  melody: [
    "E.G-A..G","..E.cc-B","A.F-A..c","..d.BG..",
    "G.B-d..B","..A.ce-c","A.c-A..F","G--..DEG",
    "A..c-f-e","d..c-G..","B..d-e-d","c..A-E..",
    "F.Ad-.cA","G.Bd-.BG","A.G-E--.","..D.F-ED",
  ],
};
const cafe: Tune = {
  name: "Buttercup Café", bpm: 94, transpose: -5, groove: "swing", lead: "keys",
  harmony: [
    "C","Am","Dm","G7", "C","C7","F","Fm",
    "Em","Am","D7","G", "Dm","G7","C6","G7",
  ],
  melody: [
    ".G-ce--G","A--G.E..",".FAc.d-c","B---.GAB",
    "c-.G.ecG","..E-G--c","A-.F.cAF","..F-G--.",
    "B-de--.d","c-A-G--E","D-AD--.A","B---..GB",
    "d-.A.fdA","B-d-..FG","A-GE----","...D.GAB",
  ],
};
const tucker: Tune = {
  name: "Tucker’s Tiptoe", bpm: 128, transpose: 5, groove: "tiptoe", lead: "mallet",
  harmony: [
    "C","G7","C","G7", "C","Am","F","G",
    "Am","Em","F","C", "Dm","G7","C","C",
  ],
  melody: [
    "C.E.G.","..DBG.","C.E.Gc","B-..GD",
    "C.E.G.","A.c.E.","F.A.cA","G-....",
    "e-c.A.","B-G.E.","F.AcA.","G-E.C.",
    "D.F.A.","G.B.DB","c-G.E.","C-..G.",
  ],
};

function arrange({ name, groove, lead, transpose, bpm, melody, harmony }: Tune): Song {
  const events: Note[] = [];
  const step = 30 / bpm;
  const width = melody[0].length;
  const swing = groove === "swing" ? .29 : groove === "skip" ? .15 : 0;
  const time = (i: number) => step * (i + (Math.floor(i) % 2 === 1 ? swing : 0));
  melody.forEach((bar, n) => {
    const chord = chords[harmony[n]];
    const [root, low, mid, high] = chord;
    const start = n * width;
    const play = (voice: Voice, i: number, key: number, length: number, volume: number) => {
      events.push({ voice, pitch: key + transpose, at: time(start + i), length: step * length, volume });
    };
    const bass = (i: number, pitch = root, length = 1.6) => play("bass", i, pitch, length, .10);
    const strum = (i: number, length = 1, voice: Voice = "keys") => {
      for (let j = 1; j <= 3; j++) play(voice, i + (j - 1) * .024, chord[j], length, .034);
    };
    const brush = (i: number) => play("brush", i, 60, .32, .023);
    const kick = (i: number) => play("kick", i, 36, .68, .095);
    const backbeat = (i: number) => play("snare", i, 60, .5, .047);
    const bridge = n >= 8 && n < 12;
    for (let i = 0; i < width; i++) {
      if (!(bar[i] in notes)) continue;
      let end = i + 1;
      while (bar[end] === "-") end++;
      const key = notes[bar[i]];
      const length = (time(start + end) - time(start + i)) / step;
      const accent = i === 0 || bar[i - 1] === "." ? .12 : .10;
      play(bridge ? (lead === "flute" ? "bell" : "flute") : lead, i, key, length * .93, accent);
      if (n >= 12 && length > 1.5) play("bell", i, key + 12, 1.7, .026);
    }
    switch (groove) {
      case "skip":
        bass(0); bass(4, root + 7);
        strum(2, 1.35, "pluck"); strum(6, 1.1, "pluck");
        play("keys", 1, mid, 1, .044); play("keys", 5, high, 1, .04);
        if (n % 4 === 3) play("bell", 7, high + 12, 1.2, .047);
        break;
      case "waltz":
        bass(0, root, 2); strum(2, 1.5, "pluck"); strum(4, 1.4, "pluck");
        if (n % 2) {
          play("bell", 3, mid + 12, 1.6, .047);
          play("bell", 4, high + 12, 1.8, .045);
        }
        break;
      case "pop":
        bass(0, root, 2.4); bass(3, root + 12, .82); bass(5, root + 7);
        strum(1, 1.4); strum(4, .8); strum(7, .9);
        kick(0); kick(4); backbeat(2); backbeat(6);
        for (const i of [1,3,5,7]) brush(i);
        break;
      case "lullaby":
        bass(0, root, 4.8);
        [low, mid, high, low + 12, high, mid].forEach((key, i) =>
          play("bell", i, key, 2.2, i === 3 ? .042 : .029));
        if (n >= 4) strum(0, 5.8, "strings");
        break;
      case "bossa":
        bass(0, root, 2.5); bass(3, root + 7, .8); bass(4, root + 7, 2.4);
        strum(0, 1.6); strum(3, 1.6); strum(n % 2 ? 5 : 6, 1.25);
        kick(0); kick(4); brush(1); brush(5); backbeat(n % 2 ? 2 : 6);
        break;
      case "swing":
        bass(0); bass(2, mid - 12); bass(4, root + 7); bass(6, low - 12);
        strum(1, 1.6, "pluck"); strum(5, 1.1, "pluck");
        brush(2); brush(6); brush(7);
        break;
      case "tiptoe":
        bass(0, root, .88); bass(3, root + 7, .83);
        play("pluck", 2, mid, .8, .065); play("pluck", 4, high, .8, .064);
        if (n % 2) play("pluck", 5, low + 12, .9, .052);
        if (n % 4 === 3) brush(5);
        break;
    }
  });
  return { name, seconds: time(melody.length * width), events: events.sort((a, b) => a.at - b.at) };
}

export const tastingMs = 3200;
export const cardSpacingMs = 220;
export const landingMs = 370;

// Eight pulses under the tasting animation. The last beat leaves a breath
// before the actual reveal, which can also be triggered early by the player.
function drumroll(): Song {
  const events: Note[] = [];
  const pulse = tastingMs / 8000;
  const rise = [57, 60, 62, 65, 67, 71, 74, 77];
  rise.forEach((pitch, i) => {
    const at = i * pulse;
    events.push({ voice: "strings", pitch, at, length: (7.65 - i) * pulse, volume: .06 });
    if (i % 2 === 0) {
      events.push({ voice: "bass", pitch: [45, 50, 43, 43][i / 2], at, length: .78, volume: .14 });
      events.push({ voice: "kick", pitch: 36, at, length: .28, volume: .13 });
    }
    const count = i < 2 ? 2 : i < 4 ? 4 : 8;
    for (let j = 0; j < count; j++) {
      const hit = at + pulse * j / count;
      if (hit < 7.5 * pulse)
        events.push({ voice: "snare", pitch: 60, at: hit, length: .115, volume: (.036 + hit * .028) * (j % 2 ? .7 : 1) });
    }
  });
  return { name: "The Last Crumb", seconds: tastingMs / 1000, events };
}
function fanfare(): Song {
  const events: Note[] = [48, 60, 64, 67, 72].map(pitch =>
    ({ voice: pitch === 48 ? "bass" : "keys", pitch, at: 0, length: 1.35, volume: .089 }));
  [76, 79, 84].forEach((pitch, i) => events.push({
    voice: "bell", pitch, at: (landingMs + i * cardSpacingMs) / 1000, length: 1.1, volume: .105,
  }));
  return { name: "The Scores!", seconds: 2.1, events };
}
export const soundtrack = {
  home: [arrange(title)],
  wardrobe: [ribbon, sneakers, satin].map(arrange),
  kitchen: [whisk, cafe, tucker].map(arrange),
  tasting: [drumroll()],
  scores: [fanfare()],
};
export type MusicScene = keyof typeof soundtrack;
