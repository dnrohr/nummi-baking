// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { avatar, defaultLook, normalizeLook, wardrobe, hairStyles, hairColors, eyeColors, hats, glasses, necklaces, earrings, bracelets, shoes, wearableRewards } from './avatar';

describe('baker illustration', () => {
  it('starts with the copper-haired star baker and returns independent looks', () => {
    const a = normalizeLook(null), b = normalizeLook(null);
    expect(a).toEqual(defaultLook);
    a.d = 0;
    expect(b.d).toBe(3);
  });
  it('migrates original saved selections and tolerates invalid data', () => {
    expect(normalizeLook({eyes: 'Heart'})).toMatchObject({eyes: 'Heart', eyeColor: 'Green'});
    expect(normalizeLook({eyeColor: 'unknown'}).eyeColor).toBe('Green');
    expect(normalizeLook({d: 2, hair: 'Braids', color: 'Rainbow', hat: '🎀', eyes: '💗', neck: '💖', ears: '⭐', wrist: '💜'})).toEqual({ ...defaultLook, d: 2, hair: 'Braids', color: 'Rainbow', hat: 'Bow', eyes: 'Heart', neck: 'Heart', ears: 'Star', wrist: 'Purple' });
    expect(normalizeLook({d: 99, hair: 'bad', color: '<svg>', hat: '', eyes: ''})).toEqual({ ...defaultLook, hat: 'None', eyes: 'None' });
  });
  it('renders transparent scalable accessible SVGs with independent definitions', () => {
    const a = avatar(defaultLook), b = avatar(defaultLook);
    expect(a.getAttribute('viewBox')).toBe('0 0 360 610');
    expect(a.getAttribute('role')).toBe('img');
    expect(a.getAttribute('aria-label')).toContain('Star baker');
    const ids = [...a.querySelectorAll('[id]')].map(n => n.id);
    expect(ids.length).toBeGreaterThan(4);
    expect([...b.querySelectorAll('[id]')].some(n => ids.includes(n.id))).toBe(false);
    expect(a.querySelector('.baker-lids')).toBeTruthy();
    expect(a.querySelectorAll('image').length).toBeGreaterThanOrEqual(3);
    expect(a.querySelector('clipPath[id$="-skin"]')).toBeTruthy();
    expect(a.querySelector('clipPath[id$="front"]')).toBeTruthy();
  });
  it('colors every hair layer before restoring the face, with a separate outline for each style', () => {
    const contours = new Set<string | null>();
    for(const hair of hairStyles) for(const color of hairColors) {
      const svg = avatar({...defaultLook, hair, color});
      const skin = svg.querySelector('clipPath[id$="-skin"] path')!;
      contours.add(skin.getAttribute('d'));
      if(color==='Copper') continue;
      const layers = svg.querySelectorAll('image[href*="faces"]');
      const protectedFaces = [...layers].filter(image=>image.closest('g[clip-path*="-skin"]'));
      expect(protectedFaces).toHaveLength(2);
      for(const image of layers) expect(image.closest('g[filter], g[clip-path*="-skin"]')).toBeTruthy();
    }
    expect(contours.size).toBe(4);
  });
  it('keeps the original green art and tints only both irises under the eyelids', () => {
    const filters = new Set<string>();
    for (const eyeColor of eyeColors) {
      const svg = avatar({...defaultLook, eyeColor, color: 'Rainbow'});
      expect(svg.getAttribute('aria-label')).toContain(eyeColor.toLowerCase() + ' eyes');
      if (eyeColor === 'Green') {
        expect(svg.querySelector('.baker-irises')).toBeNull();
        continue;
      }
      expect(svg.querySelectorAll('clipPath[id$="-irises"] ellipse')).toHaveLength(2);
      expect(svg.querySelector('.baker-irises[clip-path*="-irises"] g[filter*="-iris"] image')).toBeTruthy();
      expect(svg.querySelector('.baker-irises + .baker-lids')).toBeTruthy();
      filters.add(svg.querySelector('filter[id$="-iris"] feColorMatrix')!.getAttribute('values')!);
    }
    expect(filters.size).toBe(eyeColors.length - 1);
  });
  it('keeps the heart lenses translucent, stars clear and rainbow rims free of swirls', () => {
    for (const eyes of ['Heart','Star'] as const) {
      const lenses = avatar({...defaultLook, eyes}).querySelectorAll('.baker-lens');
      expect(lenses).toHaveLength(2);
      for (const lens of lenses) {
        expect(lens.getAttribute('fill')).toBe(eyes === 'Heart' ? '#ff428c' : 'none');
        expect(Number(lens.getAttribute('fill-opacity'))).toBeLessThan(.3);
      }
    }
    const reward = avatar({...defaultLook, eyes:'Rainbow Spiral'}).querySelector('.baker-rainbow-glasses')!;
    expect(reward.querySelectorAll('circle')).toHaveLength(4);
    expect(reward.querySelector('polyline')).toBeNull();
  });
  it('restricts both alternative sneaker colors to the fabric on all four dresses', () => {
    for(const d of [0,1,2,3] as const) for(const shoes of ['Purple','Gold','Pink'] as const){
      const svg=avatar({...defaultLook,d,shoes});
      const tint=svg.querySelector('g[clip-path*="-shoes"] g[filter*="-fabric"]');
      if(shoes==='Purple'){expect(tint).toBeNull();continue;}
      expect(tint).toBeTruthy();
      expect(svg.querySelector('clipPath[id$="-shoes"] path')).toBeTruthy();
      expect(svg.querySelector('filter[id$="-fabric"] feComposite')?.getAttribute('in2')).toBe('purple');
    }
  });
  it('fits each headband to the hairstyle and removes the full band on None', () => {
    for (const hat of hats) {
      const paths = new Set<string | null>();
      for (const hair of hairStyles) {
        const band = avatar({ ...defaultLook, hair, hat }).querySelector('.baker-headband');
        if (hat === 'None') expect(band).toBeNull();
        else paths.add(band!.querySelector('path')!.getAttribute('d'));
      }
      if (hat !== 'None') expect(paths.size).toBe(hairStyles.length);
    }
  });
  it('positions the chosen beads at each dress wrist and leaves no beads on None', () => {
    for (const wrist of bracelets) {
      const placements = new Set<string | null>();
      for (const d of [0, 1, 2, 3] as const) {
        const band = avatar({ ...defaultLook, d, wrist }).querySelector('.baker-bracelet');
        if (wrist === 'None') expect(band).toBeNull();
        else {
          placements.add(band!.getAttribute('transform'));
          const finish = wrist === 'Pink' ? 'candy-pink' : wrist === 'Purple' ? 'royal-purple' : 'orchid';
          expect(!!band!.querySelector('.bracelet-charm')).toBe(wrist !== 'Mischievous Star');
          expect(band!.querySelectorAll(`circle[fill*="-${finish}"]`)).toHaveLength(7);
        }
      }
      if (wrist !== 'None') expect(placements.size).toBe(4);
    }
  });
  it('renders every dress, hairstyle, color and accessory without invalid SVG', () => {
    const looks = [
      ...([0,1,2,3] as const).map(d => ({ ...defaultLook, d })),
      ...hairStyles.map(hair => ({ ...defaultLook, hair })), ...hairColors.map(color => ({ ...defaultLook, color })),
      ...hats.map(hat => ({ ...defaultLook, hat })), ...glasses.map(eyes => ({ ...defaultLook, eyes })),
      ...necklaces.map(neck => ({ ...defaultLook, neck })), ...earrings.map(ears => ({ ...defaultLook, ears })),
      ...bracelets.map(wrist => ({ ...defaultLook, wrist })), ...shoes.map(shoes => ({ ...defaultLook, shoes })),
    ];
    for (const look of looks) {
      const svg = avatar(look);
      expect(svg.querySelector('parsererror')).toBeNull();
      expect(svg.innerHTML).not.toMatch(/undefined|NaN/);
    }
  });
});

describe('wardrobe', () => {
  const setup = () => {
    const root = document.createElement('main'), done = vi.fn(), back = vi.fn();
    wardrobe(root, defaultLook, done, back);
    const pick = (key: string, value: string) => root.querySelector<HTMLButtonElement>(`[data-key="${key}"][data-value="${value}"]`)!;
    return { root, done, back, pick };
  };
  it('shows all choices and identifies selected controls', () => {
    const {root, pick} = setup();
    expect(root.querySelectorAll('[data-key="d"]')).toHaveLength(4);
    expect(root.querySelectorAll('[data-key="hair"]')).toHaveLength(4);
    expect(root.querySelectorAll('[data-key="color"]')).toHaveLength(12);
    expect(root.querySelectorAll('.wardrobe-group')).toHaveLength(10);
    expect(root.querySelectorAll('[data-key="eyeColor"]')).toHaveLength(eyeColors.length);
    expect(pick('eyeColor','Green').getAttribute('aria-pressed')).toBe('true');
    expect(pick('d','3').getAttribute('aria-pressed')).toBe('true');
    expect(pick('color','Rainbow').getAttribute('aria-label')).toContain('Rainbow');
    expect(root.querySelectorAll('[data-reward]')).toHaveLength(0);
  });
  it('reveals only earned wearables and preserves selected rewards through save and reload', () => {
    const root = document.createElement('main'), done = vi.fn();
    wardrobe(root, defaultLook, done, vi.fn(), ['tucker','annie','scientist','unknown']);
    expect([...root.querySelectorAll<HTMLElement>('[data-reward]')].map(n => n.dataset.reward).sort()).toEqual(['annie','scientist','tucker']);
    root.querySelector<HTMLButtonElement>('[data-value="Paw Print"]')!.click();
    root.querySelector<HTMLButtonElement>('[data-value="Golden Heart"]')!.click();
    root.querySelector<HTMLButtonElement>('[data-value="Rainbow Spiral"]')!.click();
    root.querySelector<HTMLButtonElement>('[data-action="done"]')!.click();
    const saved = done.mock.calls[0][0];
    expect(normalizeLook(saved)).toEqual({...defaultLook, hat:'Paw Print', ears:'Golden Heart', eyes:'Rainbow Spiral'});
    wardrobe(root, saved, vi.fn(), vi.fn(), ['tucker','annie','scientist']);
    for (const value of ['Paw Print','Golden Heart','Rainbow Spiral']) expect(root.querySelector(`[data-value="${value}"]`)?.getAttribute('aria-pressed')).toBe('true');
  });
  it('renders all eight earned choices with illustrated thumbnails and preserves unknown saved rewards', () => {
    const root = document.createElement('main');
    wardrobe(root, defaultLook, vi.fn(), vi.fn(), Object.keys(wearableRewards));
    expect(root.querySelectorAll('[data-reward]')).toHaveLength(8);
    expect(root.querySelector('.has-many-hats')).toBeTruthy();
    for (const [id, reward] of Object.entries(wearableRewards)) {
      const button = root.querySelector(`[data-reward="${id}"]`)!;
      expect(button.querySelector('svg')).toBeTruthy();
      expect(normalizeLook({...defaultLook, [reward.key]:reward.value})[reward.key]).toBe(reward.value);
      expect(avatar(normalizeLook({...defaultLook, [reward.key]:reward.value})).innerHTML).not.toMatch(/undefined|NaN/);
    }
    const saved = {...defaultLook, hat:'Crown' as const};
    wardrobe(root, saved, vi.fn(), vi.fn());
    expect(root.querySelector('[data-reward]')).toBeNull();
    expect(root.querySelector('.wardrobe-preview svg')?.getAttribute('aria-label')).toContain('Star baker');
    expect(normalizeLook(saved).hat).toBe('Crown');
  });
  it('crops each dress and hairstyle from the corresponding source sheet', () => {
    const {root, pick} = setup();
    const crops = [0, 1, 2, 3].map(n => pick('d', String(n)).querySelector('svg svg')?.getAttribute('viewBox'));
    expect(crops).toEqual(['61 0 500 717', '567 0 500 717', '1079 0 500 717', '1601 0 500 717']);
    expect(pick('d','0').querySelector('svg svg')?.getAttribute('overflow')).toBe('hidden');
    expect(pick('hair','Ponytail').querySelector('svg')?.getAttribute('viewBox')).toBe('68 625 650 605');
    expect(root.querySelector('.wardrobe-preview image')).toBeTruthy();
  });
  it('updates the preview and commits a copy only on Done', () => {
    const {root, done, back, pick} = setup();
    pick('d','0').click(); pick('hair','Buns').click(); pick('color','Rainbow').click();
    pick('eyeColor','Violet').click();
    pick('hat','Flowers').click(); pick('eyes','Heart').click(); pick('neck','Star').click();
    pick('ears','Heart').click(); pick('wrist','Pink').click(); pick('shoes','Gold').click();
    expect(done).not.toHaveBeenCalled();
    expect(root.querySelector('.wardrobe-preview svg')?.getAttribute('aria-label')).toContain('rainbow buns');
    expect(pick('d','3').getAttribute('aria-pressed')).toBe('false');
    root.querySelector<HTMLButtonElement>('[data-action="done"]')!.click();
    expect(done).toHaveBeenCalledWith({ d: 0, hair: 'Buns', color: 'Rainbow', eyeColor: 'Violet', hat: 'Flowers', eyes: 'Heart', neck: 'Star', ears: 'Heart', wrist: 'Pink', shoes: 'Gold' });
    expect(back).not.toHaveBeenCalled();
    expect(defaultLook.d).toBe(3);
  });
  it('toggles accessories and cancels without changing the original', () => {
    const {root, done, back, pick} = setup();
    pick('hat','Unicorn').click();
    expect(pick('hat','None').getAttribute('aria-pressed')).toBe('true');
    pick('d','1').click();
    root.querySelector<HTMLButtonElement>('[data-action="back"]')!.click();
    expect(back).toHaveBeenCalledOnce();
    expect(done).not.toHaveBeenCalled();
    expect(defaultLook.hat).toBe('Unicorn');
    expect(defaultLook.d).toBe(3);
  });
  it('supports Escape to cancel', () => {
    const {root, back} = setup();
    root.querySelector('section')!.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true}));
    expect(back).toHaveBeenCalledOnce();
  });
});
