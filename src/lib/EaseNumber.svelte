<script lang="ts">
  // A number that counts its way to a new value on the same slow ease as what moves beside it, so a change can be
  // followed rather than re-read (Ben, 19 Oct: Brand health, month to quarter). Whole unless `digits` says otherwise.
  import { Tween } from 'svelte/motion';
  import { cubicInOut } from 'svelte/easing';

  let { value, digits = 0 }: { value: number; digits?: number } = $props();

  const shown = Tween.of(() => value, { duration: 800, easing: cubicInOut });
</script>

{shown.current.toFixed(digits)}
