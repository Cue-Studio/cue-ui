<script module lang="ts">
  export type MoreItem = {
    label: string;
    onselect: () => void;
    /** In red: it can't be taken back. */
    danger?: boolean;
    /** Asked once more before `onselect`: the question, and the button that answers yes (`no` keeps it). */
    confirm?: { ask: string; yes: string; no?: string };
  };
</script>

<script lang="ts">
  // What shouldn't happen by a slip, behind a small round button (cue-studio's More, Ben, 12 Oct): pressed, its lines
  // drop down under it one after another, each a pill, and the rest of the window steps back behind a veil. A line
  // with `confirm` asks once more first ("Delete it for good?"). A press outside, the veil, or Esc folds it away; Esc
  // that folds it is spent there (`preventDefault`), so the app's own Esc doesn't also close what it sits in.
  let {
    items,
    label = 'More',
    veil = true,
  }: {
    items: MoreItem[];
    /** The button's name for a screen reader. */
    label?: string;
    /** The rest of the window steps back while it's open. */
    veil?: boolean;
  } = $props();

  let open = $state(false);
  let asking = $state<MoreItem | null>(null);
  let wrap = $state<HTMLElement>();
  let dots = $state<HTMLButtonElement>();
  let menu = $state<HTMLElement>();
  // Focus goes to its first line on opening (and to the question's yes), and back to the button on closing, so it's
  // never left on a line that has gone or been made inert.
  const first = () => queueMicrotask(() => menu?.querySelector<HTMLElement>('button')?.focus());
  function close() {
    const inside = !!menu?.contains(document.activeElement);
    open = false;
    asking = null;
    if (inside) dots?.focus();
  }
  function toggle() {
    if (open) return close();
    open = true;
    asking = null;
    first();
  }
  function shut(e: Event) {
    if (!open) return;
    if (e instanceof KeyboardEvent) {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      close();
      // By the path the press took, not where its target is now: a line that gives way to its question would read
      // as a press outside.
    } else if (!wrap || !e.composedPath().includes(wrap)) close();
  }
  function pick(it: MoreItem) {
    if (it.confirm && asking !== it) {
      asking = it;
      return first();
    }
    close();
    it.onselect();
  }
</script>

<!-- Capture, so a press that folds it is seen before the app's own handlers. -->
<svelte:window onclickcapture={shut} onkeydowncapture={shut} />

<div class="more" bind:this={wrap}>
  {#if veil}
    <div class="veil" class:shown={open} aria-hidden="true" onclick={close}></div>
  {/if}
  <button
    class="dots"
    bind:this={dots}
    type="button"
    class:on={open}
    aria-label={label}
    aria-expanded={open}
    onclick={toggle}
  >
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"
      ><circle cx="5" cy="12" r="1.9" /><circle cx="12" cy="12" r="1.9" /><circle cx="19" cy="12" r="1.9" /></svg
    >
  </button>
  <div class="menu" class:shown={open} bind:this={menu} aria-hidden={!open} inert={!open}>
    {#if asking?.confirm}
      <span class="ask">{asking.confirm.ask}</span>
      <button type="button" class:danger={asking.danger} onclick={() => pick(asking!)}
        >{asking.confirm.yes}</button
      >
      <button type="button" onclick={() => ((asking = null), first())}>{asking.confirm.no ?? 'Keep it'}</button>
    {:else}
      {#each items as it, i (i)}
        <button type="button" class:danger={it.danger && !it.confirm} onclick={() => pick(it)}
          >{it.label}</button
        >
      {/each}
    {/if}
  </div>
</div>

<style>
  .more {
    position: relative;
    z-index: 30;
    flex-shrink: 0;
  }
  .veil {
    position: fixed;
    inset: 0;
    background: var(--surface-sheet);
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.3s var(--ease);
  }
  .veil.shown {
    opacity: 0.75;
    pointer-events: auto;
  }
  /* As a window's × beside it: round, the same size, quiet. */
  .dots {
    position: relative;
    width: 40px;
    height: 40px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: var(--surface-fill);
    color: var(--ink-4);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition:
      color 0.3s var(--ease),
      background 0.3s var(--ease);
  }
  .dots:hover,
  .dots.on {
    color: var(--ink);
    background: rgba(var(--ink-rgb), 0.1);
  }
  /* Right-aligned under it, each line a pill, dropping in one after another. */
  .menu {
    position: absolute;
    right: 0;
    top: 48px;
    z-index: 20;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 6px;
    visibility: hidden;
    pointer-events: none;
    transition: visibility 0s linear 0.45s;
  }
  .menu.shown {
    visibility: visible;
    pointer-events: auto;
    transition: none;
  }
  .menu > * {
    padding: 9px 14px;
    border: 0;
    border-radius: var(--radius-pill);
    background: var(--surface-pill);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    box-shadow: 0 6px 20px -10px rgba(var(--shadow-rgb), 0.35);
    font: inherit;
    font-size: 13px;
    font-weight: 500;
    color: var(--ink-3);
    white-space: nowrap;
    opacity: 0;
    transform: translateY(-8px);
    transition:
      opacity 0.3s var(--ease),
      transform 0.3s var(--ease),
      color 0.3s var(--ease);
  }
  .menu > button {
    cursor: pointer;
  }
  .menu > button:hover {
    color: var(--ink);
  }
  .menu.shown > * {
    opacity: 1;
    transform: none;
  }
  .menu.shown > :nth-child(2) {
    transition-delay: 0.05s;
  }
  .menu.shown > :nth-child(3) {
    transition-delay: 0.1s;
  }
  .menu.shown > :nth-child(n + 4) {
    transition-delay: 0.15s;
  }
  .menu > .ask {
    color: var(--ink-4);
    font-weight: 400;
  }
  .menu > .danger {
    color: var(--red);
  }
  @media (max-width: 640px) {
    .dots {
      width: 44px;
      height: 44px;
    }
  }
  @media (hover: none) and (pointer: coarse) {
    .dots {
      width: var(--tap);
      height: var(--tap);
    }
    .menu > button {
      min-height: var(--tap);
    }
  }
</style>
