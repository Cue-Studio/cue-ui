<script lang="ts">
  // A row's line in a card's list (#780): its colour, its name with its tags, a line of detail under them, and its
  // button on the right. People and Brands draw their rows with it. It sits in the caller's `<li class="ui-row">`,
  // which keeps the `animate:` a keyed list puts on its own element, and what opens under it (`ui-fold`).
  import type { Snippet } from 'svelte';

  let {
    colour,
    mark = 'dot',
    name,
    tags = [],
    code = false,
    meta,
    faded = false,
    before,
    action,
  }: {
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
  } = $props();
</script>

<div class="ui-line">
  {@render before?.()}
  <span class="ui-mark {mark}" style:--c={colour} aria-hidden="true"></span>
  <span class="who" class:faded>
    <span class="ui-name">{name}</span>
    {#each tags as t, i (i)}<span class="ui-chip" class:code>{t}</span>{/each}
    {#if meta}<span class="meta">{meta}</span>{/if}
  </span>
  {@render action?.()}
</div>

<style>
  .ui-line {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .ui-mark {
    flex: none;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: var(--c);
  }
  .ui-mark.swatch {
    width: 14px;
    height: 14px;
    border-radius: var(--radius-xs);
  }
  .who {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 6px;
  }
  .who.faded {
    opacity: 0.6;
  }
  .ui-name {
    font-size: 15px;
    font-weight: 600;
  }
  .code {
    letter-spacing: 0.04em;
  }
  .meta {
    flex-basis: 100%;
    min-width: 0;
    overflow-wrap: anywhere;
    font-size: 12.5px;
    color: var(--ink-6);
  }
</style>
