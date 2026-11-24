<script lang="ts" module>
  /** A row's tag, a small pill under its title: red and amber for what's pressing, quiet for the rest. */
  export type RowTag = { label: string; tone?: 'red' | 'amber' | 'green' | 'quiet' };
  /** A row's date: in words (`rel`), fading to the exact date (`abs`) while pointed at (#291); red once `soon`. */
  export type RowDue = { rel: string; abs?: string; soon?: boolean };
  /** The cue after a row's title: a dot (red, needs you; blue, new; or a colour of its own) and what it needs. */
  export type RowCue = { tone?: 'you' | 'new'; colour?: string; label: string; need?: string; ping?: boolean };
</script>

<script lang="ts">
  // A row in a card's list (cue-studio's Row, its frame): in a soft tint, its icon on the left, its title across the
  // top with its cue, and under it a tag on the left and its date on the right, what it is apart from what to do
  // (#290). A row with somewhere to go is one thing to click: a press anywhere on it follows its title's link, which
  // is still what a keyboard and a screen reader use (#344). On a phone, and where there's no hover, the link covers
  // the row; its actions are lifted above that, so a tap on one is still a tap on it (#1242). `compact` puts it on
  // one line, its tag and date in columns that line up down the list (#293).
  import type { Snippet } from 'svelte';

  let {
    title,
    href,
    external = false,
    onopen,
    tint,
    icon,
    count,
    note,
    cue,
    aside,
    tag,
    due,
    meta,
    details,
    actions,
    below,
    compact = false,
    faint = false,
    selected = false,
    boxed,
    done = false,
    id,
  }: {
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
  } = $props();

  let link = $state<HTMLAnchorElement>();
  function open(e: MouseEvent) {
    const own = (e.target as Element).closest('a, button, input, label, form, select, textarea, summary, [role=button], [contenteditable]');
    if (!href || own) return;
    // A click that ends a drag over the row's words, or is made with a key held, is left alone.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || String(getSelection())) return;
    link?.click();
  }
  let hasDetails = $derived(!!(details || tag || due || meta));
</script>

<div class="item" class:faint>
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div
    class="row"
    class:compact
    class:opens={!!href}
    class:selected
    class:you={boxed === 'you'}
    class:new={boxed === 'new'}
    class:done
    class:one={!hasDetails}
    data-row={id}
    style:background={selected ? undefined : tint}
    onclick={open}
  >
    {#if icon}<span class="icon">{@render icon()}</span>{/if}
    <div class="stack">
      {#if href}
        <a
          class="link"
          bind:this={link}
          {href}
          target={external ? '_blank' : undefined}
          rel={external ? 'noopener' : undefined}
          aria-current={selected ? 'true' : undefined}
          onclick={onopen}>{@render line()}</a
        >
      {:else}
        <span class="link">{@render line()}</span>
      {/if}
      {@render aside?.()}
      {#if hasDetails}
        <div class="details">
          {#if details}{@render details()}{:else}
            {#if tag}<span class="tag {tag.tone ?? 'quiet'}">{tag.label}</span>{/if}
            {#if meta}<span class="meta">{meta}</span>{/if}
            {#if due}
              <span class="due" class:soon={due.soon} class:when={!!due.abs}
                ><span class="rel">{due.rel}</span>{#if due.abs}<span class="abs">{due.abs}</span>{/if}</span
              >
            {/if}
          {/if}
        </div>
      {/if}
    </div>
    {#if actions}<span class="actions">{@render actions()}</span>{/if}
  </div>
  {@render below?.()}
</div>

{#snippet line()}
  <span class="title">{title}{#if count}<span class="count">{count}</span>{/if}{#if note}<span class="note">{note}</span>{/if}</span>
  {#if external}<svg
      class="ext"
      aria-label="Opens in a new tab"
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.4"
      stroke-linecap="round"
      stroke-linejoin="round"><path d="M7 17L17 7M9 7h8v8"></path></svg
    >{/if}
  {#if cue}
    <span
      class="dot dotin {cue.tone ?? ''}"
      class:ping={cue.ping}
      style:--c={cue.colour}
      title={cue.label}><span class="sr">{cue.label}</span></span
    >
    {#if cue.need}<span class="need">{cue.need}</span>{/if}
  {/if}
{/snippet}

<style>
  .item {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .item > .row {
    transition:
      opacity 0.4s var(--ease),
      box-shadow 0.4s var(--ease),
      background 0.4s var(--ease);
  }
  .item.faint > .row {
    opacity: 0.35;
  }
  .row {
    position: relative;
    display: flex;
    align-items: flex-start;
    gap: 10px;
    min-height: 44px;
    box-sizing: border-box;
    padding: 6px 10px 6px 14px;
    /* A list can set its rows' corners and, on one line, their height and padding (--row-height, --row-pad). */
    border-radius: var(--row-radius, var(--radius-sm));
    background: var(--surface-field);
  }
  .row.one {
    align-items: center;
  }
  /* A row with somewhere to go is one thing to click (#344). */
  .row.opens {
    cursor: pointer;
  }
  /* Pointed at, it darkens a shade, so it reads as something to open. */
  .row.opens::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: rgba(var(--ink-rgb), 0.04);
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.25s var(--ease);
  }
  @media (hover: hover) {
    .row.opens:hover::before {
      opacity: 1;
    }
  }
  .row.selected {
    background: var(--white);
    box-shadow: 0 2px 10px -4px rgba(var(--shadow-rgb), 0.25);
  }
  .row.selected::before {
    display: none;
  }
  .row.you {
    box-shadow: inset 0 0 0 1.5px rgba(var(--red-rgb), 0.5);
  }
  .row.new {
    box-shadow: inset 0 0 0 1.5px rgba(var(--blue-rgb), 0.4);
  }
  .row.done {
    opacity: 0.55;
  }
  .icon {
    align-self: center;
    min-width: 18px;
    flex-shrink: 0;
    display: flex;
    justify-content: center;
    color: var(--ink-3);
  }
  .stack {
    flex-grow: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }
  /* The tag on the left under the title, the date on the right (#290). */
  .details {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-width: 0;
  }
  .link {
    flex-grow: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 9px;
    color: inherit;
    text-decoration: none;
  }
  .title {
    min-width: 0;
    font-size: 13.5px;
    font-weight: 500;
    color: var(--ink);
  }
  .count {
    font-weight: 400;
    color: var(--ink-6);
  }
  .note {
    margin-left: 6px;
    font-weight: 400;
    color: var(--ink-9);
  }
  .ext {
    flex: none;
    color: var(--ink-8);
  }
  .dot {
    --c: var(--ink-9);
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
    background: var(--c);
  }
  .dot.you {
    background: var(--red);
  }
  .dot.new {
    background: var(--blue);
  }
  /* Glows with the red dot's pulses beside it, the same three, then stays (#316). */
  .need {
    flex-shrink: 0;
    font-size: 12.5px;
    font-weight: 500;
    color: var(--red-deep);
    white-space: nowrap;
    animation: glow 2.6s ease-in-out 0.9s 3;
  }
  @keyframes glow {
    0%,
    100% {
      text-shadow: none;
    }
    35% {
      text-shadow:
        0 0 6px rgba(var(--red-rgb), 0.55),
        0 0 14px rgba(var(--red-rgb), 0.3);
    }
  }
  /* A row's dot pops in, just after the row comes in. */
  .dotin {
    animation: dotin 0.5s cubic-bezier(0.2, 0.9, 0.25, 1.3) 0.4s both;
  }
  @keyframes dotin {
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
    .need,
    .dotin {
      animation: none;
    }
  }
  .tag {
    display: inline-flex;
    align-items: center;
    box-sizing: border-box;
    height: 22px;
    padding: 0 9px;
    border-radius: var(--radius-pill);
    font-size: max(11px, var(--text-min));
    font-weight: 600;
    white-space: nowrap;
  }
  .tag.red {
    color: var(--red-deep);
    background: var(--red-tint);
  }
  .tag.amber {
    color: var(--amber-deep);
    background: var(--amber-tint);
  }
  .tag.green {
    color: var(--green-deep);
    background: color-mix(in srgb, var(--green) 14%, transparent);
  }
  .tag.quiet {
    color: var(--ink-4);
    background: var(--surface-fill);
  }
  .meta {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 12.5px;
    color: var(--ink-6);
  }
  .due {
    margin-left: auto;
    font-size: 12.5px;
    white-space: nowrap;
    color: var(--ink);
  }
  .due.soon {
    font-weight: 600;
    color: var(--red-date);
  }
  .when {
    display: inline-grid;
    justify-items: end;
  }
  .when > span {
    grid-area: 1 / 1;
    transition: opacity 0.35s var(--ease);
  }
  .when .abs,
  .when:hover .rel {
    opacity: 0;
  }
  .when:hover .abs {
    opacity: 1;
  }
  .actions {
    position: relative;
    z-index: 1;
    flex: none;
    align-self: center;
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  /* One line: the title, cut short if it has to be, then the details in columns of their own (#293). A phone keeps
     the two lines. */
  @media (min-width: 641px) {
    .row.compact {
      height: var(--row-height, 38px);
      min-height: 0;
      padding: var(--row-pad, 0 10px 0 14px);
      align-items: center;
    }
    .compact .stack {
      flex-direction: row;
      align-items: center;
      gap: 12px;
    }
    .compact .title {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .compact .details {
      flex-shrink: 0;
      display: grid;
      grid-template-columns: 128px 150px;
      justify-items: start;
    }
    .compact .details > :last-child {
      justify-self: end;
    }
  }

  /* Where there's no pointer to hover with, and on a phone, a tap anywhere on the row opens it (#267). */
  @media (hover: none), (max-width: 640px) {
    a.link::after {
      content: '';
      position: absolute;
      inset: 0;
    }
    /* What's passed in beside the title stays above the link's cover, so a control there still takes its tap. */
    .stack > :not(.link) {
      position: relative;
      z-index: 1;
    }
  }
  @media (max-width: 640px) {
    .when {
      justify-items: start;
    }
    .details {
      flex-wrap: wrap;
      row-gap: 6px;
    }
    .row {
      padding: 9px 10px 9px 12px;
    }
    .title {
      font-size: 14.5px;
      line-height: 1.3;
    }
    .tag {
      height: 26px;
    }
  }
  /* Where a finger does the tapping (#298) the tag keeps its size; the date that fades in on hover is drawn over the
     row's link, invisible, so a tap on it goes through to the row. */
  @media (hover: none) and (pointer: coarse) {
    .tag {
      height: 26px;
      min-height: 0;
    }
    .when {
      pointer-events: none;
    }
  }
  @media (hover: none) and (pointer: coarse) and (min-width: 641px) {
    .row.compact {
      height: var(--tap);
    }
  }
</style>
