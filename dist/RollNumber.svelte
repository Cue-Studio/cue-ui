<script lang="ts">
  // A count whose digits roll when it changes, as the Cue Sheet's years do (Ben, 13 Oct): going up, the new digit
  // comes up from below and the old goes up and away; going down, the other way. Only the digits that change roll,
  // the units last, each a touch after the one before, from `delay`. Digits are kept by their place from the right, up
  // to four places, an empty place rolling as any digit does: 15 to 6 rolls the 1 away and the 5 to a 6, and the
  // count closes up as the 1 goes rather than jumping when it's gone.
  import { untrack } from 'svelte';
  import { cubicInOut } from 'svelte/easing';

  let { value, delay = 0 }: { value: number; delay?: number } = $props();

  // What's shown and which way it last went, set before the page changes so the rolls going out know the way too.
  let shown = $state(untrack(() => value));
  let dir = $state(1);
  // What was shown before, so a digit rolling in knows whether its place was empty.
  let was = untrack(() => value);
  $effect.pre(() => {
    const v = value;
    untrack(() => {
      if (v === shown) return;
      dir = v > shown ? 1 : -1;
      was = shown;
      shown = v;
    });
  });
  /** Whether `n` has no digit in this place. */
  const blank = (n: number, place: number) => String(n).length <= place;
  const PLACES = 4;
  let digits = $derived(
    String(shown)
      .padStart(PLACES, ' ')
      .split('')
      .map((d, i) => ({ d: d.trim(), place: PLACES - 1 - i })),
  );

  // A place that comes or goes opens or closes as its digit rolls, so the count closes up rather than jumping; a
  // digit rolling into another keeps the place as wide.
  function roll(node: Element, { into = false, place = 0 }: { into?: boolean; place?: number }) {
    const d = dir * (into ? 1 : -1);
    const w = node.getBoundingClientRect().width;
    const opens = into ? blank(was, place) : blank(shown, place);
    return {
      delay: delay + (PLACES - 1 - place) * 70,
      duration: 700,
      easing: cubicInOut,
      css: (t: number) => `translate: 0 ${(1 - t) * 100 * d}%${opens ? `; width: ${t * w}px` : ''}`,
    };
  }
</script>

<span class="roll" aria-label={String(shown)}
  >{#each digits as { d, place } (place)}<span class="digit" aria-hidden="true"
      >{#key d}<span in:roll={{ into: true, place }} out:roll={{ place }}>{d}</span>{/key}</span
    >{/each}</span
>

<style>
  /* Each digit a window its numbers roll through; digits all one width, so a count doesn't shift as one rolls. */
  .roll {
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
</style>
