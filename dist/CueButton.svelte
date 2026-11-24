<script lang="ts">
  // A cue button (Ben, 4 Nov, #796, #801): any button that ends the presser's part of the work ("if its the end of
  // their job, it should be red"). Red with a white pulsing dot while it's lit; the sheet round it no longer fades
  // (Ben, 16 Nov, #847). Lit unless it's disabled, or
  // only once `lit` says so: a button that can be pressed before it's the next step stays dark till then.
  import type { Snippet } from 'svelte';
  import { cubicInOut } from 'svelte/easing';
  import { fade } from 'svelte/transition';

  let {
    onclick,
    type = 'button',
    disabled = false,
    lit = !disabled,
    soft = false,
    held = false,
    title,
    children,
  }: {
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
  } = $props();
  let on = $derived(lit && !disabled && !held);
</script>

<button
  class="cta"
  class:cue={on}
  class:soft
  class:held
  aria-disabled={held || undefined}
  {type}
  {onclick}
  {disabled}
  {title}
  >{#if on}<span class="cuedot ping" transition:fade={{ duration: 400, easing: cubicInOut }}
    ></span>{/if}{@render children()}</button
>

<style>
  .held:not(:disabled) {
    background: rgba(var(--ink-rgb), 0.08);
    color: var(--ink-10);
    cursor: not-allowed;
  }
  .soft:not(:disabled) {
    opacity: 0.4;
  }
</style>
