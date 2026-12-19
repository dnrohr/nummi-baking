import { judge } from "./engine";
import type { Creation, Recipe } from "./state";
import { paint } from "./decorate";
import "./tasting.css";
export function record(bake: Creation): Recipe {
  return {
    ...structuredClone(bake),
    id:
      crypto.randomUUID?.() ??
      crypto.getRandomValues(new Uint32Array(4)).join("-"),
    ...judge(bake.mix, bake.pan, bake.stage, bake.marks.length > 0),
  };
}
export function eaten(score: number) {
  return score === 10
    ? 1
    : score === 9
      ? 0.9
      : score >= 7
        ? 0.75
        : score >= 5
          ? 0.5
          : score >= 3
            ? 0.3
            : 0.1;
}
export function plate(
  ctx: CanvasRenderingContext2D,
  original: HTMLCanvasElement,
  fraction: number,
  dog: boolean,
) {
  ctx.clearRect(0, 0, 600, 400);
  if (fraction < 1) {
    ctx.drawImage(original, 0, 0);
    if (!fraction) return;
    const edge = 523 - 446 * fraction;
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillRect(edge, 0, 600, 400);
    for (let y = 0; y < 450; y += 43) {
      ctx.beginPath();
      ctx.arc(edge + 5 + 9 * Math.sin(y), y, 29, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  for (let j = 0; j < (dog ? 1 : 6); j++) {
    const x = dog
        ? 300
        : 465 - 165 * fraction + Math.sin(j * 8.1) * (36 + 77 * fraction),
      y = dog ? 292 : 272 + Math.cos(j * 2.31) * 36;
    ctx.beginPath();
    ctx.ellipse(x, y, dog ? 14 : 6 + (j % 3), dog ? 10 : 5, j, 0, Math.PI * 2);
    ctx.fillStyle = "#e8963c";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#954319";
    ctx.stroke();
    ctx.fillStyle = "#ffe8a2";
    ctx.fillRect(x - 4, y - 5, 6, 4);
  }
}
function thoughtCloud() {
  const outline = "M39 69 C17 69 14 52 28 42 C20 26 38 14 57 20 C68 5 91 4 106 15 C122 1 147 3 160 14 C183 0 208 6 219 18 C239 8 258 13 269 26 C290 22 309 34 306 49 C330 50 340 66 328 80 C318 96 298 97 283 90 C268 102 248 103 235 93 C218 105 190 103 177 94 C160 105 135 103 123 94 C102 104 81 101 72 90 C54 98 37 93 33 82 C22 81 22 72 39 69 Z";
  return `<svg viewBox="0 0 360 215" preserveAspectRatio="none" aria-hidden="true">
    <path class="thought-cloud-shadow" d="${outline}"/>
    <path class="thought-cloud-fill" d="${outline}"/>
    <circle class="thought-dot" cx="207" cy="118" r="8"/>
    <circle class="thought-dot" cx="198" cy="150" r="5.5"/>
    <circle class="thought-dot" cx="189" cy="182" r="3.5"/>
  </svg><span class="tucker-words"></span>`;
}
function scoreStand(score: number, i: number) {
  const value = Math.max(0, Math.min(10, Math.round(Number(score) || 0)));
  const name = ["Mom", "Annie", "Tucker"][i];
  return `<div class="score-stand" style="--arrival:${i * 220}ms" role="img" aria-label="${name} score ${value} out of 10">
    <svg viewBox="0 0 110 138" aria-hidden="true">
      <defs>
        <linearGradient id="brass-${i}" x1="0" y1="0" x2="1" y2=".8">
          <stop stop-color="#fff3ab"/><stop offset=".24" stop-color="#f6be51"/>
          <stop offset=".48" stop-color="#ffe58a"/><stop offset=".76" stop-color="#c6802d"/><stop offset="1" stop-color="#995423"/>
        </linearGradient>
        <linearGradient id="cream-${i}" x1="0" y1="0" x2=".2" y2="1">
          <stop stop-color="#fffef0"/><stop offset=".65" stop-color="#fff2c9"/><stop offset="1" stop-color="#f2d79f"/>
        </linearGradient>
      </defs>
      <ellipse cx="55" cy="126" rx="48" ry="9" fill="#723a2b" opacity=".25"/>
      <path d="M17 117 Q20 107 35 104 Q43 102 47 96 L63 96 Q67 102 75 104 Q90 107 93 117 L93 121 Q82 129 55 129 Q28 129 17 121Z" fill="url(#brass-${i})" stroke="#8e5028" stroke-width="2.5"/>
      <ellipse cx="55" cy="116" rx="37" ry="8" fill="url(#brass-${i})" stroke="#ac6a2b" stroke-width="1.5"/>
      <path d="M26 117 Q55 125 84 117" fill="none" stroke="#ffec9c" stroke-width="2" stroke-linecap="round"/>
      <path d="M49 66 H61 L62 101 Q55 108 48 101Z" fill="url(#brass-${i})" stroke="#945221" stroke-width="2"/>
      <path d="M52 76 L52 98" stroke="#fff3aa" stroke-width="2" stroke-linecap="round" opacity=".8"/>
      <path d="M20 10 H92 Q102 10 102 20 L98 66 Q97 76 88 76 H24 Q15 76 14 66 L10 20 Q10 10 20 10Z" fill="#a9602a" stroke="#864625" stroke-width="2"/>
      <path d="M18 7 H90 Q100 7 100 18 L96 64 Q95 72 86 72 H22 Q13 72 12 64 L8 18 Q8 7 18 7Z" fill="url(#brass-${i})" stroke="#a25e2b" stroke-width="2"/>
      <path d="M21 14 H87 Q94 14 93 22 L90 59 Q89 65 82 65 H26 Q19 65 18 59 L15 22 Q14 14 21 14Z" fill="url(#cream-${i})" stroke="#b67a36" stroke-width="1.5"/>
      <path d="M27 20 Q54 17 81 20" fill="none" stroke="#fffef0" stroke-width="2" stroke-linecap="round"/>
      <text x="54" y="49" text-anchor="middle" font-family="Trebuchet MS,system-ui,sans-serif" font-size="25" font-weight="900" fill="#78384b">${value}/10</text>
      <path d="M39 58 H69" stroke="#c69750" stroke-width="1.3" stroke-linecap="round"/>
    </svg>
  </div>`;
}
export function tasting(
  root: HTMLElement,
  r: Recipe,
  done: () => void,
  sound: (kind: string) => void,
  reduced: boolean,
) {
  const scene = document.createElement("section");
  scene.className = "tasting";
  const saved = document.createElement("canvas");
  saved.width = 600;
  saved.height = 400;
  paint(saved.getContext("2d")!, r);
  const labels = ["Mom", "Annie", "Tucker"];
  const tip = judge(r.mix, r.pan, r.stage, !!r.marks.length).tip;
  scene.innerHTML =
    labels
      .map(
        (label, i) =>
          `<div class="guest guest-${i}"><div class="guest-art">${i === 1 && r.scores[i] <= 5 ? '<svg class="frown" viewBox="0 0 350 350"><defs><radialGradient id="skin"><stop stop-color="#ffc68d"/><stop offset="1" stop-color="#ffae72"/></radialGradient></defs><ellipse cx="182" cy="175" rx="21" ry="14" fill="url(#skin)"/><path d="M165 177Q181 164 198 181 Q174 174 165 177" fill="#682227" stroke="#76242a" stroke-width="2"/><path d="M135 140 q-8 11 0 12 q7 0 0-12" fill="#77daff" stroke="#4786b5"/></svg>' : ""}<b>${label}</b></div><div class="dish"></div><canvas width="600" height="400" aria-label="${label}’s serving"></canvas><div class="bubble"></div>${scoreStand(r.scores[i], i)}</div>`,
      )
      .join("") +
    '<div class="verdict"></div><button class="sweet show-results">Skip tasting</button>';
  root.replaceChildren(scene);
  const guests = Array.from(scene.querySelectorAll<HTMLElement>(".guest"));
  guests[2].querySelector(".bubble")!.innerHTML = thoughtCloud();
  const contexts = guests.map((g) =>
    g.querySelector("canvas")!.getContext("2d")!,
  );
  const action = scene.querySelector<HTMLButtonElement>("button")!;
  const verdict = scene.querySelector<HTMLElement>(".verdict")!;
  const timers: number[] = [];
  let complete = false;
  function bite(i: number, n: number) {
    plate(contexts[i], saved, eaten(r.scores[i]) * n, i === 2);
  }
  guests.forEach((g, i) => {
    g.querySelector(i === 2 ? ".tucker-words" : ".bubble")!.textContent = r.comments[i];
    bite(i, 0);
  });
  function stop() {
    timers.forEach((t) => clearTimeout(t));
  }
  function reveal(animate = false) {
    if (complete) return;
    complete = true;
    stop();
    guests.forEach((_, i) => bite(i, 1));
    scene.classList.toggle("instant", !animate);
    scene.classList.add("scored");
    verdict.textContent = tip || r.name;
    action.textContent =
      (r.total === 30 ? "★ " : "") + r.total + "/30 · Recipe book";
    sound("bark");
    if (animate) {
      for (let i = 0; i < 3; i++)
        timers.push(window.setTimeout(() => sound("tap"), 370 + i * 220));
    }
  }
  action.onclick = () => (complete ? done() : reveal(false));
  const short = reduced || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (short) reveal(false);
  else {
    for (let i = 0; i < 3; i++) {
      for (let n = 1; n <= 3; n++)
        timers.push(
          window.setTimeout(
            () => {
              guests[i].classList.add("munch");
              bite(i, n / 3);
              sound("pop");
            },
            1100 + 180 * i + n * (i === 2 ? 155 : 380),
          ),
        );
    }
    timers.push(window.setTimeout(() => reveal(true), 3200));
  }
  return stop;
}
