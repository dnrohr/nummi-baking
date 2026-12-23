import type { Look } from './avatar';
import {rewardFinishes, rewardHead, rewardBracelet, rewardIcon} from './reward-art';

// Each arch ends underneath a lock of hair. The coordinates use the 720-unit head frame.
const bands: Record<Look['hair'], [number, string]> = {
  Waves: [
    94,
    'M161 225 C194 121 282 84 362 82 C448 80 506 120 526 230 Q516 220 502 201 C474 132 427 104 360 105 C284 106 217 141 180 214Z',
  ],
  Braids: [
    103,
    'M174 236 C192 120 294 87 360 91 C445 87 526 126 548 240 Q537 231 523 216 C493 143 433 111 360 114 C294 111 223 141 193 219Z',
  ],
  Ponytail: [
    88,
    'M143 220 C185 101 279 72 359 76 C435 74 504 109 520 223 L498 205 C467 126 421 96 359 99 C283 96 207 129 163 210Z',
  ],
  Buns: [
    96,
    'M181 236 C205 136 279 83 361 84 C446 83 514 138 541 236 Q531 230 517 216 C479 142 429 106 360 107 C294 106 234 144 202 216Z',
  ],
};
const wrists = [
  [161.6, 327.9, -49],
  [162.4, 328.4, -49],
  [160.5, 329.5, -49],
  [159.5, 330.5, -50],
] as const;

const gloss: Record<string, string[]> = {
  berry: ['#fff6fb', '#ff9bcf', '#f44f9e', '#bd1161', '#871149'],
  'candy-pink': ['#fff7f9', '#ffb4c5', '#ff517c', '#ed165f', '#9f164d'],
  'royal-purple': ['#ede8ff', '#b09bff', '#7042ee', '#4c20bd', '#2b1178'],
  orchid: ['#fff2ff', '#ecb2ff', '#ba6bf9', '#8230c5', '#4d1b8a'],
  sun: ['#fffde1', '#fff58a', '#ffcb27', '#fa8c09', '#ba5408'],
  pearl: ['#fff', '#fffaee', '#ffebce', '#df975b', '#bf7640'],
  leaf: ['#ecffaf', '#adf371', '#65c040', '#368a24', '#236121'],
};

function paint(id: string, name: string) {
  return 'url(#' + id + '-' + name + ')';
}
export function finishes(id: string) {
  return (
    Object.entries(gloss)
      .map(
        ([name, colors]) =>
          `<radialGradient id="${id}-${name}" cx=".35" cy=".22" r=".83">${colors.map((color, i) => `<stop offset="${i / 4}" stop-color="${color}"/>`).join('')}</radialGradient>`,
      )
      .join('') +
    `<linearGradient id="${id}-satin" x1="0" y1="0" x2=".15" y2="1"><stop stop-color="#ffd6fa"/><stop offset=".13" stop-color="#ff69d5"/><stop offset=".47" stop-color="#dc189f"/><stop offset="1" stop-color="#891781"/></linearGradient>` + rewardFinishes(id)
  );
}

function blossom(id: string, x: number, y: number, r: number, color: string) {
  return `<g transform="translate(${x} ${y}) scale(${r / 40})" stroke="#8c3451" stroke-width="3">${Array.from(
    { length: 5 },
    (_, i) =>
      `<ellipse transform="rotate(${72 * i})" cy="-21" rx="16" ry="20" fill="${paint(id, color)}"/>`,
  ).join('')}
 <circle r="13" fill="${paint(id, 'sun')}" stroke="#ad570d"/><circle cx="-4" cy="-6" r="3" fill="white" stroke="none"/></g>`;
}

function starGem(id: string, x: number, y: number, r: number, turn: number) {
  return `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${r / 40})">
 <path d="M-6 -36 Q0 -47 6 -36 L15 -14 L36 -12 Q49 -10 38 1 L22 15 L26 35 Q28 46 16 39 L0 28 L-19 40 Q-30 46 -26 34 L-22 13 L-38 0 Q-48 -10 -35 -12 L-15 -14Z" fill="${paint(id, 'sun')}" stroke="#a54e14" stroke-width="4"/>
 <path d="M-32 -6 L-11 -9 L-2 -31" stroke="#fff9c9" stroke-width="5" fill="none"/></g>`;
}
function ornament(id: string, hat: Look['hat']) {
  const pink = paint(id, 'berry'),
    gold = paint(id, 'sun');
  switch (hat) {
    case 'Unicorn':
      return `
  ${[1, -1]
    .map(
      (
        dir,
      ) => `<g transform="scale(${dir} 1)" stroke="#873f24" stroke-width="5">
  <path d="M-146 33 Q-189 5 -174 -49 Q-158 -75 -91 13Z" fill="${paint(id, 'pearl')}"/>
  <path d="M-144 19 Q-167 -4 -161 -36 Q-147 -39 -113 10Z" fill="#ffabac" stroke="#dc726a" stroke-width="3"/></g>`,
    )
    .join('')}
  <g stroke="#9e5014" stroke-width="4" fill="${gold}">
   <path d="M-14 -84 Q-9 -109 0 -117 Q14 -109 14 -92 L10 -72Z"/>
   ${[0, 1, 2, 3].map((i) => `<g transform="translate(0 ${-82 + i * 23}) rotate(-14) scale(${0.53 + i * 0.16} .87)"><path d="M-35 1 Q-35 -14 -14 -15 L16 -16 Q35 -17 36 -1 Q37 14 15 14 L-22 14 Q-36 12 -35 1Z"/><path d="M-23 -5 Q-19 -9 -7 -8" fill="none" stroke="#fffbd1" stroke-width="6"/></g>`).join('')}
  </g>${blossom(id, -96, 10, 39, 'berry')}`;
    case 'Bow':
      return `<g stroke="#87204a" stroke-width="5">${[-1, 1]
        .map(
          (dir) => `<g transform="scale(${dir} 1)">
 <path d="M0 6 Q48 -35 94 -46 Q125 -54 123 11 Q126 68 81 53 Q40 41 0 6Z" fill="${pink}"/>
 <path d="M22 6 Q77 -19 121 16 Q115 70 70 45Z" fill="#a60651" opacity=".45" stroke="none"/>
 <path d="M26 5 Q83 28 119 17 Q132 84 26 5Z" fill="${pink}"/>
 <path d="M53 -17 Q102 -48 109 -29 M39 -1 L66 -5" stroke="#ffc5e8" stroke-width="7" fill="none"/></g>`,
        )
        .join('')}
 <rect x="-26" y="-23" width="52" height="59" rx="18" fill="${pink}"/></g>`;
    case 'Flowers':
      return `${[1, -1].map((dir) => `<path transform="scale(${dir} 1)" d="M98 20 Q126 -8 157 12 Q143 48 109 42 Q150 36 151 67 Q110 76 98 20Z" fill="${paint(id, 'leaf')}" stroke="#477320" stroke-width="3"/>`).join('')}
 ${blossom(id, -104, 30, 33, 'orchid')}${blossom(id, 104, 30, 33, 'berry')}${blossom(id, -57, 8, 36, 'berry')}${blossom(id, 57, 8, 36, 'orchid')}${blossom(id, 0, 0, 43, 'sun')}`;
    case 'Stars':
      return (
        starGem(id, -84, 15, 33, -17) +
        starGem(id, 84, 15, 33, 17) +
        starGem(id, 0, -1, 49, 5)
      );
    default:
      return `<g transform="scale(${hat === 'Chef Hat' ? '1.35 1.1' : hat === 'Crown' ? '1.4 1.25' : '1.2'})">${rewardHead(id, hat)}</g>`;
  }
}

export function headband(id: string, hair: Look['hair'], hat: Look['hat']) {
  if (hat === 'None') return '';
  const [y, arch] = bands[hair];
  return `<g class="baker-headband" stroke-linejoin="round" stroke-linecap="round">
 <path d="${arch}" transform="translate(0 6)" fill="#621e40" opacity=".27"/>
 <path d="${arch}" fill="${paint(id, hat === 'Paw Print' ? 'aqua' : hat === 'Chef Hat' ? 'pearl' : hat === 'Crown' ? 'moon-gold' : 'satin')}" stroke="#782044" stroke-width="5"/>
 <g transform="translate(360 ${y})">${ornament(id, hat)}</g></g>`;
}

function beads(id: string, color: Look['wrist'], icon = false) {
  const pink = color === 'Pink', reward = color === 'Mischievous Star';
  const pearl = paint(id, reward ? 'orchid' : pink ? 'candy-pink' : 'royal-purple');
  const edge = reward ? '#772048' : pink ? '#b61750' : '#33136b';
  const string = Array.from({ length: 7 }, (_, i) => {
    const side = Math.abs(i - 3) / 3,
      x = (i - 3) * 4.13,
      y = 3 - 4 * side ** 2,
      r = (reward ? 2.85 : 3.22) - side * 0.55;
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${pearl}" stroke="${edge}" stroke-width=".72"/><circle cx="${x - 0.75}" cy="${y - 1}" r=".72" fill="#fff"/>`;
  }).join('');
  if (reward) return string + rewardBracelet(id);
  const charm = pink
    ? `<path d="M0 5 C-11 -2 -3 -8 0 -3.5 C3 -8 11 -2 0 5Z" fill="${pearl}"/>
       <path d="M-3.7 -2 Q-3 -3.8 -1.7 -3" fill="none" stroke="white" stroke-width=".95"/>`
    : `<path d="M0 -6 L5.3 0 L0 6 L-5.3 0Z" fill="#7242e9"/>
       <path d="M0 -4.8 L-4.1 0 H0Z" fill="#eee6ff" stroke="none"/>
       <path d="M0 4.8 L4.1 0 H0Z" fill="#371388" stroke="none"/>`;
  return string + `<g class="bracelet-charm" transform="translate(0 4) rotate(${icon ? 0 : 49})" stroke="#ffc350" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round">${charm}</g>`;
}

export function bracelet(id: string, d: Look['d'], color: Look['wrist']) {
  if (color === 'None') return '';
  const [x, y, a] = wrists[d];
  return `<g class="baker-bracelet" transform="translate(${x} ${y}) rotate(${a})"><path d="M-12 0 Q0 10 12 0" stroke="#9e412f" stroke-width="5" opacity=".35" fill="none"/>${beads(id, color)}</g>`;
}

export function accessoryIcon(id: string, key: 'hat' | 'wrist', value: string) {
  if (['Paw Print', 'Chef Hat', 'Cupcake', 'Crown', 'Mischievous Star'].includes(value)) return rewardIcon(id, key, value);
  const wrist = key === 'wrist';
  const art = wrist
    ? `<g transform="translate(30 35) scale(1.9)"><path d="M-12 0 C-16 -13 16 -13 12 0" stroke="${value === 'Pink' ? '#ff3464' : '#5930d5'}" stroke-width="4" fill="none"/>${beads(id, value as Look['wrist'], true)}</g>`
    : headband(id, 'Waves', value as Look['hat']);
  return `<svg aria-hidden="true" focusable="false" viewBox="${wrist ? '0 0 60 60' : '140 -34 410 296'}"><defs>${finishes(id)}</defs>${art}</svg>`;
}
