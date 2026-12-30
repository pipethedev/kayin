<script lang="ts">
	import { draggable } from '#lib/actions/draggable.ts';
	import { reveal } from '#lib/actions/reveal.ts';
	import type { DeskNote, LinkItem, Profile } from '#lib/content/types.ts';
	import { monthlyFuture, naira } from '#lib/format.ts';
	import Crayon from './Crayon.svelte';
	import Doodle from './Doodle.svelte';
	import Scrub from './Scrub.svelte';
	import Sticky from './Sticky.svelte';

	let { profile, links, notes }: { profile: Profile; links: LinkItem[]; notes: DeskNote[] } =
		$props();

	// "*word*" gets a crayon highlight, "_word_" a crayon underline
	const headline = $derived(
		profile.tagline
			.split(/(\*[^*]+\*|_[^_]+_)/)
			.filter(Boolean)
			.map((part) =>
				part.startsWith('*')
					? { mark: 'highlight' as const, text: part.slice(1, -1) }
					: part.startsWith('_')
						? { mark: 'underline' as const, text: part.slice(1, -1) }
						: { mark: null, text: part }
			)
	);

	// ---- fig. 1: the compounding curve
	let monthly = $state(50_000);
	let years = $state(20);
	let rate = $state(15);

	const W = 560;
	const H = 320;
	const LEFT = 14;
	const RIGHT = 20;
	const TOP = 34;
	const BASE = H - 30;
	const SPAN = 40; // years across the whole figure

	const total = $derived(monthlyFuture(monthly, years, rate));
	const invested = $derived(monthly * 12 * years);
	const gained = $derived(total - invested);

	// the figure always leaves headroom above the end of the curve
	const ceiling = $derived(total * 1.18);
	const x = (year: number) => LEFT + (year / SPAN) * (W - LEFT - RIGHT);
	const y = (amount: number) => BASE - (amount / ceiling) * (BASE - TOP);

	const curve = $derived.by(() => {
		let d = '';
		for (let step = 0; step <= years * 4; step++) {
			const t = step / 4;
			d += `${step ? 'L' : 'M'}${x(t).toFixed(1)} ${y(monthlyFuture(monthly, t, rate)).toFixed(1)} `;
		}
		return d;
	});

	const endX = $derived(x(years));
	const endY = $derived(y(total));
	const investedY = $derived(y(invested));
	// past the middle of the figure the notes move to the left of the line
	const side = $derived(years > 24 ? -1 : 1);
	const anchor = $derived(side === 1 ? 'start' : 'end');

	// dragging the X along the figure changes how long you stay invested
	let figure: SVGSVGElement;
	let pulling = $state(false);

	function pull(event: PointerEvent) {
		const box = figure.getBoundingClientRect();
		const local = ((event.clientX - box.left) / box.width) * W;
		const year = ((local - LEFT) / (W - LEFT - RIGHT)) * SPAN;
		years = Math.max(1, Math.min(SPAN, Math.round(year)));
	}

	function down(event: PointerEvent) {
		pulling = true;
		(event.currentTarget as Element).setPointerCapture(event.pointerId);
		pull(event);
	}

	function key(event: KeyboardEvent) {
		if (event.key === 'ArrowRight') years = Math.min(SPAN, years + 1);
		else if (event.key === 'ArrowLeft') years = Math.max(1, years - 1);
		else return;
		event.preventDefault();
	}
</script>

<section id="top" class="mx-auto grid w-full max-w-[72rem] items-end gap-x-14 gap-y-12 px-6 pt-20 sm:pt-28 lg:grid-cols-[1fr_35rem]">
	<div class="pb-2">
		<h1
			use:reveal={60}
			class="max-w-[27rem] text-[2.2rem] leading-[1.08] font-semibold tracking-[-0.03em] text-ink sm:text-[2.9rem]"
		>
			{#each headline as part, i (i)}{#if part.mark === 'highlight'}<Crayon kind="highlight" color="var(--crayon-yellow)" delay={500}>{part.text}</Crayon>{:else if part.mark === 'underline'}<Crayon kind="underline" color="var(--crayon-red)" delay={900}>{part.text}</Crayon>{:else}{part.text}{/if}{/each}
		</h1>
		<div class="mt-7 max-w-[27rem] space-y-4">
			{#each profile.intro as paragraph, i (i)}
				<p use:reveal={140 + i * 60}>{paragraph}</p>
			{/each}
		</div>
		<p use:reveal={300} class="relative mt-6 flex flex-wrap items-center gap-x-5 gap-y-1">
			<span class="dog"><Doodle name="dog" color="var(--crayon-orange)" size={3.4} rotate={6} /></span>
			{#each links as link (link.url)}
				<a class="link" href={link.url} target="_blank" rel="noreferrer">
					{link.label}<span class="ml-0.5 text-faint">↗</span>
				</a>
			{/each}
		</p>
	</div>

	<!-- fig. 1 -->
	<figure use:reveal={200} class="figure relative">
		<span class="tape" style="top:-0.6rem; left:1.6rem; rotate:-5deg"></span>
		<span class="tape" style="bottom:-0.55rem; right:2.2rem; rotate:3deg"></span>
		<span class="scribbles" aria-hidden="true">
			<Doodle name="star" color="var(--crayon-yellow)" size={2.3} rotate={-12} class="d1" />
			<Doodle name="naira" color="var(--crayon-green)" size={1.9} rotate={10} class="d2" />
			<Doodle name="sparkle" color="var(--crayon-pink)" size={1.6} rotate={0} class="d3" />
		</span>
		<figcaption class="label flex justify-between px-4 pt-3.5">
			<span>fig. 1 · why i started early</span>
		</figcaption>

		<svg bind:this={figure} viewBox="0 0 {W} {H}" class="block w-full" role="img" aria-label="Chart: {naira(invested)} invested over {years} years grows to {naira(total)}">
			<!-- a ruler along the top, one tick a year -->
			{#each Array(SPAN + 1) as _, i (i)}
				<line x1={x(i)} y1="6" x2={x(i)} y2={i % 5 === 0 ? 16 : 11} class="tick" />
			{/each}
			{#each [0, 10, 20, 30, 40] as mark (mark)}
				<text x={x(mark)} y={H - 9} class="axis" text-anchor={mark === 0 ? 'start' : mark === 40 ? 'end' : 'middle'}>
					{mark === 0 ? 'today' : `yr ${mark}`}
				</text>
			{/each}
			<line x1={LEFT} y1={BASE} x2={W - RIGHT} y2={BASE} class="base" />

			<!-- what you put in -->
			<path d="M{x(0)} {BASE} L{endX} {investedY}" class="invested" />
			<!-- what it became -->
			<path d="{curve} L{endX} {BASE} L{x(0)} {BASE} Z" class="area" />
			<path d={curve} class="curve" />

			<!-- the gap, measured -->
			<line x1={endX} y1={endY} x2={endX} y2={BASE} class="drop" />
			<g class="measure">
				<line x1={endX + side * 9} y1={investedY} x2={endX + side * 9} y2={endY + 9} />
				<line x1={endX + side * 13} y1={investedY} x2={endX + side * 5} y2={investedY} />
				<line x1={endX + side * 13} y1={endY + 9} x2={endX + side * 5} y2={endY + 9} />
			</g>
			<!-- labels sit on whichever side of the line has room -->
			<text x={endX + side * 17} y={(investedY + endY) / 2 + 6} class="note pen" text-anchor={anchor}>
				compounding +{naira(gained)}
			</text>
			<text x={endX + side * 17} y={Math.min(BASE - 6, (investedY + BASE) / 2 + 4)} class="note" text-anchor={anchor}>
				you put in {naira(invested)}
			</text>
			<text x={endX} y={endY - 22} class="pull" text-anchor="middle">drag me!</text>

			<!-- x marks the spot -->
			<g
				class="handle"
				class:pulling
				transform="translate({endX} {endY})"
				role="slider"
				tabindex="0"
				aria-label="Years invested"
				aria-valuemin="1"
				aria-valuemax={SPAN}
				aria-valuenow={years}
				onpointerdown={down}
				onpointermove={(e) => pulling && pull(e)}
				onpointerup={() => (pulling = false)}
				onpointercancel={() => (pulling = false)}
				onkeydown={key}
			>
				<circle r="22" fill="transparent" />
				<circle r="11" class="disc" />
				<path d="M-4.500-4.500 4.500 4.500M4.500-4.500-4.500 4.500" class="cross" />
			</g>
		</svg>

		<p class="px-4 pt-1 pb-4 text-[0.97rem] leading-[1.7] text-ink">
			<Scrub bind:value={monthly} min={10_000} max={500_000} step={10_000} format={naira} label="Monthly amount" travel={5} />
			a month for
			<Scrub bind:value={years} min={1} max={SPAN} format={(n) => `${n} ${n === 1 ? 'year' : 'years'}`} label="Years" travel={9} />
			at
			<Scrub bind:value={rate} min={4} max={25} format={(n) => `${n}%`} label="Yearly return" travel={10} />
			becomes
			<span class="tabular font-medium">{naira(total)}</span>.
			<span class="font-hand text-[1.15rem] whitespace-nowrap text-pen">← drag the blue numbers →</span>
		</p>

		<!-- loose things on the corner of the figure -->
		<div data-sticker use:draggable={{ rotate: 6 }} role="img" aria-label="Polaroid" class="loose polaroid-spot">
			<span class="polaroid">
				{#if profile.photo}
					<img src={profile.photo} alt="" draggable="false" />
				{:else}
					<span class="blank"></span>
				{/if}
			</span>
		</div>
		<!-- gold, stamped with a sheaf of wheat. if you know, you know -->
		<div data-sticker use:draggable={{ rotate: -12 }} role="img" aria-label="A gold coin" class="loose coin-spot">
			<span class="coin">
				<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
					<path d="M24 41V15" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
					<g fill="currentColor">
						<ellipse cx="24" cy="10.500" rx="2.600" ry="5" />
						<ellipse cx="19.500" cy="17" rx="2.300" ry="4.600" transform="rotate(-32 19.500 17)" />
						<ellipse cx="28.500" cy="17" rx="2.300" ry="4.600" transform="rotate(32 28.500 17)" />
						<ellipse cx="19" cy="24.500" rx="2.300" ry="4.600" transform="rotate(-34 19 24.500)" />
						<ellipse cx="29" cy="24.500" rx="2.300" ry="4.600" transform="rotate(34 29 24.500)" />
						<ellipse cx="19" cy="32" rx="2.200" ry="4.300" transform="rotate(-36 19 32)" />
						<ellipse cx="29" cy="32" rx="2.200" ry="4.300" transform="rotate(36 29 32)" />
					</g>
				</svg>
			</span>
		</div>
		<div data-sticker use:draggable={{ rotate: 10 }} role="img" aria-label="Sticker: a treasure map" class="loose map-spot">
			<span class="map">
				<svg viewBox="0 0 80 60" fill="none" aria-hidden="true">
					<path d="M10 46c8-14 16 4 24-8s10-18 20-14 8 10 14 4" stroke="#7a5a2a" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="0.1 5" />
					<path d="M63 22l8 8m0-8-8 8" stroke="#d6352b" stroke-width="2.8" stroke-linecap="round" />
					<circle cx="10" cy="46" r="2.500" fill="#7a5a2a" />
					<path d="M14 12l3 6 3-6-3-6Z" fill="#7a5a2a" />
					<path d="M17 3v18M8 12h18" stroke="#7a5a2a" stroke-width="1" />
				</svg>
			</span>
		</div>
		{#if notes[0]}
			<div data-sticker use:draggable={{ rotate: -5 }} role="note" class="loose note-spot">
				<Sticky color={notes[0].color} size="sm">{notes[0].text}</Sticky>
			</div>
		{/if}
	</figure>
</section>

<style>
	/* graph paper */
	.figure {
		border-radius: 14px;
		background:
			linear-gradient(rgb(var(--ink-rgb) / 0.035) 1px, transparent 1px) 0 0 / 100% 20px,
			linear-gradient(90deg, rgb(var(--ink-rgb) / 0.035) 1px, transparent 1px) 0 0 / 20px 100%,
			var(--color-card);
		box-shadow:
			0 0 0 1px var(--color-line),
			0 1px 2px rgb(var(--shadow-rgb) / 0.03),
			0 18px 40px -22px rgb(var(--shadow-rgb) / 0.2);
	}
	svg {
		overflow: visible;
		touch-action: pan-y;
	}
	.tick {
		stroke: rgb(var(--ink-rgb) / 0.28);
		stroke-width: 1;
	}
	.base {
		stroke: rgb(var(--ink-rgb) / 0.3);
		stroke-width: 1;
	}
	.axis,
	.note {
		font-family: var(--font-mono);
		font-size: 10.5px;
		fill: var(--color-faint);
	}
	.note {
		fill: var(--color-body);
		paint-order: stroke;
		stroke: var(--color-card);
		stroke-width: 4px;
		stroke-linejoin: round;
	}
	.note.pen {
		fill: var(--color-pen);
	}
	.invested {
		fill: none;
		stroke: rgb(var(--ink-rgb) / 0.45);
		stroke-width: 1.25;
		stroke-dasharray: 3 4;
	}
	.area {
		fill: var(--crayon-blue);
		opacity: 0.08;
	}
	.pull {
		font-family: var(--font-hand);
		font-size: 15px;
		fill: var(--crayon-red);
	}
	/* drawn in crayon */
	.curve {
		fill: none;
		stroke: var(--crayon-blue);
		filter: url(#crayon);
		stroke-width: 4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.drop {
		stroke: rgb(var(--ink-rgb) / 0.16);
		stroke-width: 1;
	}
	.measure line {
		stroke: var(--color-pen);
		stroke-width: 1;
	}

	.handle {
		cursor: ew-resize;
		outline: none;
	}
	.handle .disc {
		fill: var(--color-card);
		stroke: var(--crayon-red);
		stroke-width: 1.5;
		filter: drop-shadow(0 2px 3px rgb(var(--shadow-rgb) / 0.2));
		transition: r 160ms var(--ease-out);
	}
	.handle .cross {
		stroke: var(--crayon-red);
		filter: url(#crayon);
		stroke-width: 3;
		stroke-linecap: round;
	}
	.handle.pulling .disc {
		r: 13px;
	}
	.handle:focus-visible .disc {
		stroke-width: 3;
	}
	@media (hover: hover) and (pointer: fine) {
		.handle:hover .disc {
			r: 13px;
		}
	}

	.dog {
		position: absolute;
		right: 0.5rem;
		top: -1.6rem;
	}
	.scribbles :global(.doodle) {
		position: absolute;
	}
	.scribbles :global(.d1) {
		top: -2.6rem;
		left: 7.5rem;
	}
	.scribbles :global(.d2) {
		bottom: -2.8rem;
		right: 9rem;
	}
	.scribbles :global(.d3) {
		top: 3.4rem;
		left: -1.4rem;
	}
	.loose {
		position: absolute;
		z-index: 2;
		animation: land 420ms var(--ease-out) both;
	}
	.polaroid-spot {
		top: -4.4rem;
		right: 0.6rem;
		animation-delay: 700ms;
	}
	.coin-spot {
		top: 0.6rem;
		right: -0.9rem;
		animation-delay: 780ms;
	}
	.note-spot {
		display: none;
		animation-delay: 860ms;
	}
	@media (min-width: 80rem) {
		.polaroid-spot {
			right: -2.4rem;
		}
		.coin-spot {
			right: -3.6rem;
			top: 3.6rem;
		}
		.note-spot {
			display: block;
			bottom: 5rem;
			right: -6.4rem;
		}
	}
	.map-spot {
		bottom: -3.2rem;
		left: 0.4rem;
		animation-delay: 1020ms;
	}
	@media (min-width: 80rem) {
		.map-spot {
			left: -1.6rem;
			bottom: -3.2rem;
		}
	}
	/* a scrap of old map, edges burnt */
	.map {
		display: block;
		width: 5.6rem;
		padding: 0.3rem;
		background:
			radial-gradient(ellipse at 20% 15%, rgb(122 90 42 / 0.18), transparent 50%),
			radial-gradient(ellipse at 85% 80%, rgb(122 90 42 / 0.22), transparent 55%), #f1dfb6;
		clip-path: polygon(2% 6%, 14% 0, 33% 4%, 52% 0, 71% 5%, 90% 1%, 100% 12%, 96% 34%, 100% 58%, 95% 82%, 100% 96%, 82% 100%, 60% 95%, 41% 100%, 20% 96%, 4% 100%, 0 78%, 4% 52%, 0 28%);
		filter: drop-shadow(0 calc(4px + var(--lift, 0) * 10px) calc(5px + var(--lift, 0) * 8px) rgb(0 0 0 / 0.28));
	}
	.map svg {
		display: block;
		width: 100%;
	}
	@keyframes land {
		from {
			opacity: 0;
			scale: 1.12;
		}
	}

	.polaroid {
		display: block;
		width: 5.4rem;
		padding: 0.34rem 0.34rem 1.2rem;
		background: #fff;
		box-shadow:
			0 0 0 1px rgb(var(--shadow-rgb) / 0.04),
			0 1px 1px rgb(var(--shadow-rgb) / 0.08),
			0 calc(8px + var(--lift, 0) * 14px) calc(16px + var(--lift, 0) * 18px) -8px
				rgb(var(--shadow-rgb) / calc(0.28 + var(--lift, 0) * 0.08));
	}
	.polaroid img,
	.polaroid .blank {
		display: block;
		width: 100%;
		aspect-ratio: 1;
		object-fit: cover;
		/* until there is a photo: an island sunset */
		background:
			radial-gradient(circle at 50% 74%, #fff3c4 0 9%, transparent 10%),
			linear-gradient(#1d6f7a, #58a79b 34%, #f3c969 62%, #f08a4b 74%, #c9503f 75%, #7a2f3a);
	}

	.coin {
		display: grid;
		place-items: center;
		width: 3.2rem;
		height: 3.2rem;
		border-radius: 999px;
		color: #8a6412;
		background:
			radial-gradient(circle at 34% 28%, #fff4c2, transparent 46%),
			radial-gradient(circle, #f1cf63 0 58%, #c99a2a 59% 63%, #f3d56e 64%);
		box-shadow:
			inset 0 0 0 1px rgb(255 255 255 / 0.5),
			inset 0 -3px 5px rgb(120 80 0 / 0.35),
			0 0 0 1px #a97c1c,
			0 1px 1px rgb(var(--shadow-rgb) / 0.2),
			0 calc(6px + var(--lift, 0) * 12px) calc(10px + var(--lift, 0) * 14px) -4px
				rgb(var(--shadow-rgb) / calc(0.32 + var(--lift, 0) * 0.08));
	}
	.coin svg {
		width: 1.9rem;
		height: 1.9rem;
		overflow: visible;
		filter: drop-shadow(0 1px 0 rgb(255 255 255 / 0.55));
	}

	@media (prefers-reduced-motion: reduce) {
		.loose {
			animation-name: appear;
		}
		@keyframes appear {
			from {
				opacity: 0;
			}
		}
	}
</style>
