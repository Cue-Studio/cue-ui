// Motion for script (#780, #527): the times and the curve `app.css` gives as tokens, in ms, so a timer or a Svelte
// transition reads `T.reveal` and never a copy of 550. `motion.test.ts` holds the two together. A screen on the
// engine writes no raw time (lint: `scripts/lint/motion-tokens.js`).

/** The motion tokens in `app.css`, in ms: `--t-pan`, `--t-reveal`, `--t-step` and `--t-quick`. */
export const T = {
  /** A screen panning to the next. */
  pan: 800,
  /** Anything new on a screen coming in: lists dropping down, panels, notices. */
  reveal: 550,
  /** Between one row of a list and the next as they come in. */
  step: 40,
  /** Hover and press feedback, and a row making room in a list. */
  quick: 200,
} as const;

/** `--ease`: slow at both ends, so the eye can follow what moves. */
export const EASE = [0.65, 0, 0.35, 1] as const;

/** A cubic Bézier from (0, 0) to (1, 1) through `p1` and `p2`, as CSS draws one: progress over time. */
export function bezier([x1, y1, x2, y2]: readonly [number, number, number, number]): (t: number) => number {
  const at = (a: number, b: number, s: number) => 3 * a * s * (1 - s) ** 2 + 3 * b * s ** 2 * (1 - s) + s ** 3;
  return (t) => {
    if (t <= 0 || t >= 1) return t <= 0 ? 0 : 1;
    // x rises with s for any curve CSS accepts (x1, x2 in [0, 1]), so halving finds the s whose x is t.
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 30; i++) {
      const mid = (lo + hi) / 2;
      if (at(x1, x2, mid) < t) lo = mid;
      else hi = mid;
    }
    return at(y1, y2, (lo + hi) / 2);
  };
}

/** `--ease` as an easing function, for Svelte's transitions and `animate:`. */
export const ease = bezier(EASE);

/** Resolves after `ms`. For a wait on an animation, await its own end (`animation.finished`) instead. */
export const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

/** Whether this browser asks for less motion. */
export const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
