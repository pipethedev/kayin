<script lang="ts">
	import { coinBurst } from '#lib/coins.ts';
	import { monthlyFuture, naira, times } from '#lib/format.ts';

	/**
	 * Gut check: guess a compounding answer before seeing it.
	 * The point is how far off everyone's intuition is, hers included.
	 */
	interface Question {
		ask: string;
		answer: number;
		min: number;
		max: number;
		show: (n: number) => string;
	}

	const years = (n: number) => `${n.toFixed(1)} years`;

	const questions: Question[] = [
		{
			ask: '₦1,000,000 at 20% a year. Leave it for 10 years. What comes back?',
			answer: 1_000_000 * Math.pow(1.2, 10),
			min: 1_000_000,
			max: 15_000_000,
			show: naira
		},
		{
			ask: '₦50,000 every month for 20 years, growing at 15% a year.',
			answer: monthlyFuture(50_000, 20, 15),
			min: 12_000_000,
			max: 150_000_000,
			show: naira
		},
		{
			ask: 'Prices rise 25% a year. How long until ₦1m buys half of what it does today?',
			answer: Math.log(2) / Math.log(1.25),
			min: 1,
			max: 10,
			show: years
		}
	];

	let round = $state(0);
	let position = $state(0.3); // 0..1 along the track
	let locked = $state(false);
	let misses = $state<number[]>([]);
	let dragging = $state(false);
	let track: HTMLElement;

	const question = $derived(questions[round]);
	const done = $derived(round >= questions.length);
	const value = (q: Question, p: number) => q.min + (q.max - q.min) * p;
	const guess = $derived(question ? value(question, position) : 0);
	const truth = $derived(question ? (question.answer - question.min) / (question.max - question.min) : 0);
	// how many times too high or too low the guess was
	const miss = $derived(question ? Math.max(guess, question.answer) / Math.min(guess, question.answer) : 1);
	const average = $derived(misses.reduce((a, b) => a + b, 0) / Math.max(1, misses.length));

	function place(event: PointerEvent) {
		const box = track.getBoundingClientRect();
		position = Math.max(0, Math.min(1, (event.clientX - box.left) / box.width));
	}

	function down(event: PointerEvent) {
		if (locked) return;
		dragging = true;
		track.setPointerCapture(event.pointerId);
		place(event);
	}

	function key(event: KeyboardEvent) {
		if (locked) return;
		const step = event.shiftKey ? 0.1 : 0.02;
		if (event.key === 'ArrowRight') position = Math.min(1, position + step);
		else if (event.key === 'ArrowLeft') position = Math.max(0, position - step);
		else return;
		event.preventDefault();
	}

	function lock() {
		locked = true;
		misses = [...misses, miss];
	}

	let box: HTMLElement;

	function next() {
		// the gold is real
		if (round === questions.length - 1) coinBurst(box, 18);
		round += 1;
		locked = false;
		position = 0.3;
	}

	function again() {
		round = 0;
		misses = [];
		locked = false;
		position = 0.3;
	}

	function verdict(m: number) {
		if (m < 1.15) return 'Basically a calculator. Suspicious.';
		if (m < 1.6) return 'Close. Closer than most.';
		if (m < 3) return 'Off, in the normal human way.';
		return 'Miles off. So is everyone, and that is the lesson.';
	}
</script>

<div class="game" bind:this={box}>
	<span class="tape" style="top:-0.6rem; left:50%; margin-left:-2.2rem; rotate:-2deg"></span>
	{#if !done}
		<p class="label flex justify-between">
			<span>gut check · no calculator</span>
			<span class="tabular">{round + 1} / {questions.length}</span>
		</p>
		<p class="mt-3 max-w-[30rem] font-display text-[1.3rem] leading-[1.3] font-semibold tracking-[-0.015em] text-ink">
			{question.ask}
		</p>

		<div
			bind:this={track}
			class="track"
			class:locked
			role="slider"
			tabindex="0"
			aria-label="Your guess"
			aria-valuemin={question.min}
			aria-valuemax={question.max}
			aria-valuenow={Math.round(guess)}
			aria-valuetext={question.show(guess)}
			aria-disabled={locked}
			onpointerdown={down}
			onpointermove={(e) => dragging && place(e)}
			onpointerup={() => (dragging = false)}
			onpointercancel={() => (dragging = false)}
			onkeydown={key}
		>
			<span class="rail"></span>
			{#if locked}
				<!-- the distance between what you felt and what is true -->
				<span
					class="gap"
					style="left:{Math.min(position, truth) * 100}%; width:{Math.abs(position - truth) * 100}%"
				></span>
				<span class="truth" style="left:{truth * 100}%"><i>{question.show(question.answer)}</i></span>
			{/if}
			<span class="thumb" class:dragging style="left:{position * 100}%">
				<i class:below={locked}>{question.show(guess)}</i>
			</span>
		</div>
		<p class="label flex justify-between">
			<span>{question.show(question.min)}</span><span>{question.show(question.max)}</span>
		</p>

		<div class="mt-5 flex min-h-11 flex-wrap items-center gap-x-4 gap-y-2">
			{#if !locked}
				<button type="button" class="go press" onclick={lock}>Lock it in</button>
				<span class="text-[0.93rem]">Drag the marker to your best guess.</span>
			{:else}
				<button type="button" class="go press" onclick={next}>
					{round === questions.length - 1 ? 'See how you did' : 'Next one'}
				</button>
				<p class="result text-ink">
					Off by <b class="tabular">{times(miss)}</b>. <span class="text-body">{verdict(miss)}</span>
				</p>
			{/if}
		</div>
	{:else}
		<p class="label">gut check · the damage</p>
		<p class="mt-3 max-w-[30rem] font-display text-[1.3rem] leading-[1.3] font-semibold tracking-[-0.015em] text-ink">
			On average your gut was off by <span class="tabular text-pen">{times(average)}</span>.
		</p>
		<p class="mt-2 max-w-[30rem]">
			Nobody feels exponents. I do not either, which is why I do the sums before I decide anything
			about money. The real treasure was the compounding all along.
		</p>
		<button type="button" class="go press mt-5" onclick={again}>Go again</button>
	{/if}
</div>

<style>
	.game {
		position: relative;
		padding: 1.1rem 1.2rem 1.3rem;
		border-radius: 12px;
		background: var(--color-card);
		box-shadow:
			0 0 0 1px var(--color-line),
			0 1px 2px rgb(var(--shadow-rgb) / 0.03);
	}

	.track {
		position: relative;
		height: 4.6rem;
		margin: 1.6rem 0.6rem 0.2rem;
		cursor: ew-resize;
		touch-action: pan-y;
		outline: none;
	}
	.track.locked {
		cursor: default;
	}
	.rail {
		position: absolute;
		left: 0;
		right: 0;
		top: 50%;
		height: 1px;
		background: rgb(var(--ink-rgb) / 0.3);
	}
	.gap {
		position: absolute;
		top: calc(50% - 4px);
		height: 8px;
		border-radius: 4px;
		background: var(--crayon-red);
		opacity: 0.8;
		filter: url(#crayon);
		transform-origin: left;
		animation: grow 300ms var(--ease-out) both;
	}
	.thumb,
	.truth {
		position: absolute;
		top: 50%;
		width: 0;
	}
	.thumb::before {
		content: '';
		position: absolute;
		left: -9px;
		top: -9px;
		width: 18px;
		height: 18px;
		border-radius: 999px;
		background: var(--color-card);
		border: 1.5px solid var(--color-ink);
		box-shadow: 0 2px 4px rgb(var(--shadow-rgb) / 0.18);
		transition: scale 160ms var(--ease-out);
	}
	.thumb.dragging::before {
		scale: 1.15;
	}
	.track:focus-visible .thumb::before {
		outline: 2px solid var(--color-pen);
		outline-offset: 2px;
	}
	.truth::before {
		content: '';
		position: absolute;
		left: -1px;
		top: -14px;
		width: 2px;
		height: 28px;
		background: var(--color-pen);
		animation: drop 260ms var(--ease-out) both;
	}
	.thumb i,
	.truth i {
		position: absolute;
		left: 0;
		translate: -50% 0;
		font-family: var(--font-mono);
		font-size: 11px;
		font-style: normal;
		white-space: nowrap;
		font-variant-numeric: tabular-nums;
	}
	.thumb i {
		bottom: 14px;
		color: var(--color-ink);
	}
	/* once the answer shows, the guess moves under the line so the two never collide */
	.thumb i.below {
		bottom: auto;
		top: 16px;
		color: var(--color-body);
	}
	.truth i {
		bottom: 18px;
		color: var(--color-pen);
		font-weight: 600;
		animation: appear 300ms ease 120ms both;
	}

	.go {
		height: 2.4rem;
		padding: 0 0.95rem;
		border-radius: 8px;
		background: var(--color-ink);
		color: var(--color-page);
		font-size: 0.9rem;
		font-weight: 500;
	}
	.result {
		animation: appear 300ms ease both;
	}
	.result b {
		font-weight: 500;
	}

	@keyframes grow {
		from {
			transform: scaleX(0);
		}
	}
	@keyframes drop {
		from {
			opacity: 0;
			transform: translateY(-8px);
		}
	}
	@keyframes appear {
		from {
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.gap,
		.truth::before {
			animation-name: appear;
		}
	}
</style>
