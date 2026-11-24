/** Something on a day: a dot of its kind's shape in its colour, written out when one month shows. */
export type SheetMark = {
    id: string;
    title: string;
    /** A CSS colour; the ink's by default. */
    colour?: string;
    /** One of `kinds`, by id: its shape, and what the kind buttons pick out. */
    kind?: string;
    /** Under its title when one month shows: when, where, what happens. */
    detail?: string;
};
/** A kind of mark: a button in the header that shows it alone, its shape the key to the dots. */
export type SheetKind = {
    id: string;
    label: string;
    shape?: 'dot' | 'ring' | 'diamond' | 'square';
};
import type { Snippet } from 'svelte';
type $$ComponentProps = {
    title: string;
    /** What's on each day, by `YYYY-MM-DD`. */
    marks?: Record<string, SheetMark[]>;
    kinds?: SheetKind[];
    /** Today, in the viewer's own time: passed in, so a server's render can't put it on another day. */
    today: Date;
    /** How many months show: 1 is the month rolling on from this week. */
    months?: number;
    /** The first month shown, in months from this one. */
    from?: number;
    /** The choices of how many months show; one choice hides them. */
    spans?: number[];
    onday?: (day: string) => void;
    onclose: () => void;
    hint?: string;
    closeLabel?: string;
    /** Esc closes it, unless something else already took the key (`defaultPrevented`). */
    escape?: boolean;
    /** The arrows and Today at the foot; off where only the months shown hold anything. */
    nav?: boolean;
    /** At the foot's left, after the hint: a key to the colours. */
    key?: Snippet;
};
declare const CueSheet: import("svelte").Component<$$ComponentProps, {}, "months" | "from">;
type CueSheet = ReturnType<typeof CueSheet>;
export default CueSheet;
