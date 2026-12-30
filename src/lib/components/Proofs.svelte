<script lang="ts">
	import { reveal } from '#lib/actions/reveal.ts';
	import { monthlyFuture, naira, times } from '#lib/format.ts';
	import Scrub from './Scrub.svelte';

	const pct = (n: number) => `${n}%`;
	const yrs = (n: number) => `${n} ${n === 1 ? 'year' : 'years'}`;

	// 01 rule of 72
	let growth = $state(15);
	const doubling = $derived(Math.log(2) / Math.log(1 + growth / 100));
	const doublings = $derived(
		Array.from({ length: Math.floor(30 / doubling) }, (_, i) => (i + 1) * doubling)
	);

	// 02 losses and gains are not symmetric
	let swing = $state(50);
	const afterLoss = $derived(100 - swing);
	const afterGain = $derived(afterLoss * (1 + swing / 100));
	const needed = $derived((swing / (100 - swing)) * 100);

	// 03 start early
	let startAge = $state(25);
	let delay = $state(10);
	const early = $derived(monthlyFuture(50_000, 60 - startAge, 15));
	const late = $derived(monthlyFuture(50_000, Math.max(0, 60 - startAge - delay), 15));

	// 04 idle cash
	let inflation = $state(25);
	let idle = $state(5);
	const buys = $derived(1_000_000 / Math.pow(1 + inflation / 100, idle));

	// 05 the dollar seatbelt
	let from = $state(1500);
	let to = $state(2000);
	const fx = $derived((to / from - 1) * 100);

	// 06 alpha
	let market = $state(12);
	let alpha = $state(3);
	let horizon = $state(20);
	const beta = $derived(1_000_000 * Math.pow(1 + market / 100, horizon));
	const mine = $derived(1_000_000 * Math.pow(1 + (market + alpha) / 100, horizon));
</script>

<p use:reveal class="hint">
	<svg viewBox="0 0 44 20" fill="none" aria-hidden="true">
		<path d="M2 10h40M2 10l7-6M2 10l7 6M42 10l-7-6M42 10l-7 6" />
	</svg>
	<span><b>Drag the blue numbers</b> left and right. Everything recalculates as you go.</span>
</p>

<div class="grid gap-3 sm:grid-cols-2">
	<article use:reveal class="card">
		<span class="tape" style="top:-0.6rem; left:1.4rem; rotate:-4deg"></span>
		<h3 class="label">01 · the rule of 72</h3>
		<p class="say">
			At <Scrub bind:value={growth} min={2} max={30} format={pct} label="Yearly growth" /> a year, money
			doubles every <b class="tabular">{doubling.toFixed(1)} years</b>. The shortcut says
			<span class="tabular">72 ÷ {growth} = {(72 / growth).toFixed(1)}</span>.
		</p>
		<!-- thirty years, one dot per doubling -->
		<div class="ruler" aria-hidden="true">
			{#each doublings as year, i (i)}
				<span class="dot" style="left:{(year / 30) * 100}%"><i>{2 ** (i + 1)}×</i></span>
			{/each}
		</div>
		<p class="label flex justify-between"><span>today</span><span>30 years</span></p>
	</article>

	<article use:reveal={60} class="card">
		<span class="tape" style="top:-0.6rem; right:1.6rem; rotate:5deg"></span>
		<h3 class="label">02 · down 50, up 50 is not even</h3>
		<p class="say">
			Lose <Scrub bind:value={swing} min={5} max={90} step={5} format={pct} label="Size of the swing" />,
			then gain {swing}%. You are at <b class="tabular">{afterGain.toFixed(0)}%</b> of where you started.
			Getting back takes <b class="tabular">+{needed.toFixed(0)}%</b>.
		</p>
		<div class="bars" aria-hidden="true">
			<span style="height:100%"><i>100</i></span>
			<span class="down" style="height:{afterLoss}%"><i>{afterLoss}</i></span>
			<span class="pen" style="height:{Math.min(100, afterGain)}%"><i>{afterGain.toFixed(0)}</i></span>
		</div>
	</article>

	<article use:reveal class="card">
		<span class="tape" style="top:-0.6rem; left:1.4rem; rotate:-4deg"></span>
		<h3 class="label">03 · start early</h3>
		<p class="say">
			₦50k a month from age
			<Scrub bind:value={startAge} min={18} max={45} label="Starting age" /> to 60 makes
			<b class="tabular">{naira(early)}</b>. Wait
			<Scrub bind:value={delay} min={1} max={20} format={yrs} label="Years of waiting" travel={9} /> and
			it is <b class="tabular">{naira(late)}</b>. Waiting cost you
			<b class="tabular text-stamp">{times(early / Math.max(late, 1))}</b>.
		</p>
		<div class="pair" aria-hidden="true">
			<span class="pen" style="width:100%"></span>
			<span style="width:{Math.max(1.5, (late / early) * 100)}%"></span>
		</div>
	</article>

	<article use:reveal={60} class="card">
		<span class="tape" style="top:-0.6rem; right:1.6rem; rotate:5deg"></span>
		<h3 class="label">04 · money asleep in the bank</h3>
		<p class="say">
			₦1m under the mattress, with prices rising
			<Scrub bind:value={inflation} min={3} max={40} format={pct} label="Inflation" /> a year. In
			<Scrub bind:value={idle} min={1} max={15} format={yrs} label="Years idle" travel={10} /> it
			buys what <b class="tabular">{naira(buys)}</b> buys today.
		</p>
		<div class="pair" aria-hidden="true">
			<span style="width:100%"></span>
			<span class="down" style="width:{Math.max(1.5, buys / 10_000)}%"></span>
		</div>
	</article>

	<article use:reveal class="card">
		<span class="tape" style="top:-0.6rem; left:1.4rem; rotate:-4deg"></span>
		<h3 class="label">05 · the dollar seatbelt</h3>
		<p class="say">
			The naira goes from
			<Scrub bind:value={from} min={500} max={3000} step={50} format={(n) => `₦${n.toLocaleString('en-NG')}`} label="Naira per dollar, before" travel={4} />
			to
			<Scrub bind:value={to} min={500} max={4000} step={50} format={(n) => `₦${n.toLocaleString('en-NG')}`} label="Naira per dollar, after" travel={4} />
			a dollar. Your $1,000 is
			<b class="tabular" class:text-stamp={fx < 0}>{fx >= 0 ? 'up' : 'down'} {Math.abs(fx).toFixed(0)}%</b>
			in naira, and it did nothing.
		</p>
		<div class="pair" aria-hidden="true">
			<span style="width:{(from / Math.max(from, to)) * 100}%"></span>
			<span class="pen" style="width:{(to / Math.max(from, to)) * 100}%"></span>
		</div>
	</article>

	<article use:reveal={60} class="card">
		<span class="tape" style="top:-0.6rem; right:1.6rem; rotate:5deg"></span>
		<h3 class="label">06 · what alpha is worth</h3>
		<p class="say">
			The market does <Scrub bind:value={market} min={4} max={20} format={pct} label="Market return" />. You
			manage <Scrub bind:value={alpha} min={0} max={8} format={(n) => `${n}% more`} label="Alpha" travel={12} />.
			On ₦1m over
			<Scrub bind:value={horizon} min={5} max={30} format={yrs} label="Years" travel={9} /> that small gap
			is <b class="tabular">{naira(mine - beta)}</b>.
		</p>
		<div class="pair" aria-hidden="true">
			<span style="width:{(beta / mine) * 100}%"></span>
			<span class="pen" style="width:100%"></span>
		</div>
	</article>
</div>

<style>
	/* the one instruction on this section: impossible to miss */
	.hint {
		display: flex;
		align-items: center;
		gap: 0.8rem;
		margin-bottom: 1.4rem;
		padding: 0.75rem 1rem;
		border-radius: 12px;
		background: color-mix(in srgb, var(--color-pen) 9%, transparent);
		box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--color-pen) 35%, transparent);
		font-family: var(--font-hand);
		font-size: 1.3rem;
		line-height: 1.25;
		color: var(--color-ink);
	}
	.hint b {
		font-weight: 400;
		color: var(--color-pen);
	}
	.hint svg {
		flex: none;
		width: 2.6rem;
		stroke: var(--color-pen);
		stroke-width: 2.4;
		stroke-linecap: round;
		stroke-linejoin: round;
		filter: url(#crayon);
		animation: nudge 1.8s var(--ease-in-out) infinite;
	}
	@keyframes nudge {
		0%,
		100% {
			transform: translateX(-3px);
		}
		50% {
			transform: translateX(3px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.hint svg {
			animation: none;
		}
	}

	.card {
		display: flex;
		flex-direction: column;
		gap: 0.9rem;
		padding: 1rem 1.1rem 1.1rem;
		border-radius: 12px;
		background: var(--color-card);
		box-shadow:
			0 0 0 1px var(--color-line),
			0 1px 2px rgb(var(--shadow-rgb) / 0.03);
	}
	.card {
		position: relative;
		transition:
			translate 200ms var(--ease-out),
			rotate 200ms var(--ease-out);
	}
	.card h3::before {
		content: '';
		display: inline-block;
		width: 0.5rem;
		height: 0.5rem;
		margin-right: 0.45rem;
		border-radius: 2px;
		background: var(--tone);
		rotate: 45deg;
		filter: url(#crayon);
	}
	.card { --tone: var(--crayon-blue); }
	.card:nth-child(2) { --tone: var(--crayon-green); --tilt: 0.45deg; }
	.card:nth-child(3) { --tone: var(--crayon-yellow); --tilt: 0.3deg; }
	.card:nth-child(4) { --tone: var(--crayon-orange); --tilt: -0.4deg; }
	.card:nth-child(5) { --tone: var(--crayon-red); --tilt: -0.25deg; }
	.card:nth-child(6) { --tone: var(--crayon-pink); --tilt: 0.5deg; }
	@media (hover: hover) and (pointer: fine) {
		.card:hover {
			translate: 0 -3px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.card {
			transition: none;
		}
	}
	.say {
		flex: 1;
		color: var(--color-ink);
		line-height: 1.75;
		/* room for the longest result so dragging never reflows the card much */
		min-height: 5.2rem;
	}
	.say b {
		font-weight: 500;
	}

	/* horizontal comparison: two thin bars */
	.pair {
		display: grid;
		gap: 4px;
	}
	.pair span,
	.bars span {
		display: block;
		background: rgb(var(--ink-rgb) / 0.14);
		border-radius: 2px;
	}
	/* the comparisons are coloured in by hand */
	.pair,
	.bars {
		filter: url(#crayon);
	}
	.pair span {
		height: 9px;
	}
	.pen {
		background: var(--tone) !important;
	}
	.down {
		background: var(--crayon-red) !important;
	}

	/* vertical bars for the loss-then-gain story */
	.bars {
		display: flex;
		align-items: flex-end;
		gap: 6px;
		height: 3.4rem;
	}
	.bars span {
		position: relative;
		width: 2.2rem;
	}
	.bars i,
	.dot i {
		position: absolute;
		font-family: var(--font-mono);
		font-size: 10px;
		font-style: normal;
		color: var(--color-body);
	}
	.bars i {
		left: calc(100% + 4px);
		bottom: -3px;
		display: none;
	}
	.bars span:last-child i {
		display: block;
	}

	/* a 30-year ruler with a dot at each doubling */
	.ruler {
		position: relative;
		height: 2rem;
		border-bottom: 1px solid rgb(var(--ink-rgb) / 0.3);
		background: repeating-linear-gradient(
				90deg,
				rgb(var(--ink-rgb) / 0.25) 0 1px,
				transparent 1px calc(100% / 30)
			)
			bottom / 100% 5px no-repeat;
	}
	.dot {
		position: absolute;
		bottom: -4px;
		width: 7px;
		height: 7px;
		margin-left: -3.5px;
		border-radius: 999px;
		background: var(--tone);
	}
	.dot i {
		bottom: 11px;
		left: 50%;
		translate: -50% 0;
		color: var(--color-pen);
	}
</style>
