<script lang="ts">
  // A small time picker as a phone's: hours and minutes on two wheels that snap, the choice in the middle band
  // (#409's emails, once a day). The browser's own was large and put the choice at the top.
  import { onMount } from 'svelte';

  let { value = $bindable('16:00') }: { value?: string } = $props();

  const ROW = 26;
  const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
  const MINUTES = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, '0'));

  let hourEl = $state<HTMLElement>();
  let minuteEl = $state<HTMLElement>();
  let hour = $derived(value.slice(0, 2));
  let minute = $derived(value.slice(3, 5));

  onMount(() => {
    hourEl!.scrollTop = Math.max(0, HOURS.indexOf(hour)) * ROW;
    // A time not on the five minutes lands on the nearest below.
    minuteEl!.scrollTop = Math.floor(Number(minute) / 5) * ROW;
  });

  // Where a wheel comes to rest is the choice.
  let settle: ReturnType<typeof setTimeout>;
  function rest() {
    clearTimeout(settle);
    settle = setTimeout(() => {
      const h = HOURS[Math.round(hourEl!.scrollTop / ROW)] ?? hour;
      const m = MINUTES[Math.round(minuteEl!.scrollTop / ROW)] ?? minute;
      value = `${h}:${m}`;
    }, 120);
  }
  function pick(el: HTMLElement | undefined, i: number) {
    el?.scrollTo({ top: i * ROW, behavior: 'smooth' });
  }
</script>

<div class="wheels" style:--row="{ROW}px" role="group" aria-label="Time">
  <span class="band" aria-hidden="true"></span>
  <div class="wheel" bind:this={hourEl} onscroll={rest} aria-label="Hour">
    {#each HOURS as h, i (h)}
      <button type="button" class:on={h === hour} onclick={() => pick(hourEl, i)}>{h}</button>
    {/each}
  </div>
  <span class="colon" aria-hidden="true">:</span>
  <div class="wheel" bind:this={minuteEl} onscroll={rest} aria-label="Minutes">
    {#each MINUTES as m, i (m)}
      <button type="button" class:on={m === minute} onclick={() => pick(minuteEl, i)}>{m}</button>
    {/each}
  </div>
</div>

<style>
  .wheels {
    position: relative;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding: 0 6px;
  }
  /* The middle row, where the choice sits. */
  .band {
    position: absolute;
    left: 0;
    right: 0;
    top: calc(50% - var(--row) / 2);
    height: var(--row);
    border-radius: 8px;
    background: var(--surface-fill);
    pointer-events: none;
  }
  .wheel {
    position: relative;
    height: calc(var(--row) * 3);
    overflow-y: auto;
    scroll-snap-type: y mandatory;
    scrollbar-width: none;
    /* So the first and last can come to the middle. */
    padding: var(--row) 0;
    box-sizing: border-box;
    /* The rows above and below fade away, as on a phone. */
    -webkit-mask-image: linear-gradient(transparent, #000 35%, #000 65%, transparent);
    mask-image: linear-gradient(transparent, #000 35%, #000 65%, transparent);
  }
  .wheel::-webkit-scrollbar {
    display: none;
  }
  .wheel button {
    display: block;
    width: 34px;
    height: var(--row);
    padding: 0;
    border: 0;
    background: none;
    scroll-snap-align: center;
    font-size: 13px;
    font-variant-numeric: tabular-nums;
    color: var(--ink-5);
  }
  .wheel button.on {
    color: var(--ink);
    font-weight: 500;
  }
  .colon {
    position: relative;
    font-size: 13px;
    color: var(--ink);
  }
</style>
