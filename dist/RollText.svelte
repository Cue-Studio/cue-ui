<script lang="ts">
  // Words whose letters roll, as RollNumber's digits do (Ben, 13 Oct): each letter in a window of its own, going up and
  // away (`out`) or coming up from below into place (`in`). Not in order along the line (Ben, 13 Oct): a few letters
  // lead, each at a moment of its own, and the letters either side follow a touch behind, then the next ones out, and
  // so on until each ripple meets the next. The same every time. Each eases very slowly into place at the end.
  // Each letter is put exactly where the text as it's normally set has it, measured from that text, so nothing shifts
  // as it starts: letters in boxes of their own would lose the spacing between pairs of them, and the words would
  // spread by a fraction as the roll began.
  import { onMount } from 'svelte';

  let { text, way, delay = 0 }: { text: string; way: 'in' | 'out'; delay?: number } = $props();

  let box = $state<HTMLElement>();
  let set = $state<HTMLElement>();
  type Letter = { ch: string; left: number; top: number; width: number; height: number; start: number };
  let letters = $state<Letter[]>([]);
  // Rolled in, it's its text again: nothing moves, since each letter landed where the text has it.
  let landed = $state(false);

  /** A fixed number from 0 to 1 for `n`, so the same text rolls the same way every time. */
  const rand = (n: number) => {
    const x = Math.sin(n * 12.9898 + 4.1414) * 43758.5453;
    return x - Math.floor(x);
  };
  // One leader in every seven letters, somewhere among them, starting within the first 180ms; each letter either side
  // 28ms behind the one before it.
  const SPAN = 7;
  const STEP = 28;
  function starts(count: number): number[] {
    const leaders: [number, number][] = [];
    for (let i = 0; i < count; i += SPAN) {
      const at = Math.min(count - 1, i + Math.floor(rand(i) * SPAN));
      leaders.push([at, Math.round(rand(at + 99) * 180)]);
    }
    return Array.from(
      { length: count },
      (_, n) => delay + Math.min(...leaders.map(([at, t]) => t + Math.abs(n - at) * STEP)),
    );
  }

  onMount(() => {
    const node = set?.firstChild;
    if (!box || !node) return;
    const from = box.getBoundingClientRect();
    const range = document.createRange();
    const at = starts(text.length);
    const out: Letter[] = [];
    for (let i = 0; i < text.length; i++) {
      if (!text[i].trim()) continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const r = range.getBoundingClientRect();
      out.push({
        ch: text[i],
        left: r.left - from.left,
        top: r.top - from.top,
        width: r.width,
        height: r.height,
        start: at[i],
      });
    }
    letters = out;
    if (way !== 'in') return;
    const timer = window.setTimeout(() => (landed = true), Math.max(0, ...out.map((l) => l.start)) + 1150);
    return () => clearTimeout(timer);
  });
</script>

{#if landed}<span class="rolltext">{text}</span>{:else}<span class="rolltext" bind:this={box} aria-label={text}
    ><span class="set" class:hidden={way === 'in' || letters.length} bind:this={set} aria-hidden="true">{text}</span
    >{#each letters as l, i (i)}<span
        class="win"
        aria-hidden="true"
        style:left="{l.left}px"
        style:top="{l.top}px"
        style:width="{l.width}px"
        style:height="{l.height}px"
        ><span class="ch {way}" style:line-height="{l.height}px" style:animation-delay="{l.start}ms">{l.ch}</span></span
      >{/each}</span
  >{/if}

<style>
  .rolltext {
    position: relative;
    display: block;
  }
  /* The text as it's normally set: it holds the line's shape, and shows until its letters are placed. */
  .set.hidden {
    visibility: hidden;
  }
  /* Each letter a window it rolls through, cut above and below only, so no letter's edge is clipped. */
  .win {
    position: absolute;
    clip-path: inset(0 -6px);
    white-space: pre;
  }
  .ch {
    display: block;
    animation-duration: 1100ms;
    animation-timing-function: cubic-bezier(0.3, 0, 0, 1);
    animation-fill-mode: both;
  }
  .ch.out {
    animation-name: away;
  }
  .ch.in {
    animation-name: up;
  }
  @keyframes away {
    to {
      translate: 0 -105%;
    }
  }
  @keyframes up {
    from {
      translate: 0 105%;
    }
  }
</style>
