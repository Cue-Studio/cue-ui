export type MoreItem = {
    label: string;
    onselect: () => void;
    /** In red: it can't be taken back. */
    danger?: boolean;
    /** Asked once more before `onselect`: the question, and the button that answers yes (`no` keeps it). */
    confirm?: {
        ask: string;
        yes: string;
        no?: string;
    };
};
type $$ComponentProps = {
    items: MoreItem[];
    /** The button's name for a screen reader. */
    label?: string;
    /** The rest of the window steps back while it's open. */
    veil?: boolean;
};
declare const More: import("svelte").Component<$$ComponentProps, {}, "">;
type More = ReturnType<typeof More>;
export default More;
