<script lang="ts" module>
  /** Something on a day: a dot of its kind's shape in its colour, written out when one month shows. */
  export type SheetMark = {
    id: string;
    title: string;
    /** A CSS colour; the ink's by default. */
    colour?: string;
    /** One of `kinds`, by id: its shape, and what the kind buttons pick out. */
    kind?: string;
    /** Under its title when one month shows: when, where, what happens. */
    detail?: string;
  };
  /** A kind of mark: a button in the header that shows it alone, its shape the key to the dots. */
  export type SheetKind = { id: string; label: string; shape?: 'dot' | 'ring' | 'diamond' | 'square' };
</script>

<script lang="ts">
  // Cue Sheet (cue-studio's CueSheet, #434, #1243): months on one screen, a week to a row under M to S, as a cue sheet
  // lays cues against the clock, opened over the page in a glass window of its own. Each day shows what's on it as
  // dots, a shape for each kind; with one month showing (a month rolling on from this week, today in its top row) each
  // is written out. Pressing a kind shows it alone, the days without it fading back. The arrows at the foot move a
  // month or a year, Today comes back, and 1, 6 or 12 months show. Pressing a day calls `onday`; a press on the veil
  // or the × calls `onclose`.
  import { cubicInOut } from 'svelte/easing';
  import type { Snippet } from 'svelte';
  import { grids as gridsOf, headWords, iso } from './calendar';

  let {
    title,
    marks = {},
    kinds = [],
    today,
    months = $bindable(1),
    from = $bindable(0),
    spans = [1, 6, 12],
    onday,
    onclose,
    hint = 'Press a day to open it.',
    closeLabel,
    escape = true,
    nav = true,
    key,
  }: {
    title: string;
    /** What's on each day, by `YYYY-MM-DD`. */
    marks?: Record<string, SheetMark[]>;
    kinds?: SheetKind[];
    /** Today, in the viewer's own time: passed in, so a server's render can't put it on another day. */
    today: Date;
    /** How many months show: 1 is the month rolling on from this week. */
    months?: number;
    /** The first month shown, in months from this one. */
    from?: number;
    /** The choices of how many months show; one choice hides them. */
    spans?: number[];
    onday?: (day: string) => void;
    onclose: () => void;
    hint?: string;
    closeLabel?: string;
    /** Esc closes it, unless something else already took the key (`defaultPrevented`). */
    escape?: boolean;
    /** The arrows and Today at the foot; off where only the months shown hold anything. */
    nav?: boolean;
    /** At the foot's left, after the hint: a key to the colours. */
    key?: Snippet;
  } = $props();

  const todayKey = $derived(iso(today));
  const WEEK = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const WEEK_LONG = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  let focus = $state<string | null>(null);
  const shapeOf = (kind?: string) => kinds.find((k) => k.id === kind)?.shape ?? 'dot';
  const on = (day: string) => (marks[day] ?? []).filter((m) => !focus || m.kind === focus);
  /** A day without the kind in focus fades back; every day is lit with none picked. */
  const lit = (day: string) => !focus || (marks[day] ?? []).some((m) => m.kind === focus);

  let grids = $derived(gridsOf(today, from, months));
  let words = $derived(headWords(today, from, months));
  // Which way the months last moved, so the header's words roll that way; and once moved, the months no longer come
  // in one after another as they did when the sheet opened.
  let dir = $state(1);
  let moved = $state(false);
  function move(n: number) {
    dir = Math.sign(n) || 1;
    moved = true;
    from += n;
  }
  function home() {
    dir = from > 0 ? -1 : 1;
    moved = true;
    from = 0;
  }
  function show(n: number) {
    dir = n > months ? 1 : -1;
    moved = true;
    months = n;
  }

  // Opening moves focus into the sheet, so the keyboard starts where the eye does; closing gives it back to what had
  // it, usually the button that opened it.
  let sheet = $state<HTMLElement>();
  $effect(() => {
    const before = document.activeElement as HTMLElement | null;
    sheet?.focus();
    return () => before?.focus?.();
  });
  function keydown(e: KeyboardEvent) {
    if (e.key === 'Tab' && sheet) return hold(e, sheet);
    if (!escape || e.key !== 'Escape' || e.defaultPrevented) return;
    e.preventDefault();
    onclose();
  }

  // Tab stays in the sheet, going round from its last control to its first, while the page behind is veiled.
  function hold(e: KeyboardEvent, box: HTMLElement) {
    const all = [...box.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input, select, textarea')];
    if (!all.length) return;
    const [first, last] = [all[0], all[all.length - 1]];
    const at = document.activeElement;
    if (e.shiftKey && (at === first || at === box)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && at === last) {
      e.preventDefault();
      first.focus();
    }
  }

  // A word or digit rolling over, as on a counter: on, the new one comes up from below and the old goes up and away;
  // back, the other way. Each a touch after the one before, in the order read going on, the other way going back.
  function roll(_: Element, { into = false, delay = 0 }: { into?: boolean; delay?: number } = {}) {
    const d = dir * (into ? 1 : -1);
    return { delay, duration: 1200, easing: cubicInOut, css: (t: number) => `translate: 0 ${(1 - t) * 100 * d}%` };
  }
  const wave = (all: string[], i: number, j: number) => (dir > 0 ? i : all.length - 1 - i) * 70 + j * 40;
  const label = (d: Date, withYear = false) =>
    d.toLocaleDateString('en-AU', withYear ? { month: 'long', year: 'numeric' } : { month: 'long' });
  const exact = (d: Date) =>
    d.toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
</script>

<svelte:window onkeydown={keydown} />

{#snippet rolls(all: string[])}
  {#each all as w, i (i)}<span class="word" aria-hidden="true"
      >{#if /^\d+$/.test(w)}{#each w as c, j (j)}<span class="digit"
            >{#key c}<span in:roll={{ into: true, delay: wave(all, i, j) }} out:roll={{ delay: wave(all, i, j) }}
                >{c}</span
              >{/key}</span
          >{/each}{:else}<span class="digit"
          >{#key w}<span in:roll={{ into: true, delay: wave(all, i, 0) }} out:roll={{ delay: wave(all, i, 0) }}
              >{w}</span
            >{/key}</span
        >{/if}</span
    >{/each}
{/snippet}

<div class="veil" onclick={onclose} role="presentation"></div>
<div class="sheet glass" role="dialog" aria-modal="true" aria-label={title} tabindex="-1" bind:this={sheet}>
  <header>
    <h1>{title}</h1>
    <span class="span"><span class="sr">{words.join(' ')}</span>{@render rolls(words)}</span>
    {#if kinds.length}
      <div class="kinds" class:focused={!!focus} role="group" aria-label="Show only">
        {#each kinds as k (k.id)}
          <button
            class="kind"
            type="button"
            class:on={focus === k.id}
            aria-pressed={focus === k.id}
            onclick={() => (focus = focus === k.id ? null : k.id)}
            ><span class="dot key {k.shape ?? 'dot'}"></span>{k.label}</button
          >
        {/each}
      </div>
    {/if}
    <button class="close" type="button" aria-label={closeLabel ?? `Close ${title}`} title="Close" onclick={onclose}
      >×</button
    >
  </header>

  <div class="body">
    <div
      class="year"
      class:one={months === 1}
      class:moved
      style:--cols={months === 1 ? 1 : 3}
      style:--rows={months === 1 ? 1 : Math.ceil(months / 3)}
    >
      {#each grids as m, mi (m.i)}
        <section class="month" style:--i={mi} aria-label={label(m.first, true)}>
          <h2>
            <span class="mname">{label(m.first)}</span>
            {#if m.last && m.last.getMonth() !== m.first.getMonth()}<span class="mname to">–</span>
              <span class="mname">{label(m.last)}</span>{/if}
            {#if m.year}<span class="yr">{(m.last ?? m.first).getFullYear()}</span>{/if}
          </h2>
          <div class="wk wd" aria-hidden="true">
            {#each months === 1 ? WEEK_LONG : WEEK as w, i (i)}<span>{w}</span>{/each}
          </div>
          {#each m.weeks as wk (wk.key)}
            <div class="wk">
              {#each wk.days as d, i (i)}
                {#if d}
                  {@const day = iso(d)}
                  {@const all = on(day)}
                  <button
                    class="day"
                    type="button"
                    class:today={day === todayKey}
                    class:past={day < todayKey}
                    class:dim={!lit(day)}
                    style:grid-column={i + 1}
                    aria-label="{exact(d)}{day === todayKey ? ', today' : ''}{all.length
                      ? `: ${all.map((x) => x.title).join('; ')}`
                      : ''}"
                    aria-current={day === todayKey ? 'date' : undefined}
                    onclick={() => onday?.(day)}
                  >
                    <span class="n"
                      >{m.last && d.getDate() === 1
                        ? d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short' })
                        : d.getDate()}</span
                    >
                    {#if all.length && months === 1}
                      <!-- One month showing, there's room to write each thing out; its dot leads it. -->
                      <span class="list">
                        {#each all.slice(0, all.length > 4 ? 3 : 4) as mk (mk.id)}
                          <span class="li">
                            <span class="lt"
                              ><span class="dot {shapeOf(mk.kind)}" style:--c={mk.colour}></span><span class="tt"
                                >{mk.title}</span
                              ></span
                            >
                            {#if mk.detail}<span class="lw">{mk.detail}</span>{/if}
                          </span>
                        {/each}
                        {#if all.length > 4}<span class="lmore">{all.length - 3} more</span>{/if}
                      </span>
                    {:else if all.length}
                      <span class="dots"
                        >{#each all.slice(0, 3) as mk (mk.id)}<span
                            class="dot {shapeOf(mk.kind)}"
                            style:--c={mk.colour}
                          ></span>{/each}</span
                      >
                    {/if}
                  </button>
                {/if}
              {/each}
            </div>
          {/each}
        </section>
      {/each}
    </div>
  </div>

  <footer>
    <p class="hint">{hint}{#if key}<span class="key">{@render key()}</span>{/if}</p>
    {#if nav}<div class="months">
      <button class="arrow yr-arrow" type="button" aria-label="The year before" onclick={() => move(-12)}>«</button>
      <button class="arrow" type="button" aria-label="The month before" onclick={() => move(-1)}>‹</button>
      <button class="jump" type="button" onclick={home}>Today</button>
      <button class="arrow" type="button" aria-label="The month after" onclick={() => move(1)}>›</button>
      <button class="arrow yr-arrow" type="button" aria-label="The year after" onclick={() => move(12)}>»</button>
    </div>{/if}
    {#if spans.length > 1}
      <div class="spans" role="group" aria-label="Months shown">
        {#each spans as n (n)}
          <button class="jump" type="button" class:on={months === n} aria-pressed={months === n} onclick={() => show(n)}
            >{n} {n === 1 ? 'month' : 'months'}</button
          >
        {/each}
      </div>
    {/if}
  </footer>
</div>

<style>
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  /* Clear: a press outside the sheet closes it. */
  .veil {
    position: fixed;
    inset: 0;
    z-index: 60;
  }
  /* Over the page, under its header: --sheet-inset moves it (cue-studio's sits under the Pipeline's brands). */
  .sheet {
    position: fixed;
    inset: var(--sheet-inset, 86px 32px 28px);
    z-index: 61;
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 20px 28px 24px;
    border-radius: var(--radius-xl);
    overflow: clip;
    outline: none;
    color: var(--ink);
  }
  header {
    display: flex;
    align-items: center;
    gap: 18px;
    flex-wrap: wrap;
  }
  h1 {
    margin: 0;
    font-family: var(--font-serif);
    font-size: 30px;
    font-weight: 400;
    letter-spacing: -0.01em;
  }
  .span {
    display: inline-flex;
    gap: 0.28em;
    min-width: 230px;
    font-size: 13.5px;
    font-weight: 500;
  }
  /* Each word and digit a window it rolls through; digits all one width, so the words beside them hold still. */
  .word {
    display: inline-flex;
    font-variant-numeric: tabular-nums;
  }
  .digit {
    display: inline-grid;
    overflow: hidden;
  }
  .digit > span {
    grid-area: 1 / 1;
  }
  .kinds {
    flex: 1 1 0;
    min-width: min(330px, 100%);
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 6px;
    margin-left: auto;
  }
  .kind,
  .jump {
    height: 28px;
    padding: 0 12px;
    border: 1px solid var(--hairline);
    border-radius: var(--radius-pill);
    background: none;
    font: inherit;
    font-size: 12.5px;
    color: var(--ink);
    cursor: pointer;
    transition:
      color 0.35s var(--ease),
      background 0.35s var(--ease),
      border-color 0.35s var(--ease);
  }
  /* Each kind's mark as it shows on the days, so the buttons are the key to them. */
  .kind .key {
    --c: var(--ink-3);
    width: 7px;
    height: 7px;
    margin-right: 6px;
    vertical-align: 1px;
  }
  .kinds.focused .kind,
  .spans .jump:not(.on) {
    color: var(--ink-5);
  }
  .kinds .kind.on,
  .spans .jump.on {
    border-color: var(--ink);
    background: rgba(var(--white-rgb), 0.75);
    color: var(--ink);
  }
  .close {
    margin-left: auto;
    width: 32px;
    height: 32px;
    border: none;
    border-radius: 50%;
    background: var(--surface-field);
    font-size: 20px;
    line-height: 1;
    color: var(--ink);
    cursor: pointer;
  }
  .kinds + .close {
    margin-left: 0;
  }
  .body {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    overflow: auto;
    position: relative;
  }
  /* The months three across, sharing the sheet's height; twelve run past it and scroll. */
  .year {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: repeat(var(--cols, 3), minmax(0, 1fr));
    /* Never shorter than a month's weeks, so a six-week month doesn't run into the one below. */
    grid-template-rows: repeat(var(--rows, 4), minmax(min-content, 1fr));
    gap: 18px 28px;
    user-select: none;
  }
  /* The months come in one after another as the sheet opens. */
  .month {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-height: 0;
    animation: rowin 0.5s var(--ease) both;
    animation-delay: calc(var(--t-pan) * 0.4 + var(--i) * 30ms);
  }
  .moved .month {
    animation: none;
  }
  @keyframes rowin {
    from {
      opacity: 0;
      transform: translateY(-6px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .month {
      animation: none;
    }
  }
  .month h2 {
    display: flex;
    align-items: baseline;
    gap: 6px;
    margin: 0 0 4px;
  }
  .mname {
    font-size: 13.5px;
    font-weight: 600;
    color: var(--ink);
  }
  .mname.to {
    font-weight: 400;
    color: var(--ink-5);
  }
  .yr {
    font-size: max(11.5px, var(--text-min));
    font-weight: 400;
    color: var(--ink-5);
  }
  .wk {
    /* Each week as tall as the next, whatever's written in its days. */
    flex: 1 1 0;
    min-height: 0;
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    grid-template-rows: minmax(30px, 1fr);
    gap: 0 3px;
  }
  .wk + .wk {
    margin-top: 3px;
  }
  .wk.wd {
    flex: none;
    grid-template-rows: auto;
    font-size: max(10.5px, var(--text-min));
    text-align: center;
    color: var(--ink-5);
  }
  /* The date at the top left, what's on it under it. */
  .day {
    grid-row: 1;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: flex-start;
    gap: 3px;
    min-width: 0;
    min-height: 0;
    padding: 4px 5px;
    border: none;
    border-radius: 6px;
    background: rgba(var(--ink-rgb), 0.04);
    font: inherit;
    text-align: left;
    color: inherit;
    cursor: pointer;
    transition:
      opacity 0.55s var(--ease),
      background 0.6s var(--ease);
  }
  .day:hover,
  .day:focus-visible {
    background: rgba(var(--blue-rgb), 0.2);
  }
  .day .n {
    font-size: max(11px, var(--text-min));
    line-height: 1;
    color: var(--ink);
  }
  .day.today {
    box-shadow: inset 0 0 0 1.5px var(--red);
  }
  .day.today .n {
    color: var(--red);
    font-weight: 700;
  }
  .day.past {
    opacity: 0.45;
  }
  /* What was on the days gone by only a hint, so the eye stays on what's ahead; pointed at, it comes up. */
  .day.past .dot {
    opacity: 0.25;
  }
  .day.past:hover .dot {
    opacity: 1;
  }
  /* A kind in focus: the days without it fade back. */
  .day.dim {
    opacity: 0.18;
  }
  .one .day {
    overflow: hidden;
  }
  .dots {
    align-self: center;
    display: flex;
    gap: 2px;
  }
  .list {
    display: flex;
    flex-direction: column;
    gap: 4px;
    width: 100%;
    min-width: 0;
    line-height: 1.25;
  }
  .li {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .lt,
  .lw {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .lt {
    font-size: max(11px, var(--text-min));
    font-weight: 600;
    color: var(--ink);
  }
  .lt .dot {
    margin-right: 5px;
    vertical-align: 1px;
  }
  .lw,
  .lmore {
    padding-left: 11px;
    font-size: max(10.5px, var(--text-min));
    color: var(--ink-5);
  }
  /* Each kind its own shape (#1243): a dot, a ring, a diamond, a square outline. */
  .dot {
    --c: var(--ink-3);
    display: inline-block;
    flex-shrink: 0;
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: var(--c);
  }
  .day .dot {
    width: 7px;
    height: 7px;
    transition: opacity 0.25s ease-in-out;
  }
  .dot.ring {
    background: none;
    box-shadow: inset 0 0 0 1.5px var(--c);
  }
  .dot.diamond {
    border-radius: 1px;
    transform: rotate(45deg) scale(0.85);
  }
  .dot.square {
    border-radius: 1.5px;
    background: none;
    box-shadow: inset 0 0 0 1.5px var(--c);
  }
  /* The hint on the left, the months' arrows and Today in the middle, how many months on the right. */
  footer {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: 8px;
  }
  .hint {
    grid-column: 1;
    grid-row: 1;
    margin: 0;
    font-size: 12.5px;
    color: var(--ink-5);
  }
  .hint .key {
    margin-left: 12px;
  }
  .months {
    grid-column: 2;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .arrow {
    width: 28px;
    height: 28px;
    padding: 0;
    border: none;
    border-radius: 50%;
    background: var(--surface-field);
    font: inherit;
    font-size: 17px;
    line-height: 1;
    color: var(--ink);
    cursor: pointer;
  }
  /* The year's arrows, quieter than the month's: outlined. */
  .yr-arrow {
    border: 1px solid var(--hairline);
    background: none;
    font-size: 14px;
    color: var(--ink-3);
  }
  .spans {
    grid-column: 3;
    grid-row: 1;
    justify-self: end;
    display: flex;
    gap: 6px;
  }
  /* Too narrow to write each thing out: their dots alone. */
  @media (max-width: 900px) {
    .list {
      flex-direction: row;
      flex-wrap: wrap;
      gap: 2px;
      width: auto;
      align-self: center;
    }
    .list .tt,
    .list .lw,
    .list .lmore {
      display: none;
    }
    .lt .dot {
      margin-right: 0;
    }
  }
  @media (max-width: 640px) {
    /* Three months a row leave a phone's days a few pixels wide: one a row there. */
    .year {
      grid-template-columns: minmax(0, 1fr);
    }
    .sheet {
      inset: var(--sheet-inset-phone, 62px 0 0);
      padding: 12px 12px 16px;
      border-radius: var(--radius-xl) var(--radius-xl) 0 0;
    }
    /* The title, the months named and the × on one line; the kinds on the next. The months named wrap within their
       own room rather than pushing the × to a line of its own. */
    header {
      position: relative;
      gap: 10px 12px;
      flex-wrap: wrap;
      padding-right: 44px;
    }
    h1 {
      font-size: 26px;
    }
    /* Beside the title in two lines where there's room for them, or a line of its own under a long title. */
    .span {
      flex: 1 1 12em;
      min-width: min(12em, 100%);
      flex-wrap: wrap;
      font-size: 13px;
    }
    /* Pinned top right, so a long title can't push it to a line of its own. */
    .close,
    .kinds + .close {
      position: absolute;
      top: 0;
      right: 0;
      margin: 0;
    }
    .kinds {
      order: 2;
      flex-basis: 100%;
      margin-left: 0;
      margin-right: -44px;
      justify-content: flex-start;
    }
    footer {
      grid-template-columns: 1fr;
      justify-items: center;
      gap: 6px;
    }
    .months,
    .hint,
    .spans {
      grid-column: 1;
      grid-row: auto;
      justify-self: center;
    }
  }
  /* Under about 350px, seven days of 44px leave little for the gaps: the days touch, a clear border drawing the gap. */
  @media (hover: none) and (pointer: coarse) and (max-width: 350px) {
    .sheet {
      padding-left: 4px;
      padding-right: 4px;
    }
    .wk {
      column-gap: 0;
    }
    .day {
      border: 1.5px solid transparent;
      background-clip: padding-box;
    }
  }
</style>
