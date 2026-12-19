// Enamel, polished metal and confectionery details for the earned accessories.
const fill = (id: string, name: string) => `url(#${id}-${name})`;
const goldEdge = '#8d481b';
const ink = '#713718';
const starPath = (r: number, inner = .48) => Array.from({length: 10}, (_, i) => {
  const a = -Math.PI / 2 + i * Math.PI / 5, n = i % 2 ? r * inner : r;
  return `${Math.cos(a) * n},${Math.sin(a) * n}`;
}).join(' ');
const glint = (x: number, y: number, r: number) => `<path d="M${x} ${y-r} Q${x+1} ${y-1} ${x+r} ${y} Q${x+1} ${y+1} ${x} ${y+r} Q${x-1} ${y+1} ${x-r} ${y} Q${x-1} ${y-1} ${x} ${y-r}Z" fill="#fff9d7" stroke="none"/>`;
function gem(id: string, x: number, y: number, r: number, shade = 'sun') {
  return `<g transform="translate(${x} ${y})"><polygon points="${starPath(r)}" fill="${fill(id, shade)}" stroke="${goldEdge}" stroke-width="${Math.max(1, r*.10)}" stroke-linejoin="round"/><path d="M${-r*.7} ${-r*.12} L${-r*.25} ${-r*.16} L0 ${-r*.78}" fill="none" stroke="#fff6b5" stroke-width="${r*.10}" stroke-linecap="round"/></g>`;
}
export function rewardFinishes(id: string) {
  return `<linearGradient id="${id}-rainbow-enamel" x1="0" y1="0" x2="1" y2=".8"><stop stop-color="#ff6789"/><stop offset=".18" stop-color="#ffb83e"/><stop offset=".34" stop-color="#f7df4d"/><stop offset=".51" stop-color="#54d58b"/><stop offset=".68" stop-color="#52bcee"/><stop offset=".84" stop-color="#9a76ed"/><stop offset="1" stop-color="#f46cb9"/></linearGradient>
  <radialGradient id="${id}-aqua" cx=".3" cy=".2" r=".85"><stop stop-color="#e7fff1"/><stop offset=".25" stop-color="#80f2cb"/><stop offset=".54" stop-color="#24bcae"/><stop offset=".82" stop-color="#168784"/><stop offset="1" stop-color="#125c69"/></radialGradient>
  <linearGradient id="${id}-moon-gold" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#fffce1"/><stop offset=".25" stop-color="#ffe777"/><stop offset=".50" stop-color="#ffc530"/><stop offset=".70" stop-color="#ef971e"/><stop offset="1" stop-color="#a94c12"/></linearGradient>`;
}

/** Headpiece ornaments use the same local frame as the existing headbands. */
export function rewardHead(id: string, value: string): string {
  const sun = fill(id,'sun'), pearl = fill(id,'pearl'), berry = fill(id,'berry'), aqua = fill(id,'aqua');
  if (value === 'Paw Print') {
    const paw = `<g stroke="#79411e" stroke-width="3" fill="${sun}"><path d="M-24 12 Q-23 -2 -13 -6 Q-7 -16 0 -12 Q8 -16 15 -5 Q25 0 25 13 Q22 23 10 20 Q0 16 -9 21 Q-22 24 -24 12Z"/>${[[-24,-13],[-9,-24],[9,-24],[24,-13]].map(([x,y],i)=>`<ellipse cx="${x}" cy="${y}" rx="${i===0||i===3?7:8}" ry="10" transform="rotate(${x*.5} ${x} ${y})"/>`).join('')}</g>`;
    return `<g><path d="M-43 3 Q-42 -39 0 -43 Q42 -39 43 3 Q39 38 0 39 Q-37 36 -43 3Z" fill="${sun}" stroke="${goldEdge}" stroke-width="4"/><circle r="34" fill="${aqua}" stroke="#8b551f" stroke-width="2"/>${paw}${glint(-35,-22,7)}${glint(34,18,5)}</g>`;
  }
  if (value === 'Chef Hat') return `<g stroke="#855436" stroke-width="4" stroke-linejoin="round">
    <path d="M-66 -19 Q-89 -34 -76 -58 Q-69 -78 -48 -78 Q-37 -106 -9 -99 Q13 -115 36 -97 Q63 -100 71 -77 Q94 -71 94 -46 Q93 -26 69 -20 L61 12 H-57Z" fill="${pearl}"/>
    <path d="M-53 -32 Q-48 -52 -55 -62 M-19 -29 Q-10 -53 -17 -69 M24 -31 Q33 -55 29 -69 M57 -31 Q68 -46 65 -58" fill="none" stroke="#d59c71" stroke-width="3"/>
    <path d="M-66 -22 Q-2 -10 69 -23 L65 12 Q0 26 -64 12Z" fill="${pearl}"/><path d="M-62 1 Q0 14 65 0" fill="none" stroke="#dc9f4c" stroke-width="4"/>
    ${gem(id,1,-2,13)}${glint(-57,-63,8)}
  </g>`;
  if (value === 'Cupcake') return `<g stroke-linejoin="round" stroke-linecap="round">
    <path d="M-31 -2 L-23 31 Q0 40 23 31 L31 -2Z" fill="${aqua}" stroke="#246c69" stroke-width="4"/><path d="M-17 7 L-12 29 M0 9 V33 M17 7 L12 29" stroke="#b9ffe2" stroke-width="3"/>
    <path d="M-32 3 Q-43 -5 -29 -16 Q-36 -25 -19 -31 Q-22 -39 -7 -43 Q7 -46 7 -57 Q25 -43 16 -32 Q35 -27 30 -17 Q43 -10 33 2 Q23 12 12 4 Q3 13 -8 5 Q-20 12 -32 3Z" fill="${berry}" stroke="#934265" stroke-width="4"/>
    <path d="M-26 -15 Q-3 -8 24 -22 M-16 -31 Q-1 -27 13 -35" fill="none" stroke="#ffd1e5" stroke-width="4"/><circle cx="3" cy="-53" r="8" fill="${berry}" stroke="#8c3451" stroke-width="3"/><path d="M4 -60 Q4 -70 14 -71" fill="none" stroke="#49802e" stroke-width="3"/>${glint(-34,-40,7)}${glint(33,-34,6)}
  </g>`;
  if (value === 'Crown') return `<g stroke-linejoin="round" stroke-linecap="round">
    <path d="M-61 -26 L-43 17 Q0 29 43 17 L61 -26 L29 -6 L0 -42 L-29 -6Z" fill="${fill(id,'moon-gold')}" stroke="${goldEdge}" stroke-width="4"/>
    <path d="M-15 -32 Q-10 -64 0 -89 Q13 -63 17 -32 Q0 -22 -15 -32Z" fill="${sun}" stroke="${goldEdge}" stroke-width="3"/>
    <path d="M-11 -47 Q2 -46 11 -55 M-6 -65 Q1 -65 6 -71" fill="none" stroke="#a7611d" stroke-width="3"/>
    <path d="M-46 5 Q0 18 46 5 L43 19 Q0 30 -43 19Z" fill="${sun}" stroke="${goldEdge}" stroke-width="3"/>
    <path d="M0 -17 L10 -4 L0 9 L-10 -4Z" fill="${berry}" stroke="${goldEdge}" stroke-width="2"/>${glint(-45,-13,7)}${glint(43,-13,6)}
  </g>`;
  return '';
}

export function rewardGlasses(id: string) {
  const spiral = (cx: number) => {
    const points = Array.from({length: 100}, (_, i) => {
      const a = i / 99 * Math.PI * 4.1, r = 2 + i / 99 * 37;
      return `${cx+Math.cos(a)*r},${312+Math.sin(a)*r}`;
    }).join(' ');
    return `<circle cx="${cx}" cy="312" r="56" fill="${fill(id,'rainbow-enamel')}" fill-opacity=".12" stroke="#713e35" stroke-width="9"/><circle cx="${cx}" cy="312" r="56" fill="none" stroke="${fill(id,'rainbow-enamel')}" stroke-width="6"/>
    <polyline points="${points}" fill="none" stroke="${fill(id,'rainbow-enamel')}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".72"/><path d="M${cx-44} 299 Q${cx-36} 268 ${cx-10} 265" stroke="#fff6d5" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  };
  return `<g class="baker-rainbow-glasses">${spiral(297)}${spiral(423)}<path d="M352 308 Q360 298 368 308 M239 303 L219 295 M481 303 L501 295" stroke="${fill(id,'rainbow-enamel')}" stroke-width="6" fill="none" stroke-linecap="round"/></g>`;
}

export function rewardMoon(id: string, x: number, y: number, scale: number) {
  return `<g transform="translate(${x} ${y}) scale(${scale})" stroke-linejoin="round"><path d="M9 -30 C-15 -37 -34 -18 -33 4 C-32 30 -6 39 15 28 Q26 22 30 10 C11 23 -9 9 -10 -7 Q-12 -22 9 -30Z" fill="${fill(id,'moon-gold')}" stroke="${goldEdge}" stroke-width="3"/><path d="M-21 -13 Q-29 1 -23 12" fill="none" stroke="#fff5b9" stroke-width="3" stroke-linecap="round"/>${gem(id,18,-16,12)}${glint(34,-29,6)}</g>`;
}
export function rewardEarring(id: string, x: number) {
  return `<g stroke-linecap="round"><circle cx="${x}" cy="390" r="5" fill="${fill(id,'sun')}" stroke="${goldEdge}" stroke-width="2"/><path d="M${x} 395 V403" stroke="${goldEdge}" stroke-width="3"/>
  <g transform="translate(${x} 417)"><path d="M0 13 C-7 8 -17 0 -16 -8 Q-14 -20 -3 -14 L0 -11 Q8 -22 15 -12 Q22 -1 0 13Z" fill="${fill(id,'moon-gold')}" stroke="${goldEdge}" stroke-width="2.7"/><path d="M-11 -7 Q-9 -13 -5 -10" stroke="#fff9c9" stroke-width="2.5" fill="none"/></g></g>`;
}
export function rewardBracelet(id: string) {
  return `<g transform="translate(0 3)">${gem(id,0,0,6)}<path d="M-2 -1h.2 M2 -1h.2 M-2 2 Q0 4 2 1" stroke="#87441d" stroke-width="1" fill="none" stroke-linecap="round"/></g>`;
}

/** Compact illustrations use the same ornament paths as the character. */
export function rewardIcon(id: string, key: string, value: string): string {
  let art = '';
  if (key === 'hat') art = `<g transform="translate(30 34) scale(.25)">${rewardHead(id,value)}</g>`;
  if (key === 'eyes') art = `<g transform="translate(-27.6 -20) scale(.16)">${rewardGlasses(id)}</g>`;
  if (key === 'neck') art = `<path d="M8 11 Q10 38 30 42 Q50 38 52 11" fill="none" stroke="#a66024" stroke-width="3"/>${rewardMoon(id,30,43,.28)}`;
  if (key === 'ears') art = `<g transform="translate(-13 -262) scale(.7)">${rewardEarring(id,47)}${rewardEarring(id,75)}</g>`;
  if (key === 'wrist') art = `<ellipse cx="30" cy="29" rx="19" ry="11" fill="none" stroke="#a45e28" stroke-width="4"/>${Array.from({length: 7}, (_,i)=>`<circle cx="${13+i*5.6}" cy="${30+8*Math.sin(i*Math.PI/6)}" r="3.4" fill="${fill(id,'orchid')}" stroke="#744276" stroke-width="1"/>`).join('')}<g transform="translate(30 40) scale(1.1)">${rewardBracelet(id)}</g>`;
  return `<svg viewBox="0 0 60 60" aria-hidden="true" focusable="false"><defs>${rewardFinishes(id)}
  ${['sun','pearl','berry','orchid'].map((name,i)=>`<radialGradient id="${id}-${name}" cx=".3" cy=".2" r=".85"><stop stop-color="#fffbe5"/><stop offset=".42" stop-color="${['#ffce36','#ffe5c9','#f04b9c','#ad65ed'][i]}"/><stop offset="1" stop-color="${['#d97a16','#cb8b60','#a71c61','#6531a5'][i]}"/></radialGradient>`).join('')}</defs>${art}</svg>`;
}
