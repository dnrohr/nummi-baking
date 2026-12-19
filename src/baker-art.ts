import type { Look } from "./avatar";

// Coordinates in the local head frame, with the eyes centered at (360,312).
// Restore skin, ears and ribbon bows after coloring the hair from edge to edge.
export const facePaths: Record<Look["hair"], string> = {
  Waves:
    "M231 273 C287 249 316 191 343 170 Q373 151 407 163 C457 168 461 236 484 266 Q493 299 484 347 C519 280 546 391 475 392 Q468 425 412 446 Q365 468 332 455 C275 434 253 424 242 393 C179 401 175 301 217 326 L231 347 Q224 307 231 273Z",
  Braids:
    "M231 298 L253 250 C316 239 313 159 364 167 C423 153 424 228 475 245 Q498 278 490 345 C523 279 554 389 478 393 Q468 425 415 447 Q364 471 329 454 Q261 432 244 392 C184 404 176 301 219 325 L235 350Z M167 502 Q181 492 207 505 L221 514 Q258 492 275 505 Q292 528 272 549 L224 539 Q186 551 173 548 Q160 536 167 502Z M441 502 Q459 492 492 511 Q534 491 548 506 Q562 522 547 549 L497 539 Q452 550 446 544 Q434 523 441 502Z",
  Ponytail:
    "M231 300 L247 260 C305 241 306 156 359 157 Q380 154 395 163 C445 153 463 207 488 270 Q497 310 490 347 C526 282 555 391 479 396 Q464 428 410 450 Q362 472 321 456 Q257 433 242 396 C182 405 174 296 221 330 L235 352Z",
  Buns: "M228 304 C263 256 272 148 366 163 C445 144 454 244 493 294 L491 348 C528 278 551 395 479 396 Q465 425 409 450 Q359 474 322 455 Q253 430 242 395 C180 404 176 292 222 330 L235 351Z",
};

// Follow the scalloped shoe openings below both socks. Coordinates measured on
// a 2x detail of the first outfit with small registration offsets per dress.
export const sneakerOffsets = [0, 3, -8, -9] as const;
export const sneakers =
  "M77 134 Q86 78 102 59 Q109 44 124 44 L125 65 Q133 74 154 72 Q183 42 240 54 L247 46 L250 56 Q260 67 286 64 Q335 43 368 67 L402 101 Q440 113 438 159 Q397 181 316 170 Q258 210 166 179 Q99 159 77 134Z";

export function shoeFilter(id: string, color: Look["shoes"]) {
  if (color === "Purple") return "";
  const ramp =
    color === "Gold"
      ? ["0 .47 .97 1 1", "0 .23 .59 .83 1", "0 .02 .04 .28 1"]
      : ["0 .55 .94 1 1", "0 .02 .15 .52 1", "0 .19 .46 .72 1"];
  // Blue minus green isolates purple fabric. Leave the stars, white laces,
  // neutral highlights and dark ink untouched, including at antialiased edges.
  return `<filter id="${id}-fabric" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%">
    <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 -5 5 0 -.57" result="purple"/>
    <feColorMatrix in="SourceGraphic" type="saturate" values="0"/>
    <feComponentTransfer>${["R", "G", "B"].map((ch, i) => `<feFunc${ch} type="table" tableValues="${ramp[i]}"/>`).join("")}</feComponentTransfer>
    <feComposite in2="purple" operator="in"/>
  </filter>`;
}
