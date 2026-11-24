<script module lang="ts">
  export type Notice = { id: string | number; text: string };
</script>

<script lang="ts">
  // What someone needs to know right now (cue-studio's Notices, #138): problems, each with a × to put it away, and a
  // line while something is still being tried. Over the bottom of the screen, centred; nothing shows while all is
  // well. The waiting line comes in a moment late, so a try that gets through on its second go never shows it.
  let {
    notices = [],
    ondismiss,
    waiting = '',
    guard = false,
  }: {
    notices?: Notice[];
    /** Its × puts a notice away; without this, notices have no ×. */
    ondismiss?: (id: Notice['id']) => void;
    /** A line in amber, with no ×, for as long as it's set: what's still being tried. */
    waiting?: string;
    /** While `waiting` is set, closing the tab asks first (the browser words the question). */
    guard?: boolean;
  } = $props();

  // Listening only then, since a page that always listens can't be kept by the browser for the back button.
  $effect(() => {
    if (!guard || !waiting) return;
    const ask = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      // What older browsers go by.
      e.returnValue = true;
    };
    window.addEventListener('beforeunload', ask);
    return () => window.removeEventListener('beforeunload', ask);
  });
</script>

{#if waiting || notices.length}
  <div class="notices">
    {#each notices as n (n.id)}
      <div class="notice" role="alert">
        <span class="dot"></span>
        <span class="text">{n.text}</span>
        {#if ondismiss}
          <button class="x" type="button" aria-label="Dismiss" onclick={() => ondismiss(n.id)}>×</button>
        {/if}
      </div>
    {/each}
    {#if waiting}
      <div class="notice wait" role="status">
        <span class="dot"></span>
        <span class="text">{waiting}</span>
      </div>
    {/if}
  </div>
{/if}

<style>
  .notices {
    position: fixed;
    left: 50%;
    bottom: max(20px, env(safe-area-inset-bottom, 0px));
    transform: translateX(-50%);
    z-index: 60;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    width: max-content;
    max-width: min(620px, calc(100vw - 32px));
    pointer-events: none;
  }
  .notice {
    pointer-events: auto;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 9px 10px 9px 16px;
    border-radius: var(--radius-lg);
    background: rgba(var(--white-rgb), 0.94);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border: 1px solid var(--surface-border);
    box-shadow:
      0 1px 2px rgba(var(--shadow-rgb), 0.06),
      0 16px 40px -16px rgba(var(--shadow-rgb), 0.4);
    font-size: 13.5px;
    line-height: 1.45;
    color: var(--ink-2);
    animation: arrive var(--t-reveal) var(--ease) both;
  }
  .wait {
    padding-right: 16px;
    animation-delay: 1.5s;
  }
  @keyframes arrive {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }
  .dot {
    flex: none;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--red);
  }
  .wait .dot {
    background: var(--amber);
  }
  .text {
    padding: 3px 0;
  }
  .x {
    flex: none;
    width: 26px;
    height: 26px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: var(--surface-fill);
    font-size: 16px;
    line-height: 1;
    color: var(--ink-4);
    cursor: pointer;
  }
  .x:hover {
    color: var(--ink);
  }
  /* Where a finger does the tapping (#298), the × keeps its size and answers 44px of height around it. */
  @media (hover: none) and (pointer: coarse) {
    .x {
      position: relative;
      min-height: 0;
    }
    .x::after {
      content: '';
      position: absolute;
      inset: -9px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .notice {
      animation-name: appear;
    }
    @keyframes appear {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }
  }
</style>
