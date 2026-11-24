/** A row's tag, a small pill under its title: red and amber for what's pressing, quiet for the rest. */
export type RowTag = {
    label: string;
    tone?: 'red' | 'amber' | 'green' | 'quiet';
};
/** A row's date: in words (`rel`), fading to the exact date (`abs`) while pointed at (#291); red once `soon`. */
export type RowDue = {
    rel: string;
    abs?: string;
    soon?: boolean;
};
/** The cue after a row's title: a dot (red, needs you; blue, new; or a colour of its own) and what it needs. */
export type RowCue = {
    tone?: 'you' | 'new';
    colour?: string;
    label: string;
    need?: string;
    ping?: boolean;
};
import type { Snippet } from 'svelte';
type $$ComponentProps = {
    title: string;
    href?: string;
    /** Opens in a new tab, with an arrow after the title. */
    external?: boolean;
    /** The title's link was followed. */
    onopen?: (e: MouseEvent) => void;
    /** Its background, a CSS colour; a faint fill of the ink by default. */
    tint?: string;
    /** On the left, at least 18px wide: what kind of thing it is, or a time to lead with. */
    icon?: Snippet;
    /** After the title, softer: how many it holds. */
    count?: string;
    /** After the title, on its line and fainter: who it's from, what it's for. Cut short with the title. */
    note?: string;
    cue?: RowCue;
    /** Beside the title, before the details: a chip. */
    aside?: Snippet;
    tag?: RowTag;
    due?: RowDue;
    /** A line of detail in place of the tag: who it's from, where it is. */
    meta?: string;
    /** In place of the tag, meta and date. */
    details?: Snippet;
    /** On the right: its buttons. */
    actions?: Snippet;
    /** Under the row, inside its item: what opens from it. */
    below?: Snippet;
    compact?: boolean;
    /** Stepped back, while something else has the eye. */
    faint?: boolean;
    /** The one open now: white, lifted a little. */
    selected?: boolean;
    /** Boxed in red (needs you) or blue (new), as with You or New picked. */
    boxed?: 'you' | 'new';
    /** Gone by: faded, as a posted row. */
    done?: boolean;
    /** On the row as `data-row`, for anything that finds it. */
    id?: string;
};
declare const Row: import("svelte").Component<$$ComponentProps, {}, "">;
type Row = ReturnType<typeof Row>;
export default Row;
