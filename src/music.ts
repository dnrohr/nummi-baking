import { ensemble, musicRoom } from "./instruments";
import { soundtrack, type MusicScene } from "./score";

/** Keep a continuous musical clock through station changes. Only schedule a
 * fraction of a second ahead, so pausing and skipping never queue a whole song. */
export function musicPlayer(ctx: AudioContext) {
  const play = ensemble(ctx);
  const room = musicRoom(ctx, ctx.destination);
  let scene: MusicScene = "home";
  const index = { home: 0, wardrobe: 0, kitchen: 0, tasting: 0, scores: 0 };
  const current = () => soundtrack[scene][index[scene]];
  let bus: GainNode | undefined;
  let timer: ReturnType<typeof setInterval> | undefined;
  let start = 0, cursor = 0, position = 0;
  let enabled = false;

  function advance() {
    index[scene] = (index[scene] + 1) % soundtrack[scene].length;
    cursor = 0;
  }
  function tick() {
    if (!bus) return;
    const now = ctx.currentTime;
    while (start < now + .16) {
      const { events, seconds } = current();
      while (cursor < events.length && start + events[cursor].at < now + .16) {
        const event = events[cursor++];
        const at = start + event.at;
        if (at >= now - .025) play(event, Math.max(now, at), bus);
      }
      if (start + seconds >= now + .16) return;
      if (scene === "tasting" || scene === "scores") {
        clearInterval(timer);
        timer = undefined;
        return;
      }
      start += seconds;
      advance();
    }
  }
  function fade() {
    if (!bus) return;
    clearInterval(timer);
    timer = undefined;
    position = Math.max(0, ctx.currentTime - start);
    bus.gain.setTargetAtTime(0, ctx.currentTime, .017);
    bus = undefined;
  }
  function begin() {
    if (!enabled || bus) return;
    start = ctx.currentTime + .015 - position;
    const events = current().events;
    cursor = 0;
    while (cursor < events.length && events[cursor].at < position) cursor++;
    bus = ctx.createGain();
    bus.gain.value = .18;
    bus.connect(room);
    timer = setInterval(tick, 65);
    tick();
  }
  return {
    enable(on: boolean) {
      enabled = on;
      if (enabled) begin();
      else fade();
    },
    scene(next: MusicScene) {
      if (next === scene) return;
      fade();
      // Short visits still get a different tune next time.
      advance();
      scene = next;
      position = 0;
      begin();
    },
    next() {
      if (soundtrack[scene].length === 1) return;
      fade();
      advance();
      position = 0;
      begin();
    },
    name: () => current().name,
  };
}
