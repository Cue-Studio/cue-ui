/** The motion tokens in `app.css`, in ms: `--t-pan`, `--t-reveal`, `--t-step` and `--t-quick`. */
export declare const T: {
    /** A screen panning to the next. */
    readonly pan: 800;
    /** Anything new on a screen coming in: lists dropping down, panels, notices. */
    readonly reveal: 550;
    /** Between one row of a list and the next as they come in. */
    readonly step: 40;
    /** Hover and press feedback, and a row making room in a list. */
    readonly quick: 200;
};
/** `--ease`: slow at both ends, so the eye can follow what moves. */
export declare const EASE: readonly [0.65, 0, 0.35, 1];
/** A cubic Bézier from (0, 0) to (1, 1) through `p1` and `p2`, as CSS draws one: progress over time. */
export declare function bezier([x1, y1, x2, y2]: readonly [number, number, number, number]): (t: number) => number;
/** `--ease` as an easing function, for Svelte's transitions and `animate:`. */
export declare const ease: (t: number) => number;
/** Resolves after `ms`. For a wait on an animation, await its own end (`animation.finished`) instead. */
export declare const wait: (ms: number) => Promise<void>;
/** Whether this browser asks for less motion. */
export declare const reduced: () => boolean;
