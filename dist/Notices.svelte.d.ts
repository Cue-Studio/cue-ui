export type Notice = {
    id: string | number;
    text: string;
};
type $$ComponentProps = {
    notices?: Notice[];
    /** Its × puts a notice away; without this, notices have no ×. */
    ondismiss?: (id: Notice['id']) => void;
    /** A line in amber, with no ×, for as long as it's set: what's still being tried. */
    waiting?: string;
    /** While `waiting` is set, closing the tab asks first (the browser words the question). */
    guard?: boolean;
};
declare const Notices: import("svelte").Component<$$ComponentProps, {}, "">;
type Notices = ReturnType<typeof Notices>;
export default Notices;
