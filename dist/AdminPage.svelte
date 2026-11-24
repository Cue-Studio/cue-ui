<script lang="ts">
  // An admin's page (#780): the background, the × back to where they came from, and a header of who sees it, its
  // title and a line on what it's for, over a column of what it holds. People and Brands are drawn in it; Reports and
  // What's new still copy it. Its `h2`s, a group's heading or a form's, are drawn here too.
  import type { Snippet } from 'svelte';

  let {
    title,
    lede,
    backHref,
    eyebrow = 'Cue Studio · only admins see this page',
    children,
  }: { title: string; lede: string; backHref: string; eyebrow?: string; children: Snippet } = $props();
</script>

<div class="page bgp">
  <a class="close pill" href={backHref} aria-label="Close" title="Back">×</a>
  <main>
    <header>
      <p class="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p class="lede">{lede}</p>
    </header>
    {@render children()}
  </main>
</div>

<style>
  .page {
    min-height: 100vh;
    box-sizing: border-box;
    /* Room at the foot for the admin's switch and links, which sit over the page. */
    padding: 56px 24px 112px;
    font-family: var(--font-sans);
    color: var(--ink);
    background-attachment: fixed;
  }
  main {
    max-width: 760px;
    margin: 0 auto;
    display: grid;
    gap: 28px;
  }
  .close {
    position: fixed;
    top: 20px;
    right: 24px;
    z-index: 10;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
    line-height: 1;
  }
  header {
    display: grid;
    gap: 8px;
  }
  .eyebrow {
    margin: 0;
    font-size: max(11px, var(--text-min));
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--ink-7);
  }
  h1,
  main :global(h2) {
    margin: 0;
    font-family: var(--font-serif);
    font-weight: 400;
  }
  h1 {
    font-size: 46px;
    line-height: 1.05;
  }
  main :global(h2) {
    font-size: 26px;
    line-height: 1.1;
    color: var(--ink-3);
  }
  .lede {
    margin: 0;
    max-width: 62ch;
    font-size: 15px;
    line-height: 1.55;
    color: var(--ink-4);
  }
  @media (max-width: 600px) {
    .page {
      padding: 56px 16px 112px;
    }
    h1 {
      font-size: 38px;
    }
  }
</style>
