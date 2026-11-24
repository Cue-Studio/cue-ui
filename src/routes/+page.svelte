<script lang="ts">
	// The library's own page: each piece drawn once, to see it and to check a change by eye.
	import { CueButton, CueSheet, EaseNumber, Group, calendar, More, Notices, RollNumber, Row, RowLine, TimeWheel, type Notice, type SheetMark } from '../lib/index';

	let count = $state(15);
	let time = $state('09:00');

	// Group, Row, More, Notices and the Cue Sheet, with made-up rows.
	let picked = $state('second');
	let notices = $state<Notice[]>([]);
	let n = 0;
	let waiting = $state(false);
	let sheetOpen = $state(false);
	let lastDay = $state('');
	let said = $state('');
	const today = new Date();
	const on = (days: number) => calendar.iso(new Date(today.getFullYear(), today.getMonth(), today.getDate() + days));
	const marks: Record<string, SheetMark[]> = {
		[on(0)]: [{ id: 'a', title: 'First thing', kind: 'one', colour: 'var(--blue)', detail: '9 am' }],
		[on(2)]: [
			{ id: 'b', title: 'Second thing', kind: 'two', colour: 'var(--amber)' },
			{ id: 'c', title: 'Third thing', kind: 'one', colour: 'var(--blue)', detail: 'All day' }
		],
		[on(9)]: [{ id: 'd', title: 'Fourth thing', kind: 'three', colour: 'var(--red)' }],
		[on(40)]: [{ id: 'e', title: 'Later thing', kind: 'two', colour: 'var(--amber)' }]
	};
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
			<h2>Group and Row</h2>
			<div class="stack">
				<Group title="Collapsible" figure={3} badge={1} collapsible count={3}>
					<Row title="First row" href="#first" selected={picked === 'first'} onopen={() => (picked = 'first')} tag={{ label: 'Pressing', tone: 'red' }} due={{ rel: 'Due in 2 days', abs: 'Due Fri 27 Nov', soon: true }} cue={{ tone: 'you', label: 'Needs you', need: 'Needs your answer', ping: true }} />
					<Row title="Second row" href="#second" count=" · 4" selected={picked === 'second'} onopen={() => (picked = 'second')} tag={{ label: 'Planned', tone: 'amber' }} due={{ rel: 'Due in 9 days', abs: 'Due Fri 4 Dec' }} />
					<Row title="A row with an action and no link" meta="A line of detail" tint="var(--surface-fill)">
						{#snippet actions()}<button class="cta small" onclick={() => (said = 'Pressed')}>Do it</button>{/snippet}
					</Row>
				</Group>
				<Group title="Today" figure="25" sub="November" tone="now" count={1}>
					<Row title="One line, compact" compact tag={{ label: 'Ready', tone: 'green' }} due={{ rel: 'Today' }} cue={{ colour: 'var(--green)', label: 'Ready' }} />
				</Group>
				<Group title="Empty" figure={0} count={0} empty="Nothing here yet" />
			</div>
			<p class="lede">Plain: headings over rows in one panel, as a day-by-day timeline. A row's note follows its title.</p>
			<div class="stack glass panel">
				<Group title="Late" tone="late" plain>
					<Row title="A plain group's row" note="from someone" tint="transparent" />
				</Group>
				<Group title="Thursday" figure={26} plain>
					<Row title="Something on" note="7 pm" />
					<Row title="Something to do for it" note="by Thu" tint="transparent" href="#" />
				</Group>
			</div>
			{#if said}<p class="lede">{said}</p>{/if}
		</section>

		<section>
			<h2>More</h2>
			<div class="line">
				<More
					items={[
						{ label: 'Put it off', onselect: () => (said = 'Put off') },
						{ label: 'Delete', danger: true, confirm: { ask: 'Delete it for good?', yes: 'Delete' }, onselect: () => (said = 'Deleted') }
					]}
				/>
				<span>{said}</span>
			</div>
		</section>

		<section>
			<h2>Notices</h2>
			<div class="line">
				<button class="cta" onclick={() => (notices = [...notices, { id: ++n, text: `Something went wrong (${n}).` }])}>Add a problem</button>
				<button class="cta" onclick={() => (waiting = !waiting)}>{waiting ? 'Stop waiting' : 'Start waiting'}</button>
			</div>
			<Notices {notices} ondismiss={(id) => (notices = notices.filter((x) => x.id !== id))} waiting={waiting ? 'Still trying. Keep this tab open.' : ''} />
		</section>

		<section>
			<h2>Cue Sheet</h2>
			<div class="line">
				<button class="cta" onclick={() => (sheetOpen = true)}>Open the Cue Sheet</button>
				{#if lastDay}<span>Pressed {lastDay}</span>{/if}
			</div>
		</section>

		<section>
			<h2>Time wheel</h2>
			<div class="line"><TimeWheel bind:value={time} /> <span>{time}</span></div>
		</section>
	</main>
</div>

{#if sheetOpen}
	<CueSheet
		title="Cue Sheet"
		{today}
		{marks}
		kinds={[
			{ id: 'one', label: 'One' },
			{ id: 'two', label: 'Two', shape: 'ring' },
			{ id: 'three', label: 'Three', shape: 'diamond' }
		]}
		onday={(d) => ((lastDay = d), (sheetOpen = false))}
		onclose={() => (sheetOpen = false)}
	/>
{/if}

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
	.stack {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	.panel {
		padding: 8px 18px 14px;
		border-radius: 28px;
	}
	.small {
		padding: 6px 12px;
		font-size: 13px;
	}
	.big {
		font-family: var(--font-serif);
		font-size: 56px;
		line-height: 1;
		min-width: 64px;
	}
</style>
