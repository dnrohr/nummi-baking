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
    <linearGradient id="${id}-iris" x2=".2" y2="1"><stop stop-color="#122b16"/><stop offset=".38" stop-color="#267320"/><stop offset=".68" stop-color="#55b526"/><stop offset=".85" stop-color="#9ae52c"/><stop offset="1" stop-color="#32761d"/></linearGradient>
    <linearGradient id="${id}-white" x2=".15" y2="1"><stop stop-color="#d7c7be"/><stop offset=".3" stop-color="#fff4df"/><stop offset=".85" stop-color="#fff9e9"/><stop offset="1" stop-color="#f6d0c4"/></linearGradient>
    <linearGradient id="${id}-brow" x2=".2" y2="1"><stop stop-color="#bb4b13"/><stop offset=".48" stop-color="#8d330c"/><stop offset="1" stop-color="#d16a21"/></linearGradient>
    <filter id="${id}-soft" x="-25%" y="-35%" width="150%" height="170%"><feGaussianBlur stdDeviation="3.5"/></filter>
  </defs>`;
  const skin = (d: string) =>
    `<path d="${d}" fill="${u("skin")}" filter="${u("soft")}"/>`;
  const eye = (
    x: number,
    y: number,
    rotate: number,
    side: number,
    style: AnnieExpression,
  ) => {
    const h =
      style === "disgust"
        ? 0.64
        : style === "concern"
          ? 0.83
          : style === "amazement"
            ? 1.09
            : 0.94;
    const gaze =
      style === "disgust"
        ? 8
        : style === "curiosity"
          ? 7
          : style === "concern"
            ? 3
            : 0;
    const clip = `${id}-eye-${side}`;
    const outline =
      "M-32 1 C-29 -22 -12 -31 8 -27 C25 -23 34 -9 34 5 C27 21 11 27 -6 25 C-20 23 -30 15 -32 1Z";
    return `<g transform="translate(${x} ${y}) rotate(${rotate}) scale(1 ${h})">
      <defs><clipPath id="${clip}"><path d="${outline}"/></clipPath></defs>
      <path d="${outline}" fill="${u("white")}" stroke="#864a36" stroke-width="2.6"/>
      <g clip-path="url(#${clip})">
        <g class="reaction-gaze" style="--gaze:${side === 0 ? 3 : -3}px" transform="translate(${gaze} 2)">
          <ellipse rx="17" ry="22" fill="#1a3515" stroke="#292919" stroke-width="2"/>
          <ellipse rx="15" ry="20" fill="${u("iris")}"/>
          ${Array.from({ length: 14 }, (_, i) => {
            const a = (i * Math.PI * 2) / 14;
            return `<path d="M${Math.cos(a) * 10} ${Math.sin(a) * 14} L${Math.cos(a) * 14} ${Math.sin(a) * 19}" stroke="${i % 2 ? "#b2e85a" : "#36732e"}" stroke-width="1.4" opacity=".7"/>`;
          }).join("")}
          <ellipse cy="-3" rx="8.7" ry="13.5" fill="#101b10"/>
          <ellipse cx="-5" cy="-11" rx="5.5" ry="6.5" fill="#fffdf2"/>
          <circle cx="6" cy="-4" r="2.9" fill="#fffde7"/>
          <ellipse cx="2" cy="15" rx="5" ry="2.4" fill="#d6f477" opacity=".8"/>
        </g>
      </g>
      <path d="M-32 1 C-29 -22 -12 -31 8 -27 C25 -23 32 -10 34 2" fill="none" stroke="#37231e" stroke-width="5.5" stroke-linecap="round"/>
      <path transform="scale(${side === 1 ? -1 : 1} 1)" d="M-28 -10 Q-38 -11 -42 -20 Q-37 -16 -29 -17 M-22 -19 Q-32 -23 -33 -30 Q-27 -23 -19 -24 M-13 -25 Q-20 -30 -20 -35 Q-15 -28 -9 -27" fill="#38231e" stroke="#38231e" stroke-width="2.3" stroke-linejoin="round"/>
      <path d="M-25 18 Q-6 32 16 23" fill="none" stroke="#c87353" stroke-width="2.2" stroke-linecap="round"/>
    </g>`;
  };
  let art = "";
  if (person === 0) {
    art += skin(
      "M360 312 Q372 297 392 303 Q416 309 445 305 Q471 300 483 319 Q480 341 462 360 Q440 382 414 378 Q386 375 372 353Z",
    );
    if (expression === "encouragement") {
      art += `<path d="M377 322 Q414 345 459 323 Q440 352 414 354 Q394 350 377 322Z" fill="${u("lip")}"/>
        <path d="M378 323 Q414 343 458 324" fill="none" stroke="#88342d" stroke-width="3.8" stroke-linecap="round"/>
        <path d="M404 347 Q417 353 429 348" fill="none" stroke="#ffc2a0" stroke-width="3" stroke-linecap="round"/>`;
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
    const style = expression as AnnieExpression;
    art += skin(
      "M286 242 Q304 231 333 236 Q365 236 381 260 Q394 296 375 321 Q347 333 315 319 Q290 310 286 283Z",
    );
    art += skin(
      "M395 267 Q411 250 441 253 Q471 254 488 276 Q496 311 484 333 Q464 349 433 344 Q404 341 397 318Z",
    );
    art += skin(
      "M296 213 Q306 198 330 200 Q354 200 370 218 L370 230 Q342 228 321 230 L298 232Z",
    );
    art += skin(
      "M401 235 Q413 220 432 222 Q455 226 479 247 L480 266 Q460 267 442 259 L414 249Z",
    );
    art += eye(339, 281, -5, 0, style) + eye(442, 301, 7, 1, style);
    const brows: Record<AnnieExpression, [number, number]> = {
      disgust: [8, -9],
      concern: [-7, 8],
      curiosity: [-11, 5],
      approval: [0, 0],
      amazement: [-9, -8],
    };
    const [a, b] = brows[style];
    const brow = (
      x: number,
      y: number,
      angle: number,
    ) => `<g transform="translate(${x} ${y}) rotate(${angle})">
      <path d="M-33 5 Q-18 -13 4 -11 Q23 -8 33 6 Q11 -1 -3 0 Q-20 0 -33 5Z" fill="${u("brow")}" stroke="#9b3d13" stroke-width="1.8"/>
      <path d="M-23 0 Q-3 -8 15 -3" fill="none" stroke="#ef8a30" stroke-width="2" stroke-linecap="round"/>
    </g>`;
    art += brow(332, 219, a) + brow(443, 248, b + 13);
    art += skin(
      "M317 340 Q333 327 349 331 Q376 338 402 334 Q426 330 437 343 Q430 366 413 383 Q390 396 367 391 Q342 386 327 369Z",
    );
    if (style === "disgust") {
      art += `<path d="M335 359 Q353 341 371 347 Q390 357 415 351 Q399 372 377 371 Q354 365 335 359Z" fill="${u("lip")}"/>
        <path d="M337 359 Q355 344 373 352 Q392 362 413 352 Q398 369 378 365 Q358 359 337 359Z" fill="${u("mouth")}" stroke="#9b4130" stroke-width="2"/>
        <path d="M346 354 Q359 347 373 352 Q392 360 408 354 Q383 365 363 355Z" fill="#fff0dc"/>`;
    } else if (style === "concern") {
      art += `<path d="M341 366 Q371 331 410 362 Q393 374 369 374 Q352 372 341 366Z" fill="${u("lip")}"/>
        <path d="M345 364 Q372 338 405 360 Q390 356 374 357 Q358 356 345 364Z" fill="${u("mouth")}" stroke="#8f392f" stroke-width="2"/>
        <path d="M364 369 Q377 373 391 368" fill="none" stroke="#ffc29a" stroke-width="2.8" stroke-linecap="round"/>`;
    } else if (style === "amazement") {
      art += `<g transform="rotate(8 377 358)">
        <path d="M338 340 Q377 352 414 340 Q409 382 377 385 Q350 382 338 340Z" fill="${u("lip")}"/>
        <path d="M341 342 Q375 351 411 342 Q402 377 377 379 Q353 376 341 342Z" fill="${u("mouth")}" stroke="#72222a" stroke-width="2.4"/>
        <path d="M345 344 Q379 352 407 344 L403 351 Q377 358 350 351Z" fill="#fffceb"/>
        <path d="M358 368 Q377 357 397 368 Q377 387 358 368Z" fill="#ff787a"/>
      </g>`;
    } else {
      art += `<ellipse cx="377" cy="358" rx="13" ry="16" fill="${u("lip")}"/>
        <ellipse cx="377" cy="357" rx="9" ry="11" fill="${u("mouth")}" stroke="#973f32" stroke-width="2"/>
        <path d="M371 349 Q377 344 384 349 L382 353 Q377 351 372 353Z" fill="#fff2df"/>
        <ellipse cx="378" cy="363" rx="5" ry="4" fill="#f47c74"/>`;
    }
  }
  return `<svg class="reaction-art" viewBox="0 0 724 724" aria-hidden="true" focusable="false">${defs}${art}</svg>`;
}
