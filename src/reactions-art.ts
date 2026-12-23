import type { AnnieExpression, MomExpression } from "./reactions";
import judgesSheet from "./art/judges.png";

let serial = 0;

/** Separate Tucker's paws from his body so they can lift during a bite. */
export function tuckerArt(): string {
  const id = `tucker-${++serial}`;
  const left =
    "M153 635 Q181 610 220 612 Q265 612 292 640 L304 675 Q302 700 274 704 L185 704 Q156 695 150 674Z";
  const right =
    "M365 643 Q388 616 426 613 Q468 614 492 639 L502 673 Q499 697 469 703 L396 704 Q369 699 364 677Z";
  const image = `<image href="${judgesSheet}" x="-1448" y="0" width="2172" height="724"/>`;
  return `<svg class="tucker-art" viewBox="0 0 724 724" aria-hidden="true" focusable="false">
    <defs>
      <mask id="${id}-body" maskUnits="userSpaceOnUse" x="0" y="0" width="724" height="724">
        <rect width="724" height="724" fill="white"/>
        <path d="${left} ${right}" fill="black"/>
      </mask>
      <clipPath id="${id}-left"><path d="${left}"/></clipPath>
      <clipPath id="${id}-right"><path d="${right}"/></clipPath>
    </defs>
    <g mask="url(#${id}-body)">${image}</g>
    <g class="tucker-paw tucker-paw-left" clip-path="url(#${id}-left)">${image}</g>
    <g class="tucker-paw tucker-paw-right" clip-path="url(#${id}-right)">${image}</g>
  </svg>`;
}

// The eye line and smile both tilt about 11 degrees in the original sheet.
// Keep the eyes, brows, nose and blush in the artwork. Only replace the smile.
function annieArt(expression: AnnieExpression, id: string) {
  if (expression === "approval") return "";
  const spark = (x: number, y: number, size: number) =>
    `<path transform="translate(${x} ${y}) scale(${size})" d="M0 -1 Q.12 -.15 .8 0 Q.12 .15 0 1 Q-.12 .15 -.8 0 Q-.12 -.15 0 -1Z" stroke="#ef9620" stroke-width=".07" fill="#fffbc4"/>`;
  if (expression === "amazement") {
    return `<g class="annie-sparkles">${spark(344, 294, 7)}${spark(436, 314, 7)}${spark(282, 246, 14)}${spark(493, 267, 16)}${spark(505, 245, 7)}</g>`;
  }

  const mouth = `url(#${id}-mouth)`;
  const shine = `<path d="M-8 13 Q-2 16 5 14" stroke="#fff3d4" stroke-width="2.3" opacity=".85" fill="none" stroke-linecap="round"/>`;
  const mouths = {
    curiosity: `
      <ellipse cy="1" rx="12" ry="15.5" fill="#ea724c"/>
      <ellipse rx="10.4" ry="12.5" stroke="#932e19" stroke-width="1.8" fill="${mouth}"/>
      <path d="M-7 -8 Q0 -15 7 -8 Q1 -6 -7 -8" fill="#fff4e1"/>
      <path d="M-8 6 Q0 -2 8 6 Q1 17 -8 6" fill="#ff8878"/>${shine}`,
    concern: `
      <path d="M-26 6 Q0 -18 26 6 Q0 0 -26 6" fill="#e7774e"/>
      <path d="M-26 5 Q0 -16 26 5 Q0 -6 -26 5Z" fill="#671d18" stroke="#8b2d1a" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M-14 2 Q0 0 14 2 Q0 10 -14 2" fill="#f48a64"/>
      <path d="M-6 3 L0 3" stroke="#ffe7c2" stroke-width="2" stroke-linecap="round"/>`,
    disgust: `
      <path d="M-33 6 C-24 -8 -15 -12 -5 -8 Q0 -6 6 -8 C18 -12 26 -6 33 6 Q29 14 18 12 Q0 8 -18 12 Q-29 14 -33 6Z" fill="#e76c4c"/>
      <path d="M-32 6 C-23 -7 -15 -10 -6 -6 Q0 -4 6 -6 C16 -10 24 -7 32 6 Q29 11 18 9 Q0 5 -18 9 Q-28 11 -32 6Z" fill="${mouth}" stroke="#6d2014" stroke-width="2"/>
      <path d="M-26 3 Q-18 -8 -7 -4 Q0 -1 7 -4 Q18 -8 26 3 Q0 0 -26 3" fill="#fff9ea"/>
      <path d="M-25 6 Q1 2 25 6 Q15 7 1 5 Q-15 7 -25 6" fill="#ffd7bf"/>`,
  };
  const sweat =
    expression === "disgust"
      ? `
    <g transform="translate(492 241) rotate(-12)">
      <path d="M0 -16 C-2 -6 -11 0 -11 8 A11 11 0 0 0 11 8 C11 0 2 -6 0 -16Z" fill="#70daff" stroke="#3a6994" stroke-width="2"/>
      <path d="M-5 4 Q-9 10 -3 13" stroke="white" stroke-width="3" stroke-linecap="round" fill="none"/>
    </g>`
      : "";
  return `<defs>
    <linearGradient id="${id}-cheeks" x2="0" y2="1"><stop stop-color="#ffb77b"/><stop offset=".53" stop-color="#ffc187"/><stop offset="1" stop-color="#ffbb7e"/></linearGradient>
  </defs>
  <g class="annie-mouth" transform="translate(375 355) rotate(11)">
    <path d="M-48 -18 Q-35 -23 -18 -15 Q0 -12 18 -15 Q48 -25 53 -14 Q49 10 26 27 Q0 53 -26 26 Q-48 6 -48 -18Z" fill="url(#${id}-cheeks)" filter="url(#${id}-soft)"/>
    ${mouths[expression]}
  </g>${sweat}`;
}

/** Layered facial details in the same 724px coordinate space as the judge art. */
export function reactionArt(
  person: 0 | 1,
  expression: MomExpression | AnnieExpression,
): string {
  if (
    (person === 0 && expression === "delight") ||
    (person === 1 && expression === "approval")
  )
    return "";
  const id = `reaction-${++serial}`;
  const u = (name: string) => `url(#${id}-${name})`;
  const defs = `<defs>
    <radialGradient id="${id}-skin" cx=".43" cy=".38" r=".73">
      <stop stop-color="#ffc68e"/><stop offset=".65" stop-color="#fdb981"/><stop offset="1" stop-color="#f6a473"/>
    </radialGradient>
    <linearGradient id="${id}-lip" x2="0" y2="1"><stop stop-color="#aa3e39"/><stop offset=".55" stop-color="#e26454"/><stop offset="1" stop-color="#ff9b76"/></linearGradient>
    <linearGradient id="${id}-mouth" x2=".15" y2="1"><stop stop-color="#621b22"/><stop offset=".6" stop-color="#942d31"/><stop offset="1" stop-color="#d75b51"/></linearGradient>
    <filter id="${id}-soft" x="-25%" y="-35%" width="150%" height="170%"><feGaussianBlur stdDeviation="3.5"/></filter>
  </defs>`;
  const skin = (d: string) =>
    `<path d="${d}" fill="${u("skin")}" filter="${u("soft")}"/>`;
  let art = "";
  if (person === 0) {
    art += skin(
      "M360 312 Q372 297 392 303 Q416 309 445 305 Q471 300 483 319 Q480 341 462 360 Q440 382 414 378 Q386 375 372 353Z",
    );
    if (expression === "encouragement") {
      art += `<g class="mom-smile"><g transform="translate(415 328) rotate(7)" stroke-linecap="round">
    <path d="M-42 -9 Q-37 -13 -34 -12 M35 -11 Q40 -12 43 -6" fill="none" stroke="#d3744e" stroke-width="3"/>
    <path d="M-40 -10 C-16 9 11 12 41 -10 C23 12 -8 23 -40 -10Z" fill="#b75442" opacity=".65"/>
    <path d="M-40 -10 C-20 7 14 13 41 -10" fill="none" stroke="#7a2a23" stroke-width="4.1"/>
    <path d="M-41 -8 Q-40 -12 -35 -12 M35 -12 Q39 -12 41 -8" stroke="#85301e" stroke-width="3.4" fill="none"/>
    <path d="M-9 15 Q-3 17 4 16" fill="none" stroke="#ffdbad" stroke-width="3.8"/>
  </g></g>`;
    } else if (expression === "amusement") {
      art += `<path d="M375 317 Q417 336 461 316 Q450 351 422 357 Q397 355 375 317Z" fill="${u("lip")}"/>
        <path d="M379 319 Q418 334 458 317 Q447 345 422 350 Q398 347 379 319Z" fill="${u("mouth")}" stroke="#95372b" stroke-width="2"/>
        <path d="M383 321 Q418 334 454 319 Q436 337 402 333Z" fill="#fff8e7"/>
        <path d="M409 346 Q424 334 440 344 Q423 354 409 346Z" fill="#f57972"/>`;
    } else {
      art += `<path d="M373 315 Q419 329 463 310 C454 344 442 367 420 367 Q392 366 373 315Z" fill="${u("lip")}"/>
        <path d="M377 317 Q419 329 458 314 Q449 358 421 359 Q394 358 377 317Z" fill="${u("mouth")}" stroke="#833527" stroke-width="2"/>
        <path d="M381 320 Q418 329 455 317 Q450 329 444 331 Q416 338 391 331Z" fill="#fff9e9"/>
        <path d="M401 348 Q420 334 441 346 Q421 367 401 348Z" fill="#ff817b"/>
        <path d="M408 349 L416 347" stroke="#ffc0a3" stroke-width="3" stroke-linecap="round"/>`;
    }
  } else {
    art = annieArt(expression as AnnieExpression, id);
  }
  return `<svg class="reaction-art" viewBox="0 0 724 724" aria-hidden="true" focusable="false">${defs}${art}</svg>`;
}
