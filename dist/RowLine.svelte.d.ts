import type { Snippet } from 'svelte';
type $$ComponentProps = {
    /** The person's or brand's colour, a CSS colour. */
    colour: string;
    /** A round dot (a person) or a square swatch (a brand). */
    mark?: 'dot' | 'swatch';
    name: string;
    tags?: string[];
    /** Its tags are codes, spaced out a little. */
    code?: boolean;
    /** The line under the name. */
    meta?: string;
    /** Stepped back, as someone who has left. */
    faded?: boolean;
    /** Before the mark: a drag grip. */
    before?: Snippet;
    /** On the right: its button. */
    action?: Snippet;
};
declare const RowLine: import("svelte").Component<$$ComponentProps, {}, "">;
type RowLine = ReturnType<typeof RowLine>;
export default RowLine;
