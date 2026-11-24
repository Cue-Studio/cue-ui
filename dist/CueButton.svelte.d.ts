import type { Snippet } from 'svelte';
type $$ComponentProps = {
    onclick?: () => void;
    type?: 'button' | 'submit';
    disabled?: boolean;
    lit?: boolean;
    /** Pressable but not yet the step it's for: faint, as an override is. */
    soft?: boolean;
    /** Not yet, but pressable (#810): grey as a disabled one, so a press can point at what's left to do. */
    held?: boolean;
    title?: string;
    children: Snippet;
};
declare const CueButton: import("svelte").Component<$$ComponentProps, {}, "">;
type CueButton = ReturnType<typeof CueButton>;
export default CueButton;
