import { expect, it } from "vitest";
import { soundtrack, tastingMs, landingMs, cardSpacingMs } from "./score";

it("keeps all seven arrangements playable with sorted notes inside each loop", () => {
  const songs = [...soundtrack.home, ...soundtrack.wardrobe, ...soundtrack.kitchen];
  expect(new Set(songs.map(song => song.name)).size).toBe(7);
  for (const song of songs) {
    expect(song.seconds).toBeGreaterThan(20);
    expect(song.events[0].at).toBe(0);
    for (const [i, note] of song.events.entries()) {
      expect(note.at).toBeGreaterThanOrEqual(song.events[i-1]?.at ?? 0);
      expect(note.at).toBeLessThan(song.seconds);
      expect(note.length).toBeGreaterThan(0);
      expect(note.volume).toBeGreaterThan(0);
      expect(Number.isFinite(note.pitch)).toBe(true);
    }
  }
});

it("builds to a rest before the reveal and chimes at each card landing", () => {
  const roll = soundtrack.tasting[0];
  expect(roll.seconds).toBe(tastingMs / 1000);
  const drums = roll.events.filter(n => n.voice === "snare");
  expect(drums.at(-1)!.volume).toBeGreaterThan(drums[0].volume);
  expect(drums.at(-1)!.at + drums.at(-1)!.length).toBeLessThan(roll.seconds);
  const bells = soundtrack.scores[0].events.filter(n => n.voice === "bell");
  expect(bells.map(n => n.at)).toEqual([0, 1, 2].map(i => (landingMs + i * cardSpacingMs) / 1000));
});
