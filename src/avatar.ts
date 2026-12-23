import './avatar.css';
import {headband, bracelet, finishes, accessoryIcon} from './accessories';
import {rewardIcon, rewardGlasses, rewardMoon, rewardEarring} from './reward-art';
import {facePaths, sneakers, sneakerOffsets, shoeFilter} from './baker-art';
import facesSheet from './art/faces.png';
import dressesSheet from './art/dresses.png';

export const hairStyles = ['Waves', 'Braids', 'Ponytail', 'Buns'] as const;
export const hairColors = ['Blonde', 'Copper', 'Brown', 'Cocoa', 'Black', 'Silver', 'Pink', 'Purple', 'Blue', 'Mint', 'Teal', 'Rainbow'] as const;
export const eyeColors = ['Green', 'Blue', 'Brown', 'Hazel', 'Violet', 'Pink'] as const;
export const hats = ['None', 'Unicorn', 'Bow', 'Flowers', 'Stars', 'Paw Print', 'Chef Hat', 'Cupcake', 'Crown'] as const;
export const glasses = ['None', 'Gold', 'Heart', 'Star', 'Round', 'Rainbow Spiral'] as const;
export const necklaces = ['None', 'Heart', 'Star', 'Moon'] as const;
export const earrings = ['None', 'Heart', 'Star', 'Golden Heart'] as const;
export const bracelets = ['None', 'Pink', 'Purple', 'Mischievous Star'] as const;
export const shoes = ['Purple', 'Pink', 'Gold'] as const;
export interface Look {
  d: 0 | 1 | 2 | 3;
  hair: typeof hairStyles[number];
  color: typeof hairColors[number];
  eyeColor: typeof eyeColors[number];
  hat: typeof hats[number];
  eyes: typeof glasses[number];
  neck: typeof necklaces[number];
  ears: typeof earrings[number];
  wrist: typeof bracelets[number];
  shoes: typeof shoes[number];
}
/** Stable achievement IDs and their corresponding wardrobe selections. */
export const wearableRewards = {
  disaster: { key: 'wrist', value: 'Mischievous Star' },
  annie: { key: 'ears', value: 'Golden Heart' },
  tucker: { key: 'hat', value: 'Paw Print' },
  master: { key: 'hat', value: 'Chef Hat' },
  magic: { key: 'neck', value: 'Moon' },
  scientist: { key: 'eyes', value: 'Rainbow Spiral' },
  collector: { key: 'hat', value: 'Cupcake' },
  unicorn: { key: 'hat', value: 'Crown' },
} as const satisfies Record<string, { key: keyof Look; value: string }>;
const rewardOptions = Object.values(wearableRewards);
export const defaultLook: Look = { d: 3, hair: 'Waves', color: 'Copper', eyeColor: 'Green', hat: 'Unicorn', eyes: 'Gold', neck: 'None', ears: 'None', wrist: 'None', shoes: 'Purple' };
const dressNames = ['Strawberry', 'Cupcake', 'Cloud', 'Star'] as const;
const optional = new Set<keyof Look>(['hat', 'eyes', 'neck', 'ears', 'wrist']);
const options = { hair: hairStyles, color: hairColors, eyeColor: eyeColors, hat: hats, eyes: glasses, neck: necklaces, ears: earrings, wrist: bracelets, shoes };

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
const palette: Record<Look['color'], [string, string, string]> = {
  Blonde: ['#fff0a0','#e9a63c','#a05a21'], Copper: ['#ffd06d','#ed7820','#a33a0b'], Brown: ['#dc9961','#9a542e','#582b1c'], Cocoa: ['#b27a55','#69402d','#382117'], Black: ['#776276','#382b3b','#201a2a'], Silver: ['#fff9ed','#c5b9c8','#82778f'], Pink: ['#ffd2e6','#ec5c9f','#a62c72'], Purple: ['#e4b4ff','#a75cde','#6831a5'], Blue: ['#bde7ff','#4c9fe6','#2761aa'], Mint: ['#c9ffd0','#55c990','#25825c'], Teal: ['#a9fff2','#29b8b3','#137c8c'], Rainbow: ['#ffd775','#ef75aa','#8b61d8'],
};
// Lens paths are local to each eye. The inner corners clear the lashes
// even during a blink. Jewelry keeps the sharper heart and star shapes.
const lensShapes = {
  Heart: {
    outline: 'M0 -50 C-30 -82 -70 -58 -66 -20 C-63 16 -27 41 0 59 C26 41 59 14 60 -20 C62 -58 28 -82 0 -50Z',
    bridge: 'M351 309 Q360 299 369 309 M232 303 L216 296 M488 303 L504 296',
    shine: 'M-57 -26 Q-56 -49 -35 -54 M-27 -54 L-24 -53',
    color: '#ff4385', edge: '#99234d',
  },
  Star: {
    outline: 'M-5 -71 Q0 -78 5 -71 L25 -47 Q27 -44 31 -43 L61 -35 Q69 -33 64 -25 L49 7 Q46 12 47 17 L52 47 Q53 56 44 53 L5 42 Q0 40 -5 42 L-45 56 Q-55 59 -54 49 L-52 16 Q-52 11 -55 6 L-74 -27 Q-79 -35 -70 -37 L-33 -44 Q-28 -45 -25 -48Z',
    bridge: 'M345 308 Q360 296 375 308 M229 304 L211 295 M491 304 L509 295',
    shine: 'M-64 -37 L-49 -40 M-25 -47 L-10 -65',
    color: '#ffc936', edge: '#984916',
  },
};

function shapedGlasses(kind: keyof typeof lensShapes, icon = false) {
  const { outline, bridge, shine, color, edge } = lensShapes[kind];
  const offset = kind === 'Heart' ? 65 : 69;
  const fill = kind === 'Heart' ? '#ff428c' : 'none';
  return `<g class="baker-shaped-glasses" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="${bridge}" stroke="${edge}" stroke-width="9"/>
    <path d="${bridge}" stroke="${color}" stroke-width="5"/>
    ${[-1, 1].map(side => `<g transform="translate(${360 + side * offset} 312) scale(${-side} 1)">
      <path class="baker-lens" d="${outline}" fill="${fill}" fill-opacity="${icon ? .45 : .22}" stroke="${edge}" stroke-width="${icon ? 12 : 7}"/>
      <path d="${outline}" stroke="${color}" stroke-width="${icon ? 7 : 4.3}"/>
      <path d="${shine}" stroke="#fff9e5" stroke-width="3.3"/>
    </g>`).join('')}
  </g>`;
}

let serial = 0;

const faceCenters = [[361, 0], [928, 0], [393, 639], [928, 639]] as const;
// The original art uses green for iris shading and blue for the white
// reflections. Map their difference to the chosen color, retaining both.
const irisTint = {
  Blue: [.12, .81, 1.42], Brown: [.86, .44, .23], Hazel: [.92, .79, .34],
  Violet: [.91, .5, 1.39], Pink: [1.42, .44, .88],
};
function irisFilter(id: string, color: Look['eyeColor']) {
  if (color === 'Green') return '';
  const rows = irisTint[color].map(v => `0 ${v} ${1-v} 0 0`).join(' ');
  return `<filter id="${id}-iris" color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" x="265" y="277" width="190" height="73">
    <feColorMatrix values="${rows} 0 0 0 1 0"/>
  </filter>`;
}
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
  const faceSheet = () => `<g transform="translate(${360-cx} ${-row})">${image}</g>`;
  const headTransform = `translate(${180 - 360 * .384} ${191.4 - 460 * .384}) scale(.384)`;
  const sourceX = cx < 600 ? 0 : 635, sourceY = row ? 625 : 0;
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
  const head = () => recolor ? `${recolor}<g clip-path="${url('skin')}">${faceSheet()}</g>` : faceSheet();
  const irises = l.eyeColor === 'Green' ? '' : `
    <g class="baker-irises" clip-path="${url('irises')}">
      <g filter="${url('iris')}">${faceSheet()}</g>
    </g>`;
  const gold = url('gold'), pink = url('pink');
  const hat = headband(id,l.hair,l.hat);
  const frameColor = l.eyes === 'Round' ? '#a65bc8' : gold;
  const shape = (x: number, stroke: string) => `<circle cx="${x}" cy="312" r="56" fill="none" stroke="${stroke}"/>`;
  const frame = l.eyes === 'None' ? '' : l.eyes === 'Rainbow Spiral' ? rewardGlasses(id) :
    l.eyes === 'Heart' || l.eyes === 'Star' ? shapedGlasses(l.eyes) :
    `<g stroke="#79411e" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M352 308 Q360 299 368 308 M240 303 L219 295 M480 303 L501 295"/></g><g stroke="${frameColor}" stroke-width="5.4" fill="none" stroke-linecap="round" stroke-linejoin="round">${[297,423].map(x => shape(x, '#79411e')).join('')}<path d="M352 308 Q360 299 368 308 M240 303 L219 295 M480 303 L501 295"/></g><g stroke="${frameColor}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round">${[297,423].map(x => shape(x, frameColor)).join('')}</g><g fill="none" stroke="#fff0b6" stroke-width="2.5" stroke-linecap="round"><path d="M248 304 Q256 263 297 260 M374 304 Q383 263 423 260"/></g>`;
  const earring = (x: number) => `<g stroke="#9a5124" stroke-width="3"><circle cx="${x}" cy="391" r="5" fill="${gold}"/><path d="M${x} 396 V409" fill="none"/>${l.ears === 'Heart' ? heart(x, 416, 13, pink) : star(x, 416, 15, gold)}</g>`;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 360 610'); svg.setAttribute('class', 'baker-avatar');
  svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', `${dressNames[l.d]} baker with ${l.color.toLowerCase()} ${l.hair.toLowerCase()} hair and ${l.eyeColor.toLowerCase()} eyes`);
  svg.innerHTML = `<defs>${finishes(id)}
    <linearGradient id="${id}-gold" x2=".25" y2="1"><stop stop-color="#fff5a5"/><stop offset=".32" stop-color="#ffc334"/><stop offset=".58" stop-color="#ffdf72"/><stop offset="1" stop-color="#d37b12"/></linearGradient>
    <linearGradient id="${id}-pink" x2=".2" y2="1"><stop stop-color="#ffb9df"/><stop offset=".48" stop-color="#ee43a6"/><stop offset="1" stop-color="#ac187a"/></linearGradient>
    <radialGradient id="${id}-lid"><stop offset=".82" stop-color="#fccba3"/><stop offset="1" stop-color="#fccba3" stop-opacity="0"/></radialGradient>
    <clipPath id="${id}-source"><rect x="${sourceX}" y="${sourceY}" width="${sourceX ? 619 : 625}" height="${sourceY ? 629 : 625}"/></clipPath>
    <clipPath id="${id}-front"><path d="M0 0 H720 V365 H511 Q499 408 455 436 Q409 466 360 468 Q309 463 263 436 Q220 411 209 365 H0Z"/></clipPath>
    <clipPath id="${id}-skin"><path d="${facePaths[l.hair]}"/></clipPath>
    <clipPath id="${id}-irises"><ellipse cx="300.5" cy="313.5" rx="29.5" ry="31.5"/><ellipse cx="421" cy="312.5" rx="29.5" ry="31.5"/></clipPath>
    ${irisFilter(id, l.eyeColor)}
    ${filter('hair-tint', h, s, b)}${shoeFilter(id,l.shoes)}${l.color === 'Rainbow' ? rainbowDefs : ''}
    <clipPath id="${id}-shoes"><path transform="translate(${dc-121+sneakerOffsets[l.d]/2} 592) scale(.5)" d="${sneakers}"/></clipPath>
  </defs>
  <ellipse cx="180" cy="599" rx="70" ry="8" fill="#8d4254" opacity=".17"/>
  <g class="baker-float">
    <g transform="${headTransform}">${head()}</g>
    <svg x="30" y="174" width="300" height="430.2" viewBox="${dc - 250} 0 500 717" overflow="hidden" preserveAspectRatio="none">
      <image href="${dressesSheet}" width="2194" height="717"/>
      ${l.shoes === 'Purple' ? '' : `<g clip-path="${url('shoes')}"><g filter="${url('fabric')}"><image href="${dressesSheet}" width="2194" height="717"/></g></g>`}
    </svg>
    <g transform="${headTransform}">
      <g clip-path="${url('front')}">${head()}</g>
      ${irises}
      <g class="baker-lids" opacity="0">${[297,423].map(x => `<ellipse cx="${x}" cy="312" rx="58" ry="55" fill="${url('lid')}"/><path d="M${x - 32} 315 Q${x} 332 ${x + 31} 313" fill="none" stroke="#63351f" stroke-width="4" stroke-linecap="round"/>`).join('')}</g>
      ${l.ears === 'None' ? '' : l.ears === 'Golden Heart' ? rewardEarring(id,222) + rewardEarring(id,501) : earring(222) + earring(501)}${hat}${frame}
    </g>
    ${l.neck === 'None' ? '' : `<g stroke-linecap="round"><path d="M166 199 Q170 212 180 216 Q190 212 194 199" fill="none" stroke="#9b591e" stroke-width="2.8"/><path d="M166 199 Q170 212 180 216 Q190 212 194 199" fill="none" stroke="#ffcf55" stroke-width="1.4"/>${l.neck === 'Heart' ? heart(180, 218, 4, '#ed5895') : l.neck === 'Moon' ? rewardMoon(id,180,219,.16) : star(180, 218, 5, gold)}</g>`}
    ${bracelet(id,l.d,l.wrist)}
  </g>`;
  return svg;
}

// Small illustrated objects for the wardrobe shelves.
function optionArt(key: keyof Look, value: string): string {
  if (key === 'eyeColor') {
    const id = 'eye-option-' + (++serial);
    const filter = value === 'Green' ? '' : ` filter="url(#${id}-iris)"`;
    return `<svg viewBox="272 282 58 63" aria-hidden="true" focusable="false">
      <defs>${irisFilter(id, value as Look['eyeColor'])}</defs>
      <image href="${facesSheet}" width="1254" height="1254"${filter}/>
    </svg>`;
  }
  if (rewardOptions.some(r => r.key === key && r.value === value)) return rewardIcon('reward-option-' + (++serial), key, value);
  if (key === 'd') {
    const dc = dressCenters[Number(value)];
    return `<svg viewBox="0 0 60 60" aria-hidden="true" focusable="false"><svg x="9.1" y="0" width="41.8" height="60" viewBox="${dc - 250} 0 500 717" overflow="hidden"><image href="${dressesSheet}" width="2194" height="717"/></svg></svg>`;
  }
  if (key === 'hair') {
    const n = hairStyles.indexOf(value as Look['hair']), [cx, row] = faceCenters[n];
    const sourceX = cx < 600 ? 0 : 635, sourceY = row ? 625 : 0, clip = `ward-hair-option-${n}`;
    return `<svg viewBox="${cx - 325} ${row ? 625 : 35} 650 ${row ? 605 : 550}" aria-hidden="true" focusable="false"><defs><clipPath id="${clip}"><rect x="${sourceX}" y="${sourceY}" width="${sourceX ? 619 : 625}" height="${sourceY ? 629 : 625}"/></clipPath></defs><image href="${facesSheet}" width="1254" height="1254" clip-path="url(#${clip})"/></svg>`;
  }
  let art = '';
  const pink = '#ef61ae', yellow = '#ffc94f';
  if ((key === 'hat' || key==='wrist') && value!=='None')return accessoryIcon('item-'+(++serial),key,value);
  if (key === 'eyes' && (value === 'Heart' || value === 'Star')) {
    art = `<g transform="translate(-40.2 -30.84) scale(.195)">${shapedGlasses(value, true)}</g>`;
  } else if (key === 'eyes' && value !== 'None') {
    art = `<path d="M25 29 Q30 24 35 29 M4 26 L10 29 M50 29 L56 26" fill="none" stroke="#a55e24" stroke-width="3"/>${[17,43].map(x => `<circle cx="${x}" cy="30" r="10" fill="${value === 'Gold' ? '#fff0bd' : '#bb9af4'}" stroke="#a55e24" stroke-width="3"/>`).join('')}`;
  } else if (key === 'neck' && value !== 'None') {
    art = `<path d="M9 13 Q14 43 30 45 Q46 43 51 13" fill="none" stroke="#cc862c" stroke-width="3"/>${Array.from({length: 9}, (_,i) => { const x = 11 + i * 4.8, y = 15 + 27 * Math.sin(i * Math.PI / 8); return `<circle cx="${x}" cy="${y}" r="2.8" fill="${yellow}"/>`; }).join('')}${value === 'Heart' ? heart(30, 45, 7, pink) : star(30, 45, 8, yellow)}`;
  } else if (key === 'ears' && value !== 'None') {
    art = [17,43].map(x => `<circle cx="${x}" cy="13" r="4" fill="${yellow}"/><path d="M${x} 17 V24" stroke="#a55e24"/>${value === 'Heart' ? heart(x, 31, 8, pink) : star(x, 31, 9, yellow)}`).join('');
  } else if (key === 'shoes') {
    const c = value === 'Purple' ? '#a456e0' : value === 'Pink' ? '#ff3080' : '#ffb400';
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

const groupLabels: Record<keyof Look, string> = { d: 'Dresses', hair: 'Hairstyle', color: 'Hair color', eyeColor: 'Eye color', hat: 'Headwear', eyes: 'Glasses', neck: 'Necklace', ears: 'Earrings', wrist: 'Bracelet', shoes: 'Shoes' };

/** Opens a temporary wardrobe. Only Done sends the new look to the caller. */
export function wardrobe(root: HTMLElement, initial: Look, onDone: (l: Look) => void, onBack: () => void, unlocked: readonly string[] = []): void {
  let look = normalizeLook(initial);
  const earned = new Set(unlocked);
  const rewardEntries = Object.entries(wearableRewards);
  const available = (key: keyof Look, values: readonly string[]) => values.filter(value => {
    const reward = rewardEntries.find(([, r]) => r.key === key && r.value === value);
    return !reward || earned.has(reward[0]);
  });
  const scene = document.createElement('section');
  scene.className = 'wardrobe-scene';
  if (rewardEntries.some(([id]) => earned.has(id))) scene.classList.add('has-rewards');
  if (available('hat', hats).length > 5) scene.classList.add('has-many-hats');
  scene.setAttribute('aria-label', 'Baker wardrobe');
  const group = (key: keyof Look, choices: readonly string[]) => {
    const values = available(key, choices);
    const columns = Math.min(key === 'hat' ? 5 : key === 'eyes' ? 6 : 4, values.length);
    return `<section class="wardrobe-group wardrobe-group-${key}"><h3>${groupLabels[key]}</h3><div class="wardrobe-options" style="--columns:${columns}">${values.map((v, i) => {
    const val = key === 'd' ? String(i) : v;
    // Keep the original saved reward ID for existing outfits.
    const label = v === 'Rainbow Spiral' ? 'Rainbow' : v;
    const reward = rewardEntries.find(([, r]) => r.key === key && r.value === v);
    const colorStyle = key === 'color' ? ` style="--swatch:${v === 'Rainbow' ? 'linear-gradient(135deg,#ff7599,#ffd360,#63d59b,#69baff,#ae68e5)' : `linear-gradient(135deg,${palette[v as Look['color']].join(',')})`}"` : '';
    return `<button type="button" class="wardrobe-option${key === 'color' ? ' wardrobe-swatch' : ''}${reward ? ' is-reward' : ''}" data-key="${key}" data-value="${val}"${reward ? ` data-reward="${reward[0]}"` : ''} aria-label="${groupLabels[key]}: ${label}" title="${label}"${colorStyle}>${key === 'color' ? '<span class="swatch-shine"></span>' : optionArt(key, val)}<span class="option-caption">${label}</span></button>`;
  }).join('')}</div></section>`;
  };
  scene.innerHTML = `${roomArt()}<header class="wardrobe-header"><button type="button" class="wardrobe-back" data-action="back" aria-label="Back to bakery"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M15 5 L4 16 L15 27 V21 H28 V11 H15Z" fill="currentColor" stroke="#713718" stroke-width="2" stroke-linejoin="round"/></svg><span>Back</span></button><div class="wardrobe-sign"><span class="wardrobe-eyebrow">The baker’s studio</span><h2>Dress Up</h2></div></header>
    <div class="wardrobe-body"><div class="wardrobe-panel wardrobe-left">${group('d', dressNames)}${group('hair', hairStyles)}${group('color', hairColors)}${group('eyeColor', eyeColors)}</div>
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
