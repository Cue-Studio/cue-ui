<script lang="ts">
  // A card of rows (cue-studio's Group, the Pipeline's stage cards): its figure (a count, or a date's day) large in
  // serif, its title, a blue dot for something new and a red badge for what needs you, and the list under it. A
  // collapsible card's head is a button that folds the list away, its chevron turning; with `quiet` it steps back, as
  // a card does while the one beside it is open (#313). The list's rows follow each other in as it opens, and its foot
  // keeps to the bottom of a scrolling list (#293).
  import type { Snippet } from 'svelte';
  import RollNumber from './RollNumber.svelte';

  let {
    title,
    figure,
    sub,
    badge = 0,
    badgeLabel = 'Needs you',
    dot = false,
    dotLabel = 'New',
    collapsible = false,
    open = $bindable(true),
    quiet = false,
    plain = false,
    ontoggle,
    count,
    empty = 'Nothing here',
    tone,
    id,
    children,
    foot,
  }: {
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
  } = $props();

  let expanded = $derived(!collapsible || open);
  function toggle() {
    open = !open;
    ontoggle?.(open);
  }
</script>

{#snippet head()}
  {#if figure !== undefined}
    <!-- Plain, a number is set as it is: a rolling one's windows put it off the title's baseline. -->
    <span class="figure">{#if typeof figure === 'number' && !plain}<RollNumber value={figure} />{:else}{figure}{/if}</span>
  {/if}
  {#if title}<span class="name">{title}</span>{/if}
  {#if sub}<span class="sub">{sub}</span>{/if}
  {#if dot}<span class="dot land" title={dotLabel}><span class="sr">{dotLabel}</span></span>{/if}
  {#if badge}<span class="badge land" title={badgeLabel}>{badge}<span class="sr"> {badgeLabel}</span></span>{/if}
  <span class="spacer"></span>
{/snippet}

<div class="group" class:plain {id}>
  {#if title || figure !== undefined}
    <div class="card" class:plain class:bare={plain && figure === undefined} class:expanded class:quiet class:late={tone === 'late'} class:now={tone === 'now'}>
      {#if collapsible}
        <button class="head" type="button" onclick={toggle} aria-expanded={expanded}>
          {@render head()}
          <span class="chevron" class:up={expanded}
            ><svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"><path d="M6 9l6 6 6-6"></path></svg
            ></span
          >
        </button>
      {:else}
        <div class="head" role="heading" aria-level="3">{@render head()}</div>
      {/if}
    </div>
  {/if}

  {#if expanded}
    <div class="list reveal">
      {#if count === 0}<div class="empty">{empty}</div>{/if}
      <div class="list cascade">{@render children?.()}</div>
      {#if foot}<div class="foot">{@render foot()}</div>{/if}
    </div>
  {/if}
</div>

<style>
  .group {
    display: flex;
    flex-direction: column;
    gap: 5px;
    min-width: 0;
  }
  .card {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 14px 14px 14px 18px;
    border-radius: var(--radius-md);
    background: rgba(var(--white-rgb), 0.45);
    transition:
      background 0.25s ease,
      box-shadow 0.25s ease;
  }
  .card.quiet .head {
    opacity: var(--quiet);
  }
  .card.quiet:hover .head {
    opacity: 1;
  }
  .card.expanded {
    background: var(--white);
    box-shadow: 0 8px 22px -16px rgba(var(--shadow-rgb), 0.4);
  }
  .head {
    flex-grow: 1;
    min-width: 0;
    transition: opacity 0.3s ease;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 0;
    border: none;
    background: none;
    font: inherit;
    text-align: left;
    color: var(--ink);
  }
  button.head {
    cursor: pointer;
  }
  .figure {
    font-family: var(--font-serif);
    font-size: 34px;
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }
  .name {
    font-size: 15px;
    font-weight: 500;
  }
  .sub {
    font-size: 13px;
    color: var(--ink-6);
  }
  .late .figure,
  .late .name,
  .now .figure {
    color: var(--red);
  }
  .dot {
    flex: none;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--blue);
  }
  .badge {
    min-width: 20px;
    height: 20px;
    padding: 0 6px;
    box-sizing: border-box;
    border-radius: var(--radius-pill);
    background: var(--red);
    color: var(--white);
    font-size: max(11px, var(--text-min));
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  /* Plain: a heading in the panel it sits in, as a timeline's days. */
  .card.plain,
  .card.plain.expanded {
    padding: 12px 4px 4px;
    background: none;
    box-shadow: none;
  }
  .plain .head {
    gap: 8px;
    align-items: baseline;
  }
  .plain .figure {
    font-size: 22px;
  }
  .plain .name {
    font-size: 12px;
    font-weight: 400;
    color: var(--ink-6);
  }
  .plain.bare .name {
    font-size: max(10.5px, var(--text-min, 0px));
    font-weight: 600;
    letter-spacing: 0.09em;
    text-transform: uppercase;
    color: var(--ink-7);
  }
  .plain.late .name {
    color: var(--red-date, var(--red));
  }
  .plain .sub {
    font-size: 12px;
    color: var(--ink-6);
  }
  /* Its rows close up under it, as lines of one list. */
  .group.plain,
  .group.plain .list {
    gap: 1px;
  }
  .spacer {
    flex-grow: 1;
  }
  .chevron {
    display: flex;
    color: var(--ink-4);
    transition: transform 0.3s ease;
  }
  .chevron.up {
    transform: rotate(180deg);
  }
  .list {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }
  .foot {
    position: sticky;
    bottom: 0;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
    margin: 4px 0 2px;
  }
  .empty {
    padding: 8px 12px;
    font-size: 13px;
    color: var(--ink-9);
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  /* The list drops in, and its rows follow one after another (cue-studio's .reveal and .cascade). */
  .reveal {
    animation: rise var(--t-reveal) var(--ease) both;
  }
  .cascade > :global(*) {
    animation: rise var(--t-reveal) var(--ease) both;
    animation-delay: calc(var(--t-step) * 9);
  }
  .cascade > :global(:nth-child(-n + 8)) {
    animation-delay: calc(var(--t-step) * var(--n, 1));
  }
  .cascade > :global(:nth-child(2)) {
    --n: 2;
  }
  .cascade > :global(:nth-child(3)) {
    --n: 3;
  }
  .cascade > :global(:nth-child(4)) {
    --n: 4;
  }
  .cascade > :global(:nth-child(5)) {
    --n: 5;
  }
  .cascade > :global(:nth-child(6)) {
    --n: 6;
  }
  .cascade > :global(:nth-child(7)) {
    --n: 7;
  }
  .cascade > :global(:nth-child(8)) {
    --n: 8;
  }
  /* A badge or dot pops in, just after the card does. */
  .land {
    animation: land 0.5s cubic-bezier(0.2, 0.9, 0.25, 1.3) 0.4s both;
  }
  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }
  @keyframes land {
    from {
      opacity: 0;
      transform: scale(0);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .reveal,
    .cascade > :global(*),
    .land {
      animation: none;
    }
  }

  /* On a phone the whole card is the button (#267). */
  @media (max-width: 640px) {
    .card:has(button.head) {
      padding: 0;
    }
    button.head {
      padding: 13px 14px 13px 16px;
    }
    .figure {
      font-size: 30px;
    }
  }
</style>
