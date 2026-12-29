<script lang="ts">
	import { draggable } from '#lib/actions/draggable.ts';
	import { reveal } from '#lib/actions/reveal.ts';
	import type { Content } from '#lib/content/types.ts';
	import Sticky from './Sticky.svelte';

	let { cfa }: { cfa: Content['cfa'] } = $props();

	const tilt = [-0.7, 0.5, -0.4, 0.6];

	// Where each study note sits on the wall: [wide x%, y px, narrow x%, y px, rotation]
	const spots: [number, number, number, number, number][] = [
		[-3, 8, 0, 4, -5],
		[17, 46, 35, 22, 4],
		[38, 2, 68, 0, -3],
		[57, 50, 4, 132, 5],
		[77, 6, 38, 150, -4],
		[89, 62, 70, 128, 6]
	];
	const colors = ['sticky', 'sticky', 'blush', 'sticky', 'sky', 'sticky'];
</script>

<!-- ink that bleeds a little at the edges, for the rubber stamps -->
<svg width="0" height="0" class="absolute" aria-hidden="true">
	<filter id="ink">
		<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="noise" />
		<feDisplacementMap in="SourceGraphic" in2="noise" scale="1.2" result="rough" />
		<feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="1" seed="9" result="blot" />
		<feColorMatrix in="blot" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.5 1.55" result="holes" />
		<feComposite in="rough" in2="holes" operator="in" />
	</filter>
</svg>

<div class="max-w-[40rem]">
	<figure use:reveal>
		<blockquote class="max-w-[31rem] font-display text-[1.35rem] leading-[1.35] font-medium tracking-[-0.012em] text-ink">
			“{cfa.quote.replace(/^[“"]|[”"]$/g, '')}”
		</blockquote>
		<figcaption class="label mt-2.5">{cfa.quoteSource.toLowerCase()}</figcaption>
	</figure>

	<!-- one ticket per milestone -->
	<ol class="mt-9 space-y-2.5">
		{#each cfa.milestones as stop, i (i)}
			<li use:reveal={i * 70} class="ticket {stop.status}" style="--tilt:{tilt[i % tilt.length]}deg; --n:{i}">
				<div class="stub">
					<span class="label">no.</span>
					<span class="tabular font-mono text-[1.05rem] leading-none text-ink">
						{String(i + 1).padStart(2, '0')}
					</span>
				</div>
				<div class="min-w-0 flex-1 py-3 pr-4 pl-4">
					<p class="label tabular">{stop.date.toLowerCase()}</p>
					<p class="font-medium text-ink">{stop.label}</p>
					{#if stop.status !== 'next'}
						<p class="text-[0.9rem] leading-snug">{stop.note}</p>
					{/if}
				</div>
				{#if stop.status === 'done'}
					<span class="stamp">{stop.stamp || 'Done'}</span>
				{:else if stop.status === 'next'}
					<span class="scribble font-hand">{stop.note}</span>
				{/if}
			</li>
		{/each}
	</ol>

	<!-- the study wall -->
	<div class="mt-14">
		<p use:reveal>
			<span class="text-ink">How I study around a full-time job.</span> Nothing clever, just rules I wrote
			down and kept.
		</p>
		<div class="wall" aria-label="Study rules on sticky notes. They can be dragged.">
			{#each cfa.habits.slice(0, spots.length) as habit, i (i)}
				{@const [x, y, mx, my, rotate] = spots[i]}
				<div
					data-sticker
					use:draggable={{ rotate }}
					use:reveal={i * 60}
					role="note"
					class="pin"
					style="--x:{x}%; --y:{y}px; --mx:{mx}%; --my:{my}px"
				>
					<Sticky color={colors[i]}>{habit}</Sticky>
				</div>
			{/each}
		</div>
	</div>
</div>

<style>
	.ticket {
		position: relative;
		display: flex;
		align-items: stretch;
		background: var(--color-card);
		border-radius: 9px;
		box-shadow:
			0 0 0 1px var(--color-line),
			0 1px 1px rgb(var(--shadow-rgb) / 0.03),
			0 6px 14px -8px rgb(var(--shadow-rgb) / 0.14);
		rotate: var(--tilt);
		/* two bites out of the paper where the stub tears off */
		--notch: radial-gradient(circle 5px at 4.25rem 0, #0000 97%, #000) top / 100% 51% no-repeat,
			radial-gradient(circle 5px at 4.25rem 100%, #0000 97%, #000) bottom / 100% 51% no-repeat;
		-webkit-mask: var(--notch);
		mask: var(--notch);
		transition: rotate 300ms var(--ease-out);
	}
	.stub {
		display: flex;
		flex: none;
		flex-direction: column;
		justify-content: center;
		gap: 0.2rem;
		width: 4.25rem;
		padding-left: 0.95rem;
		border-right: 1px dashed rgb(var(--ink-rgb) / 0.16);
	}
	.ticket.later {
		background: transparent;
		box-shadow: inset 0 0 0 1px rgb(var(--shadow-rgb) / 0.1);
		opacity: 0.7;
	}
	@media (hover: hover) and (pointer: fine) {
		.ticket:hover {
			rotate: 0deg;
		}
	}

	.stamp {
		position: absolute;
		top: 50%;
		right: 1.1rem;
		padding: 0.34rem 0.7rem 0.3rem;
		border: 2px solid currentColor;
		border-radius: 5px;
		outline: 1px solid currentColor;
		outline-offset: 2px;
		font-family: var(--font-mono);
		font-size: 0.95rem;
		font-weight: 700;
		letter-spacing: 0.14em;
		line-height: 1;
		text-transform: uppercase;
		color: var(--color-stamp);
		filter: url(#ink);
		mix-blend-mode: multiply;
	}
	:global([data-theme='dark']) .stamp {
		mix-blend-mode: normal;
		transform: translateY(-50%) rotate(-7deg);
		opacity: 0;
	}
	@media (max-width: 34rem) {
		/* keep the ink clear of the note on narrow tickets */
		.stamp {
			top: 32%;
			right: 0.8rem;
			font-size: 0.8rem;
		}
	}
	/* the stamp comes down once the ticket has arrived */
	:global(.in).ticket .stamp {
		animation: thud 260ms var(--ease-out) both;
		animation-delay: calc(380ms + var(--n) * 220ms);
	}
	@keyframes thud {
		from {
			opacity: 0;
			transform: translateY(-50%) rotate(-13deg) scale(1.7);
		}
		to {
			opacity: 0.9;
			transform: translateY(-50%) rotate(-7deg) scale(1);
		}
	}

	.scribble {
		position: absolute;
		top: 50%;
		right: 1.1rem;
		font-size: 1.2rem;
		line-height: 1;
		color: var(--color-pen);
		transform: translateY(-50%) rotate(-4deg);
	}

	.wall {
		position: relative;
		height: 18.5rem;
		margin-top: 1.25rem;
	}
	.pin {
		position: absolute;
		left: var(--mx);
		top: var(--my);
	}
	@media (min-width: 34rem) {
		.wall {
			height: 12.5rem;
		}
		.pin {
			left: var(--x);
			top: var(--y);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		:global(.in).ticket .stamp {
			animation: none;
			opacity: 0.9;
		}
	}
</style>
