import type { Snippet } from 'svelte';
type $$ComponentProps = {
    title?: string;
    /** Large, in serif: a number rolls as it changes, a word is set as it is. */
    figure?: number | string;
    /** After the title, quieter: a month, a total. */
    sub?: string;
    /** How many need you: a red badge, none at 0. */
    badge?: number;
    badgeLabel?: string;
    dot?: boolean;
    dotLabel?: string;
    /** The head folds the list away and back. */
    collapsible?: boolean;
    open?: boolean;
    /** Stepped back, full strength again under the pointer. */
    quiet?: boolean;
    /** A heading over its rows rather than a card: no fill, the figure smaller and not rolling, a title alone set in
     *  small capitals.
     *  For a long list of sections in one panel, as a day-by-day timeline. */
    plain?: boolean;
    ontoggle?: (open: boolean) => void;
    /** How many rows are in it: at 0 the list says `empty` instead. */
    count?: number;
    empty?: string;
    /** The figure and title in red: something late. */
    tone?: 'late' | 'now';
    /** The card's element id, to scroll to or link to. */
    id?: string;
    /** The rows. */
    children?: Snippet;
    /** Under the rows, kept in sight at the foot of a scrolling list. */
    foot?: Snippet;
};
declare const Group: import("svelte").Component<$$ComponentProps, {}, "open">;
type Group = ReturnType<typeof Group>;
export default Group;
