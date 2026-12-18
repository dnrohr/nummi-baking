import './avatar.css';

export const hairStyles = ['Waves', 'Braids', 'Ponytail', 'Buns'] as const;
export const hairColors = ['Blonde', 'Copper', 'Brown', 'Cocoa', 'Black', 'Silver', 'Pink', 'Purple', 'Blue', 'Mint', 'Teal', 'Rainbow'] as const;
export const hats = ['None', 'Unicorn', 'Bow', 'Flowers', 'Stars'] as const;
export const glasses = ['None', 'Gold', 'Heart', 'Star', 'Round'] as const;
export const necklaces = ['None', 'Heart', 'Star'] as const;
export const earrings = ['None', 'Heart', 'Star'] as const;
export const bracelets = ['None', 'Pink', 'Purple'] as const;
export const shoes = ['Purple', 'Pink', 'Gold'] as const;
export interface Look {
  d: 0 | 1 | 2 | 3;
  hair: typeof hairStyles[number];
  color: typeof hairColors[number];
  hat: typeof hats[number];
  eyes: typeof glasses[number];
  neck: typeof necklaces[number];
  ears: typeof earrings[number];
  wrist: typeof bracelets[number];
  shoes: typeof shoes[number];
}
export const defaultLook: Look = { d: 3, hair: 'Waves', color: 'Copper', hat: 'Unicorn', eyes: 'Gold', neck: 'None', ears: 'None', wrist: 'None', shoes: 'Purple' };
const dressNames = ['Strawberry', 'Cupcake', 'Cloud', 'Star'] as const;
const optional = new Set<keyof Look>(['hat', 'eyes', 'neck', 'ears', 'wrist']);
const options = { hair: hairStyles, color: hairColors, hat: hats, eyes: glasses, neck: necklaces, ears: earrings, wrist: bracelets, shoes };

/** Accepts the original game's partial saved looks as well as current looks. */
export function normalizeLook(value: unknown): Look {
  if (!value || typeof value !== 'object') return { ...defaultLook };
  const v = value as Record<string, unknown>;
  const out = { ...defaultLook };
  if (typeof v.d === 'number' && Number.isInteger(v.d) && v.d >= 0 && v.d <= 3) out.d = v.d as Look['d'];
  for (const key of Object.keys(options) as (keyof typeof options)[]) {
    const val = v[key];
    if (typeof val === 'string' && (options[key] as readonly string[]).includes(val)) Object.assign(out, { [key]: val });
    else if (val === '' && optional.has(key)) Object.assign(out, { [key]: 'None' });
  }
  const legacy: Partial<Record<keyof Look, Record<string, string>>> = {
    hat: { '🦄': 'Unicorn', '🎀': 'Bow', '🌸': 'Flowers', '⭐': 'Stars' },
    eyes: { '👓': 'Gold', '💗': 'Heart', '🌟': 'Star' },
    neck: { '💖': 'Heart', '💫': 'Star' }, ears: { '❤️': 'Heart', '⭐': 'Star' }, wrist: { '🩷': 'Pink', '💜': 'Purple' },
  };
  for (const key of Object.keys(legacy) as (keyof Look)[]) {
    const val = v[key];
    if (typeof val === 'string' && legacy[key]?.[val]) Object.assign(out, { [key]: legacy[key]![val] });
  }
  return out;
}

const ink = '#713718';
const star = (x: number, y: number, r: number, fill: string, stroke = ink) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 5, s = i % 2 ? r * .48 : r;
    return `${x + Math.cos(a) * s},${y + Math.sin(a) * s}`;
  }).join(' ');
  return `<polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-linejoin="round"/>`;
};
const heart = (x: number, y: number, s: number, fill: string, stroke = ink) => `<path d="M${x} ${y + s * .85} C${x - s * 1.8} ${y - s * .1} ${x - s * .8} ${y - s * 1.2} ${x} ${y - s * .45} C${x + s * .8} ${y - s * 1.2} ${x + s * 1.8} ${y - s * .1} ${x} ${y + s * .85}Z" fill="${fill}" stroke="${stroke}" stroke-linejoin="round"/>`;
const flower = (x: number, y: number, r: number, color: string) => `<g stroke="${ink}" stroke-width="1.7">${Array.from({ length: 5 }, (_, i) => {
  const a = i * Math.PI * 2 / 5 - Math.PI / 2;
  return `<circle cx="${x + Math.cos(a) * r * .65}" cy="${y + Math.sin(a) * r * .65}" r="${r * .48}" fill="${color}"/>`;
}).join('')}<circle cx="${x}" cy="${y}" r="${r * .36}" fill="#ffcf43"/></g>`;
const bow = (x: number, y: number, s: number, fill: string) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${fill}" stroke="${ink}" stroke-width="2" stroke-linejoin="round"><path d="M-3 0 Q-17 -15 -21 -8 Q-25 2 -19 10 Q-13 13 -3 4 L-13 17 L-3 14 L2 5 L11 17 L19 13 L8 2 Q24 13 23 -1 Q24 -13 15 -10 Q8 -8 3 0Z"/><rect x="-5" y="-5" width="10" height="13" rx="4"/><path d="M-17 -5 Q-11 -6 -7 -2 M17 -5 Q11 -6 7 -2" fill="none" stroke="#fff1cf"/></g>`;
const palette: Record<Look['color'], [string, string, string]> = {
  Blonde: ['#fff0a0','#e9a63c','#a05a21'], Copper: ['#ffd06d','#ed7820','#a33a0b'], Brown: ['#dc9961','#9a542e','#582b1c'], Cocoa: ['#b27a55','#69402d','#382117'], Black: ['#776276','#382b3b','#201a2a'], Silver: ['#fff9ed','#c5b9c8','#82778f'], Pink: ['#ffd2e6','#ec5c9f','#a62c72'], Purple: ['#e4b4ff','#a75cde','#6831a5'], Blue: ['#bde7ff','#4c9fe6','#2761aa'], Mint: ['#c9ffd0','#55c990','#25825c'], Teal: ['#a9fff2','#29b8b3','#137c8c'], Rainbow: ['#ffd775','#ef75aa','#8b61d8'],
};
const dressPalette: [string, string, string][] = [ ['#ff777b','#e7334f','#9d2140'], ['#8cf1ba','#30bb79','#137e55'], ['#87dcff','#32a8ee','#2364b1'], ['#f776dd','#cf28a9','#812078'] ];
let serial = 0;

/** Transparent, scalable baker illustration. Each instance owns its SVG definitions. */
export function avatar(input: Look): SVGSVGElement {
  const l = normalizeLook(input), id = `baker-${++serial}`, p = palette[l.color], d = dressPalette[l.d];
  const u = (name: string) => `url(#${id}-${name})`;
  const grad = (name: string, colors: string[], diagonal = false) => `<linearGradient id="${id}-${name}" x1="0" y1="0" x2="${diagonal ? '1' : '.2'}" y2="1">${colors.map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const hair = u('hair'), cloth = u('cloth'), skin = u('skin'), gold = u('gold');
  const hairBack = `<path d="M101 124 Q91 93 119 75 Q147 53 184 65 Q218 53 247 82 Q268 104 258 140 Q279 157 272 186 Q291 209 274 232 Q284 257 264 272 Q246 287 222 271 L136 273 Q116 289 95 272 Q75 259 84 239 Q65 220 80 201 Q71 180 87 162 Q89 142 101 124Z" fill="${hair}"/>`;
  const curl = (x: number, y: number, flip = 1) => `<g transform="translate(${x} ${y}) scale(${flip} 1)"><path d="M0 0 Q-24 15 -16 32 Q-9 44 -18 51 Q-26 55 -28 45 Q-36 62 -20 66 Q-2 69 4 53 Q10 37 1 26 Q-7 14 0 0Z" fill="${hair}"/><path d="M-8 14 Q-22 29 -13 43 Q-8 55 -19 60 M-18 18 Q-29 31 -23 41" fill="none" stroke="${p[0]}" stroke-width="2.4" opacity=".8"/></g>`;
  const braid = (x: number, flip = 1) => `<g transform="translate(${x} 201) scale(${flip} 1)">${Array.from({ length: 5 }, (_, i) => `<g transform="translate(0 ${i * 13})"><path d="M0 0 Q-16 -3 -12 8 Q-8 17 2 18 Q11 13 9 8Z" fill="${hair}"/><path d="M1 2 Q16 -4 15 7 Q14 14 1 19 L-5 13Z" fill="${hair}"/><path d="M-8 4 L0 10" stroke="${p[0]}" fill="none"/></g>`).join('')}${bow(0, 68, .55, '#f45eae')}</g>`;
  const backStyle = l.hair === 'Braids' ? braid(103) + braid(253, -1) : l.hair === 'Ponytail' ? `<g transform="translate(25 -25) scale(1.1)">${curl(81, 155)}${curl(74, 195)}</g>${bow(102, 140, .65, '#ed58ac')}` : l.hair === 'Buns' ? `<g fill="${hair}"><circle cx="104" cy="85" r="25"/><circle cx="253" cy="85" r="25"/></g><g fill="none" stroke="${p[0]}"><path d="M88 83 Q105 64 119 84 Q125 99 107 104 M238 83 Q255 64 268 84 Q271 99 255 104"/></g>` : '';
  const loose = l.hair === 'Waves' ? curl(101, 177) + curl(258, 177, -1) + curl(112, 207) + curl(246, 207, -1) : '';
  const eyes = (x: number) => `<g transform="translate(${x} 0)"><g class="baker-eyes"><path d="M-22 166 Q-20 141 0 141 Q21 142 22 166 Q20 187 0 189 Q-20 186 -22 166Z" fill="#fff9e8" stroke-width="2.7"/><ellipse cx="1" cy="166" rx="14" ry="20" fill="${u('iris')}" stroke="#563619" stroke-width="2"/><ellipse cx="2" cy="163" rx="7.7" ry="13" fill="#302919" stroke="none"/><circle cx="-3" cy="154" r="5.1" fill="white" stroke="none"/><circle cx="8" cy="159" r="2.6" fill="white" stroke="none"/><path d="M-6 177 Q1 185 9 177" fill="none" stroke="#e4ff83" stroke-width="2"/></g></g><path d="M${x-22} 160 Q${x-23} 150 ${x-28} 146 M${x-19} 151 L${x-24} 142" fill="none" stroke-width="2.5"/>`;
  const hairFront = `<path d="M102 151 Q98 119 115 96 Q143 67 182 78 Q208 67 233 85 Q255 99 257 139 Q247 135 238 118 Q222 93 207 98 Q192 103 173 124 Q148 148 125 151 Q115 153 111 146 Q108 159 102 163Z" fill="${hair}"/><path d="M111 139 Q129 146 158 122 Q180 103 192 91 Q160 91 139 112 Q124 127 111 132" fill="none" stroke="${p[0]}" stroke-width="4"/><path d="M122 137 Q143 132 163 111 M146 98 Q161 87 180 86 M216 89 Q244 102 250 124" stroke="${p[0]}" fill="none" stroke-width="2.6"/><path d="M119 119 Q132 101 149 96 M188 89 Q198 84 208 85" fill="none" stroke="${p[2]}" stroke-width="1.7"/>`;
  const hat = l.hat === 'None' ? '' : `<path d="M104 129 Q113 74 176 70 Q233 65 253 125 Q226 87 182 82 Q130 83 104 129Z" fill="${u('pink')}" stroke-width="2.8"/>${l.hat === 'Unicorn' ? `<g fill="#fff5df"><path d="M122 84 Q105 75 110 50 Q131 50 145 76Z"/><path d="M213 76 Q226 48 245 48 Q251 72 234 86Z"/></g><g fill="#f69b9c" stroke="#c36457" stroke-width="1.5"><path d="M120 72 Q113 59 115 55 Q130 61 135 74Z"/><path d="M222 74 Q233 56 240 54 Q242 68 234 78Z"/></g><path d="M169 72 Q172 51 180 28 Q188 43 193 68 Q185 78 169 72Z" fill="${gold}"/><path d="M174 56 Q183 56 188 47 M172 66 Q185 66 191 56 M178 44 Q183 43 184 39" fill="none" stroke="#a65b18" stroke-width="1.7"/>${flower(145, 80, 12, '#ef61ad')}` : l.hat === 'Bow' ? bow(180, 72, 1.15, '#ec5aa6') : l.hat === 'Flowers' ? flower(151, 78, 11, '#fb81be') + flower(176, 70, 12, '#ffe589') + flower(202, 76, 11, '#b491ee') : star(157, 77, 11, gold) + star(181, 70, 14, gold) + star(205, 77, 10, gold)}`;
  const frame = l.eyes === 'None' ? '' : `<g fill="#fff9db" fill-opacity=".12" stroke="${l.eyes === 'Gold' ? '#a45a17' : l.eyes === 'Heart' ? '#c73871' : l.eyes === 'Star' ? '#bf7221' : '#9b51bc'}" stroke-width="3.3">${[148,212].map(x => l.eyes === 'Heart' ? heart(x, 165, 20, '#fff9db', '#c73871') : l.eyes === 'Star' ? star(x, 165, 26, '#fff9db', '#bf7221') : `<circle cx="${x}" cy="165" r="25"/>`).join('')}<path d="M173 161 Q180 154 187 161 M123 160 L113 155 M237 160 L246 155" fill="none"/></g>${l.eyes === 'Gold' ? `<g fill="none" stroke="#ffe094" stroke-width="1.5"><circle cx="148" cy="165" r="22"/><circle cx="212" cy="165" r="22"/></g>` : ''}`;
  const motif = l.d === 0 ? `<pattern id="${id}-pattern" width="17" height="17" patternUnits="userSpaceOnUse"><rect width="17" height="17" fill="#ff9c9b"/><path d="M0 0H8.5V17H0Z M0 0H17V8.5H0Z" fill="#e53b58" opacity=".7"/></pattern>` : l.d === 2 ? `<pattern id="${id}-pattern" width="40" height="29" patternUnits="userSpaceOnUse"><rect width="40" height="29" fill="#53bdf2"/><path d="M5 17 Q1 12 7 10 Q10 5 15 9 Q22 7 23 13 Q27 18 19 19Z" fill="#d3f4ff"/></pattern>` : `<pattern id="${id}-pattern" width="36" height="31" patternUnits="userSpaceOnUse"><rect width="36" height="31" fill="${d[1]}"/>${l.d === 3 ? star(10, 10, 4, '#ffbce7', 'none') : `<circle cx="10" cy="10" r="3" fill="#b9ffd6"/>`}</pattern>`;
  const emblem = l.d === 0 ? `<path d="M169 302 Q170 290 180 295 Q191 290 192 302 Q190 312 180 319 Q170 312 169 302Z" fill="#f54955"/><path d="M173 296 L180 291 L187 296 L181 299Z" fill="#59a94e"/>` : l.d === 1 ? `<g transform="translate(180 306)"><path d="M-10 0 L-7 12 H7 L10 0Z" fill="#f7b84b"/><path d="M-12 0 Q-15 -7 -7 -9 Q-8 -15 0 -16 Q8 -14 7 -9 Q15 -6 11 0Z" fill="#ffc4db"/><circle cy="-17" r="3" fill="#f44e6b"/></g>` : l.d === 2 ? `<path d="M164 310 Q159 301 167 299 Q172 290 180 297 Q189 290 193 301 Q200 308 191 312Z" fill="#dff8ff"/>` : star(180, 305, 15, gold, '#a45a17');
  const shoeColor = l.shoes === 'Pink' ? '#ed54a2' : l.shoes === 'Gold' ? '#efa929' : '#a456e0';
  const shoe = (x: number, flip: number) => `<g transform="translate(${x} 0) scale(${flip} 1)"><path d="M-13 550 Q-9 544 3 545 Q15 546 17 559 Q30 565 29 579 Q25 588 -2 587 L-21 585 Q-26 579 -22 568Z" fill="${shoeColor}"/><path d="M-24 578 Q-9 583 9 580 Q22 580 29 576 L29 583 Q22 591 1 591 L-19 589 Q-26 587 -24 578Z" fill="#fff3d8"/><path d="M-12 555 Q-2 550 10 557 M-13 562 Q-3 556 11 564 M-13 569 Q-3 563 11 571" fill="none" stroke="#fff1e1" stroke-width="3"/>${star(17, 570, 6, gold, '#995421')}</g>`;
  const accessory = (kind: string, x: number, y: number, s: number) => kind === 'Heart' ? heart(x, y, s, '#f765a1', '#a54b36') : star(x, y, s, gold, '#a45a17');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 360 610');
  svg.setAttribute('class', 'baker-avatar');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `${dressNames[l.d]} baker with ${l.color.toLowerCase()} ${l.hair.toLowerCase()} hair`);
  svg.innerHTML = `<defs>${grad('hair', l.color === 'Rainbow' ? ['#ff8caa','#ffd76a','#69d998','#61b7f0','#aa6bea'] : [p[0],p[1],p[2]], true)}${grad('cloth', [d[0],d[1],d[2]])}${grad('skin', ['#ffe0ad','#ffc58c','#ed945d'], true)}${grad('gold', ['#fff7b4','#ffc334','#e48514'])}${grad('pink', ['#ffb8e3','#ed3fa8','#ad1b83'])}${grad('iris', ['#658121','#89ae32','#d0e75c'])}${motif}</defs>
    <ellipse cx="180" cy="594" rx="76" ry="11" fill="#9c4560" opacity=".19"/>
    <g class="baker-float" stroke="${ink}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
    ${hairBack}${backStyle}${loose}
    <g fill="${skin}"><path d="M140 478 L141 548 Q149 558 162 550 L167 487Z"/><path d="M194 487 L198 549 Q211 557 222 547 L219 480Z"/></g>
    <g fill="#fff3db"><path d="M140 526 Q150 533 164 527 L164 549 Q151 559 140 549Z"/><path d="M197 527 Q211 532 220 524 L223 548 Q212 557 198 550Z"/><path d="M138 526 Q139 520 145 524 Q151 519 157 524 Q163 520 166 525 L166 531 Q162 535 158 531 Q153 537 148 532 Q141 536 138 531Z"/><path d="M195 526 Q198 520 203 524 Q208 519 214 523 Q220 519 223 525 L224 531 Q219 536 215 532 Q209 537 204 532 Q197 537 195 531Z"/></g>
    ${shoe(151, -1)}${shoe(211, 1)}
    <path d="M145 350 Q115 365 104 390 Q98 402 113 404 Q124 407 142 385 L145 350Z M216 350 Q246 365 256 390 Q264 405 247 404 Q234 402 217 384Z" fill="${u('pink')}"/>
    <path d="M145 254 Q131 248 117 259 Q102 269 99 291 Q91 301 102 315 Q116 326 132 313 L143 302 L217 302 L228 313 Q245 327 258 313 Q270 302 260 290 Q256 269 242 259 Q228 250 214 254Z" fill="#fff0d8"/>
    <path d="M115 264 Q106 278 110 291 M245 264 Q254 277 250 292" fill="none" stroke="#e2b58f" stroke-width="2.4"/>
    <path d="M166 218 L164 251 Q154 256 148 259 Q158 282 180 283 Q202 280 212 259 Q199 254 196 247 L195 219Z" fill="${skin}"/>
    <path d="M155 252 Q154 270 179 278 Q164 292 150 277 Q143 269 143 258Z M205 252 Q207 269 181 278 Q198 292 210 277 Q218 269 217 258Z" fill="#fff5e0"/>
    <path d="M137 256 L150 252 L157 290 H143Z M211 252 L224 256 L216 291 H204Z" fill="${cloth}"/>
    <path d="M140 280 Q179 288 220 280 L216 342 Q220 360 229 372 Q253 408 271 470 Q258 483 235 486 Q221 495 203 491 Q181 501 158 493 Q138 496 124 486 Q104 485 89 473 Q108 407 133 370 Q142 355 144 341Z" fill="${cloth}"/>
    <path d="M143 286 Q180 292 218 285 L215 338 Q182 347 145 338Z" fill="${cloth}"/>
    ${emblem}<g fill="#fff2c7" stroke="#a45a17" stroke-width="1.4"><circle cx="146" cy="287" r="3.4"/><circle cx="214" cy="287" r="3.4"/></g>
    <path d="M143 338 Q179 348 217 338 L220 352 Q180 364 140 352Z" fill="${cloth}"/>
    <path d="M142 355 Q125 393 105 461 Q112 469 126 468 Q132 479 145 475 Q160 485 174 478 Q188 487 202 478 Q218 485 232 476 Q246 478 254 466 Q236 400 216 355 Q180 367 142 355Z" fill="#fff1d5"/>
    <path d="M146 355 Q126 402 112 457 Q119 464 130 460 Q135 473 147 468 Q159 478 174 471 Q189 479 202 470 Q218 477 229 468 Q242 472 247 462 Q230 400 212 355 Q179 366 146 355Z" fill="${u('pattern')}"/>
    <g fill="none" stroke="${d[2]}" opacity=".65" stroke-width="2"><path d="M137 363 Q118 396 107 435 M151 365 Q139 400 135 419 M211 364 Q225 398 231 421 M224 362 Q242 389 253 434 M162 482 L160 491 M201 481 L204 490"/></g>
    <g fill="${skin}"><path d="M105 307 Q109 338 116 354 Q123 369 146 388 L167 407 Q171 416 181 416 Q188 414 184 407 L166 386 Q145 362 139 345 L132 306Z"/><path d="M227 306 L220 345 Q211 364 193 385 L177 401 Q173 409 179 411 Q187 413 193 407 L218 386 Q240 369 245 350 Q251 331 253 308Z"/></g>
    <path d="M99 303 Q104 309 112 306 Q118 314 125 307 Q131 314 138 308 L138 316 Q132 324 125 318 Q117 325 111 317 Q103 322 100 315Z M222 308 Q229 313 235 307 Q242 314 248 307 Q255 311 260 303 L260 315 Q254 322 248 318 Q242 324 235 318 Q228 324 222 316Z" fill="#fff1d8"/>
    <path d="M163 387 Q179 383 192 395 Q198 400 194 404 Q191 407 186 403 L181 399 Q191 410 185 413 Q182 415 177 409 Q185 419 177 420 Q169 416 163 406" fill="${skin}"/><path d="M173 398 L183 407 M169 402 L177 411" fill="none" stroke="#bc7148" stroke-width="1.4"/>
    ${l.wrist !== 'None' ? `<path d="M140 376 Q146 369 152 369 L158 376 Q151 378 146 384Z" fill="${l.wrist === 'Pink' ? '#f16eaa' : '#ae70eb'}"/>` : ''}
    ${l.neck !== 'None' ? `<path d="M162 257 Q165 270 180 275 Q195 270 198 257" fill="none" stroke="#d8952b" stroke-width="2.4"/>${accessory(l.neck,180,276,6)}` : ''}
    <g fill="${skin}"><ellipse cx="113" cy="179" rx="12" ry="16"/><ellipse cx="247" cy="179" rx="12" ry="16"/><path d="M111 140 Q112 101 151 88 Q179 77 207 89 Q244 105 249 142 L243 186 Q241 211 221 226 Q197 242 179 245 Q159 241 138 229 Q118 216 115 193Z"/></g>
    <path d="M107 179 Q112 170 118 183 M252 179 Q248 170 242 183" fill="none" stroke="#ce8052" stroke-width="2"/>
    ${l.ears !== 'None' ? accessory(l.ears,113,195,6) + accessory(l.ears,247,195,6) : ''}
    <g fill="#965023" stroke="none"><path d="M131 133 Q143 121 156 129 Q160 131 159 134 Q147 131 132 137Z M198 133 Q200 123 212 125 Q222 127 229 137 Q212 130 200 136Z"/></g>
    ${eyes(148)}${eyes(212)}
    <g fill="#f38269" stroke="none" opacity=".48"><ellipse cx="129" cy="194" rx="11" ry="5"/><ellipse cx="229" cy="194" rx="11" ry="5"/></g>
    <path d="M177 180 Q171 187 177 189 Q182 191 185 187" fill="none" stroke="#be6943" stroke-width="1.8"/><path d="M175 183 Q179 180 182 183" stroke="#fff0c0" fill="none" stroke-width="2"/>
    <g class="baker-smile"><path d="M163 202 Q180 208 197 201 Q192 219 179 220 Q168 219 163 202Z" fill="#813523"/><path d="M165 203 Q181 207 195 203 Q188 211 179 211 Q171 211 165 203Z" fill="#fff5df" stroke="none"/><path d="M172 216 Q180 210 188 216 Q180 222 172 216Z" fill="#f47770" stroke="none"/></g>
    ${hairFront}${hat}${frame}
    </g>`;
  return svg;
}

// Small illustrated objects for the wardrobe shelves.
function optionArt(key: keyof Look, value: string): string {
  let art = '';
  const pink = '#ef61ae', yellow = '#ffc94f', blue = '#6ac9ef';
  if (key === 'd') {
    const n = Number(value), c = dressPalette[n];
    art = `<path d="M19 8 L25 7 L27 18 H33 L35 7 L41 8 L39 22 Q42 32 53 49 Q46 56 37 53 Q30 58 23 53 Q13 56 7 50 Q17 32 21 22Z" fill="${c[1]}"/><path d="M20 18 Q30 21 40 18 L39 28 Q30 31 21 28Z" fill="${c[0]}"/><path d="M22 29 Q15 39 13 48 Q18 53 23 49 Q29 54 35 49 Q41 54 47 48 Q42 38 38 29Z" fill="${c[0]}"/>${n === 0 ? heart(30, 23, 4, '#ed354f') : n === 1 ? `<circle cx="30" cy="23" r="4" fill="#ffdd83"/>` : n === 2 ? `<path d="M23 24 Q21 18 26 19 Q30 14 34 19 Q39 19 38 24Z" fill="#effcff"/>` : star(30, 22, 6, yellow)}<path d="M18 42 L21 34 M40 35 L44 42" fill="none" stroke="#fff0d8"/>`;
  } else if (key === 'hair') {
    art = `<path d="M15 24 Q12 6 30 5 Q48 6 46 24 L47 40 Q44 48 39 45 L20 45 Q12 48 12 39Z" fill="#d57432"/>${value === 'Buns' ? `<circle cx="14" cy="12" r="7" fill="#d57432"/><circle cx="46" cy="12" r="7" fill="#d57432"/>` : value === 'Ponytail' ? `<path d="M14 21 Q2 14 5 33 Q9 42 3 47 Q17 47 18 33Z" fill="#d57432"/>` : ''}<path d="M17 22 Q18 13 30 13 Q43 14 43 24 L41 32 Q37 40 30 42 Q21 40 18 32Z" fill="#ffd3a2"/><path d="M15 23 Q14 8 31 8 Q43 8 45 20 Q37 14 34 16 Q24 26 15 25Z" fill="#e78137"/><g fill="#713718" stroke="none"><circle cx="24" cy="28" r="2"/><circle cx="36" cy="28" r="2"/></g><path d="M26 34 Q30 38 34 34" fill="none"/>${value === 'Braids' ? `<path d="M15 32 Q9 38 15 43 Q10 48 17 54 L21 49 Q16 44 20 39Z M44 32 Q51 38 45 43 Q50 48 43 54 L39 49 Q44 44 40 39Z" fill="#d57432"/>` : ''}`;
  } else if (key === 'hat') {
    if (value === 'Unicorn') art = `<path d="M8 42 Q15 19 30 19 Q46 19 52 42" fill="none" stroke="${pink}" stroke-width="6"/><path d="M15 26 Q8 17 12 8 Q21 10 24 20 M38 21 Q44 9 50 8 Q54 19 44 27" fill="#fff1d7"/><path d="M25 20 L30 3 L36 20Z" fill="${yellow}"/>${flower(19, 26, 6, pink)}`;
    if (value === 'Bow') art = bow(30, 26, 1, pink);
    if (value === 'Flowers') art = flower(16, 29, 8, pink) + flower(30, 22, 9, '#fba8d4') + flower(44, 29, 8, '#b797f4');
    if (value === 'Stars') art = star(18, 30, 9, yellow) + star(32, 20, 11, yellow) + star(46, 30, 8, yellow);
  } else if (key === 'eyes' && value !== 'None') {
    art = `<path d="M25 29 Q30 24 35 29 M4 26 L10 29 M50 29 L56 26" fill="none" stroke="#a55e24" stroke-width="3"/>${[17,43].map(x => value === 'Heart' ? heart(x, 30, 10, '#ff97b9', '#a93764') : value === 'Star' ? star(x, 30, 12, yellow, '#a55e24') : `<circle cx="${x}" cy="30" r="10" fill="${value === 'Gold' ? '#fff0bd' : '#bb9af4'}" stroke="#a55e24" stroke-width="3"/>`).join('')}`;
  } else if (key === 'neck' && value !== 'None') {
    art = `<path d="M9 13 Q14 43 30 45 Q46 43 51 13" fill="none" stroke="#cc862c" stroke-width="3"/>${Array.from({length: 9}, (_,i) => { const x = 11 + i * 4.8, y = 15 + 27 * Math.sin(i * Math.PI / 8); return `<circle cx="${x}" cy="${y}" r="2.8" fill="${yellow}"/>`; }).join('')}${value === 'Heart' ? heart(30, 45, 7, pink) : star(30, 45, 8, yellow)}`;
  } else if (key === 'ears' && value !== 'None') {
    art = [17,43].map(x => `<circle cx="${x}" cy="13" r="4" fill="${yellow}"/><path d="M${x} 17 V24" stroke="#a55e24"/>${value === 'Heart' ? heart(x, 31, 8, pink) : star(x, 31, 9, yellow)}`).join('');
  } else if (key === 'wrist' && value !== 'None') {
    art = `<ellipse cx="30" cy="29" rx="19" ry="11" fill="none" stroke="${value === 'Pink' ? pink : '#a966e7'}" stroke-width="5"/>${Array.from({length: 7}, (_, i) => `<circle cx="${13 + i * 5.6}" cy="${31 + 8 * Math.sin(i * Math.PI / 6)}" r="3.8" fill="${value === 'Pink' ? '#f783bc' : '#bf86ef'}"/>`).join('')}`;
  } else if (key === 'shoes') {
    const c = value === 'Purple' ? '#a456e0' : value === 'Pink' ? pink : yellow;
    art = `<path d="M14 19 Q20 15 28 21 L34 31 Q49 31 52 40 Q51 46 34 47 L12 45 Q8 39 12 31Z" fill="${c}"/><path d="M10 39 Q30 45 52 39 L52 45 Q44 51 13 48Z" fill="#fff3d8"/><path d="M19 23 L27 25 M17 29 L29 31 M17 35 L29 36" fill="none" stroke="#fff1d8"/>${star(39, 34, 5, yellow)}`;
  }
  if (value === 'None') art = `<circle cx="30" cy="30" r="12" fill="none" stroke="#a7777a" stroke-width="2.5"/><path d="M22 38 L38 22" stroke="#a7777a" stroke-width="2.5"/>`;
  return `<svg viewBox="0 0 60 60" aria-hidden="true" focusable="false"><g stroke="#713718" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${art}</g></svg>`;
}

function roomArt(): string {
  return `<svg class="wardrobe-room" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <defs><linearGradient id="ward-wall" x2="0" y2="1"><stop stop-color="#fa9ab8"/><stop offset="1" stop-color="#ffd1cf"/></linearGradient><linearGradient id="ward-glass" x2="1" y2="1"><stop stop-color="#80d8ee"/><stop offset=".5" stop-color="#c9f4ee"/><stop offset="1" stop-color="#85c9e4"/></linearGradient><pattern id="ward-stripe" width="68" height="80" patternUnits="userSpaceOnUse"><path d="M0 0 V80 M34 0 V80" stroke="#f48bad" stroke-width="2" opacity=".45"/><path d="M34 35 l4 6 -4 6 -4 -6Z" fill="#fff0d4" opacity=".45"/></pattern><pattern id="ward-tile" width="140" height="68" patternUnits="userSpaceOnUse"><rect width="140" height="68" fill="#f999b6"/><path d="M0 0 H70 V34 H0Z M70 34 H140 V68 H70Z" fill="#ffd4c3"/><path d="M0 0 H140 M0 34 H140 M0 0 V34 M70 34 V68" stroke="#fff0d4" stroke-width="2" opacity=".8"/></pattern></defs>
    <rect width="1600" height="900" fill="url(#ward-wall)"/><rect width="1600" height="730" fill="url(#ward-stripe)"/>
    <path d="M0 0 H1600 V28 H0Z" fill="#f5906f" stroke="#b65d45" stroke-width="5"/><path d="M0 24 H1600" stroke="#ffd381" stroke-width="7"/>
    <path d="M0 712 H1600 V744 H0Z" fill="#f083a6" stroke="#bb5574" stroke-width="4"/><path d="M0 719 H1600" stroke="#ffd58c" stroke-width="5"/><rect y="742" width="1600" height="158" fill="url(#ward-tile)"/>
    <g stroke="#ba623a" stroke-width="5" fill="#ffd48a"><path d="M0 125 Q45 95 82 133 V424 H0Z M1600 125 Q1555 95 1518 133 V424 H1600Z"/><path d="M0 140 Q40 114 67 141 V411 H0Z M1600 140 Q1560 114 1533 141 V411 H1600Z" fill="url(#ward-glass)"/><path d="M0 262 H68 M34 127 V411 M1532 262 H1600 M1566 127 V411" stroke="#ffd491" stroke-width="9"/></g>
    <g fill="#e9629d" stroke="#a84969" stroke-width="4"><path d="M390 0 V56 M1210 0 V56" fill="none"/><path d="M346 90 Q352 51 390 48 Q429 52 434 90Z M1166 90 Q1171 51 1210 48 Q1248 52 1254 90Z"/><path d="M346 90 Q390 104 434 90 M1166 90 Q1210 104 1254 90" fill="#ffe59a"/></g>
    <ellipse cx="800" cy="843" rx="198" ry="38" fill="#ffe8c8" stroke="#d26c8d" stroke-width="6"/><ellipse cx="800" cy="843" rx="173" ry="28" fill="none" stroke="#f7a4b5" stroke-width="4"/>
    <g stroke-linejoin="round"><path d="M650 710 V290 Q650 158 800 139 Q950 158 950 290 V710 Q948 738 920 741 H680 Q653 737 650 710Z" fill="#e79b39" stroke="#a4522a" stroke-width="7"/><path d="M662 705 V290 Q662 170 800 151 Q938 170 938 290 V705 Q937 725 916 728 H684 Q665 724 662 705Z" fill="#ffe09a" stroke="#ffc55b" stroke-width="5"/><path d="M678 700 V290 Q678 186 800 169 Q922 186 922 290 V700 Q922 710 910 712 H690 Q678 710 678 700Z" fill="url(#ward-glass)" stroke="#b96740" stroke-width="4"/><path d="M687 369 L864 201 M681 424 L911 211 M697 684 L920 459" stroke="#efffff" stroke-width="12" opacity=".28"/>${heart(800, 154, 12, '#f16ca4', '#a4522a')}</g>
  </svg>`;
}

const groupLabels: Record<keyof Look, string> = { d: 'Dresses', hair: 'Hairstyle', color: 'Hair color', hat: 'Headwear', eyes: 'Glasses', neck: 'Necklace', ears: 'Earrings', wrist: 'Bracelet', shoes: 'Shoes' };

/** Opens a temporary wardrobe. Only Done sends the new look to the caller. */
export function wardrobe(root: HTMLElement, initial: Look, onDone: (l: Look) => void, onBack: () => void): void {
  let look = normalizeLook(initial);
  const scene = document.createElement('section');
  scene.className = 'wardrobe-scene';
  scene.setAttribute('aria-label', 'Baker wardrobe');
  const group = (key: keyof Look, values: readonly string[]) => `<section class="wardrobe-group wardrobe-group-${key}"><h3>${groupLabels[key]}</h3><div class="wardrobe-options">${values.map((v, i) => {
    const val = key === 'd' ? String(i) : v;
    const label = key === 'd' ? v : v;
    const colorStyle = key === 'color' ? ` style="--swatch:${v === 'Rainbow' ? 'linear-gradient(135deg,#ff7599,#ffd360,#63d59b,#69baff,#ae68e5)' : `linear-gradient(135deg,${palette[v as Look['color']].join(',')})`}"` : '';
    return `<button type="button" class="wardrobe-option${key === 'color' ? ' wardrobe-swatch' : ''}" data-key="${key}" data-value="${val}" aria-label="${groupLabels[key]}: ${label}" title="${label}"${colorStyle}>${key === 'color' ? '<span class="swatch-shine"></span>' : optionArt(key, val)}<span class="option-caption">${label}</span></button>`;
  }).join('')}</div></section>`;
  scene.innerHTML = `${roomArt()}<header class="wardrobe-header"><button type="button" class="wardrobe-back" data-action="back" aria-label="Back to bakery"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M15 5 L4 16 L15 27 V21 H28 V11 H15Z" fill="currentColor" stroke="#713718" stroke-width="2" stroke-linejoin="round"/></svg><span>Back</span></button><div class="wardrobe-sign"><span class="wardrobe-eyebrow">The baker’s studio</span><h2>Dress Up</h2></div></header>
    <div class="wardrobe-body"><div class="wardrobe-panel wardrobe-left">${group('d', dressNames)}${group('hair', hairStyles)}${group('color', hairColors)}</div>
    <div class="wardrobe-preview" aria-live="off"></div>
    <div class="wardrobe-panel wardrobe-right">${group('hat', hats)}${group('eyes', glasses)}${group('neck', necklaces)}${group('ears', earrings)}${group('wrist', bracelets)}${group('shoes', shoes)}</div></div>
    <footer class="wardrobe-footer"><span class="wardrobe-hint">Choose your look</span><button type="button" class="wardrobe-done" data-action="done"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 16 L12 25 L28 7" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>Done</button></footer>`;
  const update = () => {
    scene.querySelector('.wardrobe-preview')!.replaceChildren(avatar(look));
    scene.querySelectorAll<HTMLButtonElement>('[data-key]').forEach(b => {
      const key = b.dataset.key as keyof Look;
      b.setAttribute('aria-pressed', String(String(look[key]) === b.dataset.value));
    });
  };
  scene.addEventListener('click', e => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button');
    if (!b || !scene.contains(b)) return;
    if (b.dataset.action === 'back') { onBack(); return; }
    if (b.dataset.action === 'done') { onDone({ ...look }); return; }
    const key = b.dataset.key as keyof Look | undefined, value = b.dataset.value;
    if (!key || value === undefined) return;
    const next = optional.has(key) && String(look[key]) === value ? 'None' : key === 'd' ? Number(value) : value;
    look = normalizeLook({ ...look, [key]: next });
    update();
  });
  scene.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); onBack(); } });
  root.replaceChildren(scene);
  update();
}
