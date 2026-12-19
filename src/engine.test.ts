import { describe, expect, it } from 'vitest';
import { analyze, bakeSeconds, hints, judge, measures, stageAt, type Food, type Mix, type Pan } from './engine';

const foods: Food[] = ['cake', 'bread', 'cookies', 'cupcakes', 'muffins'];
const pans: Record<Food, Pan> = { cake: 'round', bread: 'loaf', cookies: 'sheet', cupcakes: 'tin', muffins: 'tin' };
const double = (mix: Mix): Mix => Object.fromEntries(Object.entries(mix).map(([key, value]) => [key, value * 2]));

describe('recipe classification', () => {
  it.each(foods)('makes %s from its hint and keeps the result for a double batch', (food) => {
    const result = analyze(hints[food], pans[food]);
    expect(result).toMatchObject({ food, disaster: null, magic: false });
    expect(analyze(double(hints[food]), pans[food])).toEqual(result);
    expect(result.texture.length).toBeGreaterThan(0);
  });

  it('uses pans to shape baked goods', () => {
    expect(analyze(hints.cake, 'tin')).toMatchObject({ food: 'cupcakes', name: 'Cupcakes' });
    expect(analyze(hints.cake, 'heart').name).toBe('Heart Cake');
    expect(analyze(hints.bread, 'sheet')).toMatchObject({ food: 'bread', name: 'Flatbread' });
    expect(analyze(hints.cookies, 'round')).toMatchObject({ food: 'cookies', name: 'Giant Cookie' });
    expect(analyze(hints.muffins, 'tin').food).toBe('muffins');
  });

  it('recognizes ingredient substitutes and cream and yogurt contributions', () => {
    const magicCake = { flour: 4, dragonEggs: 4, fairyButter: 4, unicornSugar: 4, bakingPowder: 1, salt: 1 };
    expect(analyze(magicCake, 'round')).toMatchObject({ food: 'cake', magic: true, name: 'Rainbow Cake', disaster: null });
    expect(analyze({ moonFlour: 5, rainbowMilk: 3, yeast: 1, salt: 1 }, 'loaf'))
      .toMatchObject({ food: 'bread', name: 'Moon Bread' });
    const cream = { flour: 4, cream: 4, eggs: 2, butter: 1, sugar: 1, bakingPowder: 1, salt: 1 };
    const yogurt = { flour: 4, yogurt: 5, eggs: 2, butter: 1, sugar: 1, bakingPowder: 1, salt: 1 };
    expect(analyze(cream, 'tin').food).toBe('muffins');
    expect(analyze(yogurt, 'tin').food).toBe('muffins');
  });

  it.each([
    ['cake', 'Rainbow Cake'], ['bread', 'Moon Bread'], ['cookies', 'Star Cookies'],
    ['cupcakes', 'Fairy Cupcakes'], ['muffins', 'Dragon Muffins'],
  ] as [Food, string][])('names magical %s', (food, name) => {
    expect(analyze({ ...hints[food], edibleStars: 1 }, pans[food]))
      .toMatchObject({ food, name, magic: true, disaster: null });
  });

  it.each([
    ['cake', { flour: 4, eggs: 4, butter: 4, sugar: 12 }, 'Crater Cake'],
    ['bread', { flour: 5, milk: 3, yeast: 5 }, 'Balloon Bread'],
    ['cookies', { flour: 3, butter: 8, sugar: 2 }, 'Cookie Puddle'],
    ['cupcakes', { flour: 4, eggs: 4, butter: 4, sugar: 4, bakingPowder: 3 }, 'Cupcake Volcanoes'],
    ['muffins', { ...hints.muffins, rainbowDust: 3 }, 'Glitter Muffin'],
  ] as [Food, Mix, string][])('detects a distinct %s disaster', (food, mix, name) => {
    expect(analyze(mix, pans[food])).toMatchObject({ food, name, disaster: name });
    expect(analyze(double(mix), pans[food]).disaster).toBe(name);
  });

  it('handles missing flour, empty mixtures and invalid quantities safely', () => {
    expect(analyze({}, 'tin').disaster).toBeTruthy();
    expect(analyze({ flour: -2, milk: NaN, eggs: Infinity }, 'round').disaster).toBeTruthy();
    expect(judge({}, 'round', 'perfect', false).total).toBeLessThan(30);
  });

  it('lists a measure for every supported ingredient', () => {
    for (const id of ['eggs', 'milk', 'butter', 'cream', 'yogurt', 'rainbowMilk', 'fairyButter',
      'dragonEggs', 'flour', 'sugar', 'salt', 'bakingPowder', 'bakingSoda', 'yeast', 'gummyWorms',
      'marshmallows', 'sprinkles', 'candy', 'rainbowDust', 'unicornSugar', 'moonFlour', 'edibleStars', 'pixieDust']) {
      expect(measures[id]).toBeTruthy();
    }
    expect([measures.flour, measures.eggs, measures.milk, measures.salt]).toEqual(['scoop', 'egg', 'splash', 'pinch']);
  });
});

describe('baking timing', () => {
  it.each(foods)('has ordered stages and a generous golden window for %s', (food) => {
    const t = bakeSeconds[food];
    expect(t).toBeGreaterThanOrEqual(15);
    expect(t).toBeLessThanOrEqual(25);
    expect([0, 0.3, 0.6, 0.8, 1, 1.2, 1.3, 1.6].map((fraction) => stageAt(food, fraction * t)))
      .toEqual(['raw', 'underbaked', 'rising', 'perfect', 'perfect', 'perfect', 'overbaked', 'burnt']);
    expect(stageAt(food, -5)).toBe('raw');
  });
});

describe('judging', () => {
  it.each(foods)('allows an undecorated 30 for a perfect %s', (food) => {
    const result = judge(hints[food], pans[food], 'perfect', false);
    expect(result.scores).toEqual([10, 10, 10]);
    expect(result.total).toBe(30);
    expect(result.comments[2]).toBe('More, please!');
    expect(judge(double(hints[food]), pans[food], 'perfect', false)).toEqual(result);
  });

  it('gives specific feedback for baking stages and keeps Tucker generous', () => {
    const comments = (['raw', 'rising', 'underbaked', 'overbaked', 'burnt'] as const)
      .map((stage) => judge(hints.cake, 'round', stage, true));
    expect(new Set(comments.map((r) => r.comments[1])).size).toBe(5);
    for (const r of comments) {
      expect(r.scores[0]).toBeGreaterThanOrEqual(7);
      expect(r.scores[0]).toBeLessThanOrEqual(10);
      expect(r.scores[1]).toBeLessThan(10);
      expect(r.scores[2]).toBe(10);
      expect(r.total).toBe(r.scores.reduce((a, b) => a + b, 0));
    }
  });

  it('explains missing leavening, salt, too much salt and crowded mix-ins', () => {
    const { bakingPowder: _powder, ...noLeaven } = hints.cake;
    const { salt: _salt, ...noSalt } = hints.cookies;
    expect(judge(noLeaven, 'round', 'perfect', false).comments[1]).toMatch(/leaven/i);
    expect(judge(noSalt, 'sheet', 'perfect', false).comments[1]).toMatch(/salt/i);
    expect(judge({ ...hints.cookies, salt: 3 }, 'sheet', 'perfect', false).comments[1]).toMatch(/salty/i);
    expect(judge({ ...hints.cookies, candy: 4 }, 'sheet', 'perfect', false).comments[1]).toMatch(/mix-ins/i);
  });

  it('calls out missing yeast, excess sugar and time in the oven', () => {
    const { yeast: _yeast, ...bread } = hints.bread;
    expect(judge(bread, 'loaf', 'perfect', false).comments[1]).toMatch(/yeast/i);
    expect(judge({ ...hints.cookies, sugar: 3 }, 'sheet', 'perfect', false).comments[1]).toMatch(/sugar/i);
    expect(judge(hints.cake, 'round', 'burnt', false).comments[1]).toMatch(/too long/i);
  });

  it('penalizes a disaster and gives a separate actionable tip', () => {
    const r = judge({ ...hints.cupcakes, bakingPowder: 3 }, 'tin', 'perfect', true);
    expect(r.total).toBeLessThan(30);
    expect(r.scores).toEqual([7, 5, 10]);
    expect(r.comments[1]).toBe('Really gross!');
    expect(r.tip).toMatch(/leavening/);
  });
});
