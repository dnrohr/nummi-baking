import './avatar.css';
import facesSheet from './art/faces.png';
import dressesSheet from './art/dresses.png';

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
let serial = 0;

const faceCenters = [[361, 0], [928, 0], [393, 639], [928, 639]] as const;
const dressCenters = [311, 817, 1329, 1851] as const;
const tint: Record<Look['color'], [number, number, number]> = {
  Blonde: [18, 1, 1.18], Copper: [0, 1, 1], Brown: [-7, 1, .78], Cocoa: [-10, .83, .57],
  Black: [-15, .25, .43], Silver: [0, .04, 1.22], Pink: [315, 1, 1.08], Purple: [265, 1, 1.05],
  Blue: [185, 1, 1.03], Mint: [96, .88, 1.12], Teal: [140, .95, .95], Rainbow: [0, 1, 1],
};

/** A layered illustration composed from the original transparent character sheets. */
export function avatar(input: Look): SVGSVGElement {
  const l = normalizeLook(input), id = `baker-${++serial}`;
  const url = (name: string) => `url(#${id}-${name})`;
  const [cx, row] = faceCenters[hairStyles.indexOf(l.hair)], dc = dressCenters[l.d];
  const image = `<image href="${facesSheet}" width="1254" height="1254" clip-path="${url('source')}"/>`;
  const faceSheet = () => `<svg width="720" height="615" viewBox="${cx - 360} ${row} 720 615" overflow="hidden" preserveAspectRatio="none">${image}</svg>`;
  const headTransform = `translate(${180 - 360 * .384} ${191.4 - 460 * .384}) scale(.384)`;
  const sourceX = cx < 600 ? 0 : 625, sourceY = row ? 625 : 0;
  const filter = (name: string, h: number, s: number, b: number) => `<filter id="${id}-${name}" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%"><feColorMatrix type="hueRotate" values="${h}"/><feColorMatrix type="saturate" values="${s}"/><feComponentTransfer><feFuncR type="linear" slope="${b}"/><feFuncG type="linear" slope="${b}"/><feFuncB type="linear" slope="${b}"/></feComponentTransfer></filter>`;
  const [h, s, b] = tint[l.color];
  const rainbowHues = [320, 18, 90, 155, 220, 275];
  const rainbowDefs = rainbowHues.map((hue, i) => {
    const stops = `<stop offset="0" stop-color="white" stop-opacity="0"/><stop offset="${Math.max(0, (i - 1) / 5)}" stop-color="white" stop-opacity="0"/><stop offset="${i / 5}" stop-color="white" stop-opacity="1"/><stop offset="1" stop-color="white" stop-opacity="1"/>`;
    return filter(`rain-${i}`, hue, 1, 1.04) + `<linearGradient id="${id}-rain-grad-${i}">${stops}</linearGradient><mask id="${id}-rain-mask-${i}" maskUnits="userSpaceOnUse" x="0" y="0" width="720" height="615"><rect width="720" height="615" fill="${url(`rain-grad-${i}`)}"/></mask>`;
  }).join('');
  const recolor = l.color === 'Copper' ? '' : l.color === 'Rainbow'
    ? rainbowHues.map((_, i) => i === 0 ? `<g filter="${url('rain-0')}">${faceSheet()}</g>` : `<g mask="${url(`rain-mask-${i}`)}"><g filter="${url(`rain-${i}`)}">${faceSheet()}</g></g>`).join('')
    : `<g filter="${url('hair-tint')}">${faceSheet()}</g>`;
  const shoeTint = `<filter id="${id}-shoe-tint" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="table" tableValues="0 .36 .88 1 1"/><feFuncG type="table" tableValues="0 .18 .50 .80 1"/><feFuncB type="table" tableValues="0 .08 .12 .40 1"/></feComponentTransfer></filter>`;
  const pinkShoes = `<filter id="${id}-pink-shoes" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="table" tableValues="0 .40 .90 1 1"/><feFuncG type="table" tableValues="0 .14 .36 .68 1"/><feFuncB type="table" tableValues="0 .25 .55 .83 1"/></feComponentTransfer></filter>`;
  const head = () => `${faceSheet()}${recolor ? `<g mask="${url('hair-mask')}">${recolor}</g>` : ''}`;
  const gold = url('gold'), pink = url('pink');
  const bandPath = 'M126 207 Q162 86 320 70 Q477 55 553 199';
  const hat = l.hat === 'None' ? '' : `<g stroke-linecap="round" stroke-linejoin="round"><path d="${bandPath}" fill="none" stroke="#783a40" stroke-width="23"/><path d="${bandPath}" fill="none" stroke="${pink}" stroke-width="16"/><path d="M151 155 Q210 80 327 75 Q440 69 505 134" fill="none" stroke="#ffd4ed" stroke-width="4"/>${l.hat === 'Unicorn' ? `<g stroke="#763a24" stroke-width="5"><path d="M220 98 Q181 71 205 15 Q243 23 266 72Z M449 72 Q474 22 513 15 Q532 63 482 98Z" fill="#fff1d8"/><path d="M217 73 Q201 50 212 29 Q237 38 250 68Z M465 68 Q483 38 506 29 Q515 53 489 76Z" fill="#f69b9c" stroke="#bc6a57" stroke-width="3"/><path d="M326 69 Q329 27 360 -28 Q382 10 392 63 Q372 82 326 69Z" fill="${gold}"/><path d="M338 40 Q362 44 379 22 M333 57 Q362 63 387 40 M350 14 Q363 18 369 6" fill="none" stroke="#ad611b" stroke-width="4"/><path d="M344 22 Q350 5 357 -5" fill="none" stroke="#fff6b5" stroke-width="4"/></g>${flower(255, 91, 24, '#ed63ae')}` : l.hat === 'Bow' ? bow(355, 72, 2.2, pink) : l.hat === 'Flowers' ? flower(290, 82, 23, '#f379b7') + flower(337, 71, 25, '#ffd27f') + flower(383, 75, 23, '#be8cef') : star(301, 80, 21, gold) + star(346, 67, 27, gold) + star(393, 75, 21, gold)}</g>`;
  const frameColor = l.eyes === 'Heart' ? '#d63878' : l.eyes === 'Star' ? '#d48b25' : l.eyes === 'Round' ? '#a65bc8' : gold;
  const shape = (x: number, stroke: string) => l.eyes === 'Heart' ? heart(x, 312, 52, 'none', stroke) : l.eyes === 'Star' ? star(x, 312, 59, 'none', stroke) : `<circle cx="${x}" cy="312" r="56" fill="none" stroke="${stroke}"/>`;
  const frame = l.eyes === 'None' ? '' : `<g stroke="#79411e" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M352 308 Q360 299 368 308 M240 303 L219 295 M480 303 L501 295"/></g><g stroke="${frameColor}" stroke-width="5.4" fill="none" stroke-linecap="round" stroke-linejoin="round">${[297,423].map(x => shape(x, '#79411e')).join('')}<path d="M352 308 Q360 299 368 308 M240 303 L219 295 M480 303 L501 295"/></g><g stroke="${frameColor}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round">${[297,423].map(x => shape(x, frameColor)).join('')}</g>${l.eyes === 'Gold' || l.eyes === 'Round' ? `<g fill="none" stroke="#fff0b6" stroke-width="2.5" stroke-linecap="round"><path d="M248 304 Q256 263 297 260 M374 304 Q383 263 423 260"/></g>` : ''}`;
  const earring = (x: number) => `<g stroke="#9a5124" stroke-width="3"><circle cx="${x}" cy="391" r="5" fill="${gold}"/><path d="M${x} 396 V409" fill="none"/>${l.ears === 'Heart' ? heart(x, 416, 13, pink) : star(x, 416, 15, gold)}</g>`;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 360 610'); svg.setAttribute('class', 'baker-avatar');
  svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', `${dressNames[l.d]} baker with ${l.color.toLowerCase()} ${l.hair.toLowerCase()} hair`);
  svg.innerHTML = `<defs>
    <linearGradient id="${id}-gold" x2=".25" y2="1"><stop stop-color="#fff5a5"/><stop offset=".32" stop-color="#ffc334"/><stop offset=".58" stop-color="#ffdf72"/><stop offset="1" stop-color="#d37b12"/></linearGradient>
    <linearGradient id="${id}-pink" x2=".2" y2="1"><stop stop-color="#ffb9df"/><stop offset=".48" stop-color="#ee43a6"/><stop offset="1" stop-color="#ac187a"/></linearGradient>
    <radialGradient id="${id}-lid"><stop offset=".82" stop-color="#fccba3"/><stop offset="1" stop-color="#fccba3" stop-opacity="0"/></radialGradient>
    <clipPath id="${id}-source"><rect x="${sourceX}" y="${sourceY}" width="${sourceX ? 629 : 625}" height="${sourceY ? 629 : 625}"/></clipPath>
    <clipPath id="${id}-front"><path d="M0 0 H720 V365 H511 Q499 408 455 436 Q409 466 360 468 Q309 463 263 436 Q220 411 209 365 H0Z"/></clipPath>
    <mask id="${id}-hair-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="720" height="615"><rect width="720" height="615" fill="white"/><path d="M360 151 Q424 148 464 218 Q486 260 490 310 Q512 296 527 316 Q543 342 524 377 Q513 395 492 399 Q456 443 402 463 Q361 477 318 463 Q262 439 228 399 Q205 395 191 374 Q178 346 193 320 Q208 303 229 319 Q232 276 250 251 Q302 221 331 181 Q345 156 360 151Z" fill="black"/></mask>
    ${filter('hair-tint', h, s, b)}${shoeTint}${pinkShoes}${l.color === 'Rainbow' ? rainbowDefs : ''}
    <clipPath id="${id}-shoes"><rect x="${dc - 112}" y="604" width="224" height="113"/></clipPath>
  </defs>
  <ellipse cx="180" cy="599" rx="70" ry="8" fill="#8d4254" opacity=".17"/>
  <g class="baker-float">
    <g transform="${headTransform}">${head()}</g>
    <svg x="30" y="174" width="300" height="430.2" viewBox="${dc - 250} 0 500 717" overflow="hidden" preserveAspectRatio="none">
      <image href="${dressesSheet}" width="2194" height="717"/>
      ${l.shoes === 'Purple' ? '' : `<g clip-path="${url('shoes')}"><g filter="${url(l.shoes === 'Pink' ? 'pink-shoes' : 'shoe-tint')}"><image href="${dressesSheet}" width="2194" height="717"/></g></g>`}
    </svg>
    <g transform="${headTransform}">
      <g clip-path="${url('front')}">${head()}</g>
      <g class="baker-lids" opacity="0">${[297,423].map(x => `<ellipse cx="${x}" cy="312" rx="58" ry="55" fill="${url('lid')}"/><path d="M${x - 32} 315 Q${x} 332 ${x + 31} 313" fill="none" stroke="#63351f" stroke-width="4" stroke-linecap="round"/>`).join('')}</g>
      ${l.ears === 'None' ? '' : earring(222) + earring(501)}${hat}${frame}
    </g>
    ${l.neck === 'None' ? '' : `<g stroke-linecap="round"><path d="M166 199 Q170 212 180 216 Q190 212 194 199" fill="none" stroke="#9b591e" stroke-width="2.8"/><path d="M166 199 Q170 212 180 216 Q190 212 194 199" fill="none" stroke="#ffcf55" stroke-width="1.4"/>${l.neck === 'Heart' ? heart(180, 218, 4, '#ed5895') : star(180, 218, 5, gold)}</g>`}
    ${l.wrist === 'None' ? '' : `<g transform="translate(157 307) rotate(-39)" fill="${l.wrist === 'Pink' ? '#ef66a8' : '#a762df'}" stroke="#77432b" stroke-width=".8">${[-5,-2.5,0,2.5,5].map(x => `<circle cx="${x}" cy="0" r="2"/>`).join('')}</g>`}
  </g>`;
  return svg;
}

// Small illustrated objects for the wardrobe shelves.
function optionArt(key: keyof Look, value: string): string {
  if (key === 'd') {
    const dc = dressCenters[Number(value)];
    return `<svg viewBox="0 0 60 60" aria-hidden="true" focusable="false"><svg x="9.1" y="0" width="41.8" height="60" viewBox="${dc - 250} 0 500 717" overflow="hidden"><image href="${dressesSheet}" width="2194" height="717"/></svg></svg>`;
  }
  if (key === 'hair') {
    const n = hairStyles.indexOf(value as Look['hair']), [cx, row] = faceCenters[n];
    const sourceX = cx < 600 ? 0 : 625, sourceY = row ? 625 : 0, clip = `ward-hair-option-${n}`;
    return `<svg viewBox="${cx - 325} ${row ? 625 : 35} 650 ${row ? 605 : 550}" aria-hidden="true" focusable="false"><defs><clipPath id="${clip}"><rect x="${sourceX}" y="${sourceY}" width="${sourceX ? 629 : 625}" height="${sourceY ? 629 : 625}"/></clipPath></defs><image href="${facesSheet}" width="1254" height="1254" clip-path="url(#${clip})"/></svg>`;
  }
  let art = '';
  const pink = '#ef61ae', yellow = '#ffc94f';
  if (key === 'hat') {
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
