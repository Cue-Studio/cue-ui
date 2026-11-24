import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { EASE, T, bezier, ease } from './motion';

const css = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8');
/** A token's value as `:root` gives it in `app.css`. */
const token = (name: string) => css.match(new RegExp(`^\\s*${name}:\\s*([^;]+);`, 'm'))?.[1].trim();
const ms = (v: string | undefined) =>
  v?.endsWith('ms') ? parseFloat(v) : v?.endsWith('s') ? parseFloat(v) * 1000 : NaN;

describe('motion tokens', () => {
  it.each(Object.entries(T))('T.%s is --t-%s in tokens.css', (name, value) => {
    expect(ms(token(`--t-${name}`))).toBe(value);
  });

  it('EASE is --ease in tokens.css', () => {
    expect(token('--ease')).toBe(`cubic-bezier(${EASE.join(', ')})`);
  });
});

describe('bezier', () => {
  it('starts at 0 and ends at 1', () => {
    expect(ease(0)).toBe(0);
    expect(ease(1)).toBe(1);
  });

  it('is linear for the straight line', () => {
    const line = bezier([0, 0, 1, 1]);
    for (const t of [0.1, 0.25, 0.5, 0.9]) expect(line(t)).toBeCloseTo(t, 4);
  });

  it('is slow at both ends and halfway at half time for --ease, which is symmetric', () => {
    expect(ease(0.5)).toBeCloseTo(0.5, 4);
    expect(ease(0.1)).toBeLessThan(0.1);
    expect(ease(0.9)).toBeGreaterThan(0.9);
  });

  it('never goes back', () => {
    let last = 0;
    for (let t = 0; t <= 1; t += 0.01) {
      const v = ease(t);
      expect(v).toBeGreaterThanOrEqual(last - 1e-9);
      last = v;
    }
  });

  it('matches a known point of ease-in-out (0.42, 0, 0.58, 1)', () => {
    // At x = 0.25, CSS's ease-in-out is at about 0.1292 (solved separately in Python: s ≈ 0.2251).
    expect(bezier([0.42, 0, 0.58, 1])(0.25)).toBeCloseTo(0.1291, 3);
  });
});
