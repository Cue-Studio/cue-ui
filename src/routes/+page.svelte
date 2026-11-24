<script lang="ts">
	// The library's own page: each piece drawn once, to see it and to check a change by eye.
	import { CueButton, EaseNumber, RollNumber, RowLine, TimeWheel } from '../lib/index';

	let count = $state(15);
	let time = $state('09:00');
</script>

<svelte:head><title>cue-ui</title></svelte:head>

<div class="bgp page">
	<main class="glass win">
		<h1>cue-ui</h1>
		<p class="lede">Cue Studio's tokens, base styles and shared components.</p>

		<section>
			<h2>Buttons</h2>
			<div class="line">
				<button class="cta">Black pill</button>
				<CueButton onclick={() => count--}>Send</CueButton>
				<CueButton held>Held</CueButton>
				<button class="cta" disabled>Disabled</button>
				<span class="pill chip">Pill</span>
			</div>
		</section>

		<section>
			<h2>Numbers</h2>
			<div class="line nums">
				<span class="big"><RollNumber value={count} /></span>
				<span class="big"><EaseNumber value={count} /></span>
				<button class="cta" onclick={() => count++}>+1</button>
			</div>
		</section>

		<section>
			<h2>Rows</h2>
			<ul class="ui-card">
				<li class="ui-row"><RowLine colour="var(--red)" name="First row" tags={['Tag']} meta="A line of detail" /></li>
				<li class="ui-row"><RowLine colour="var(--amber)" name="Second row" tags={['Two', 'tags']} meta="Another line of detail" /></li>
				<li class="ui-row"><RowLine colour="var(--ink-9)" mark="swatch" name="A faded row with a swatch" meta="Stepped back" faded /></li>
			</ul>
		</section>

		<section>
			<h2>Time wheel</h2>
			<div class="line"><TimeWheel bind:value={time} /> <span>{time}</span></div>
		</section>
	</main>
</div>

<style>
	.page {
		min-height: 100vh;
		padding: 48px 16px;
		box-sizing: border-box;
	}
	.win {
		max-width: 760px;
		margin: 0 auto;
		padding: 32px;
		border-radius: var(--radius-xl);
	}
	h1 {
		font-family: var(--font-serif);
		font-weight: 400;
		font-size: 44px;
		margin: 0;
	}
	h2 {
		font-size: 12px;
		font-weight: 500;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--ink-7);
		margin: 28px 0 12px;
	}
	.lede {
		color: var(--ink-4);
		margin: 4px 0 0;
	}
	.line {
		display: flex;
		align-items: center;
		gap: 12px;
		flex-wrap: wrap;
	}
	.chip {
		padding: 10px 16px;
		border-radius: var(--radius-pill);
		font-size: 14px;
	}
	.big {
		font-family: var(--font-serif);
		font-size: 56px;
		line-height: 1;
		min-width: 64px;
	}
</style>
