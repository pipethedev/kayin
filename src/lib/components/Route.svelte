<script lang="ts">
	import { reveal } from '#lib/actions/reveal.ts';

	/**
	 * A stretch of treasure map between sections: a dotted route that wanders
	 * across the page from a small landmark to another.
	 */
	let { from = 'compass', to = 'x' }: { from?: Mark; to?: Mark } = $props();

	type Mark = 'compass' | 'x' | 'palm' | 'anchor' | 'wheat';
</script>

{#snippet mark(kind: Mark)}
	{#if kind === 'x'}
		<path d="M-6-6 6 6M6-6-6 6" class="x" />
	{:else if kind === 'compass'}
		<circle r="9" class="ink" />
		<path d="M0-13V-9M0 9v4M-13 0h4M9 0h4" class="ink" />
		<path d="M0-6.500 2.400 0 0 6.500-2.400 0Z" class="fill" />
		<path d="M0-6.500 2.400 0h-4.800Z" class="x-fill" />
	{:else if kind === 'palm'}
		<path d="M0 12C-1 6 0 1 2-3" class="ink" />
		<path d="M2-3C-2-8-8-8-11-4M2-3C-1-9 3-13 8-12M2-3C6-8 12-6 13-1M2-3C-3-4-7 0-7 5M2-3C6-3 9 1 8 6" class="ink" />
		<path d="M-8 12H9" class="ink" />
	{:else if kind === 'anchor'}
		<circle cy="-9" r="2.500" class="ink" />
		<path d="M0-6.500V11M-5-2H5M-9 4c0 5 4 7 9 7s9-2 9-7" class="ink" />
	{:else}
		<path d="M0 12V-4" class="ink" />
		<path d="M0-12c2 2 2 5 0 7-2-2-2-5 0-7ZM-5-6c3 0 5 2 5 5-3 0-5-2-5-5ZM5-6c-3 0-5 2-5 5 3 0 5-2 5-5ZM-5 1c3 0 5 2 5 5-3 0-5-2-5-5ZM5 1c-3 0-5 2-5 5 3 0 5-2 5-5Z" class="fill" />
	{/if}
{/snippet}

<div use:reveal class="route mx-auto w-full max-w-[72rem] px-6" aria-hidden="true">
	<svg viewBox="0 0 1000 60" preserveAspectRatio="none" fill="none">
		<path
			d="M34 30C120 6 190 52 290 32S430 4 520 28s150 30 250 6 130-10 196-4"
			class="dots"
			pathLength="1"
			vector-effect="non-scaling-stroke"
		/>
	</svg>
	<svg class="end left" viewBox="-16 -16 32 32" fill="none">{@render mark(from)}</svg>
	<svg class="end right" viewBox="-16 -16 32 32" fill="none">{@render mark(to)}</svg>
</div>

<style>
	.route {
		position: relative;
		height: 3.4rem;
		color: rgb(var(--ink-rgb) / 0.32);
	}
	.route > svg:first-child {
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.dots {
		stroke: currentColor;
		stroke-width: 3;
		stroke-linecap: round;
		stroke-dasharray: 0.012 0.016;
		filter: url(#crayon);
		/* the route is walked, left to right, when it comes into view */
		clip-path: inset(0 100% 0 0);
		transition: clip-path 1400ms var(--ease-in-out) 150ms;
	}
	:global(.in) .dots {
		clip-path: inset(0 0 0 0);
	}
	.end {
		position: absolute;
		top: 50%;
		width: 2rem;
		height: 2rem;
		margin-top: -1rem;
		overflow: visible;
		filter: url(#crayon);
	}
	.left {
		left: 1.5rem;
	}
	.right {
		right: 1.5rem;
		opacity: 0;
		scale: 1.5;
		transition:
			opacity 250ms var(--ease-out) 1450ms,
			scale 250ms var(--ease-out) 1450ms;
	}
	:global(.in) .right {
		opacity: 1;
		scale: 1;
	}
	.end :global(.ink) {
		stroke: var(--color-body);
		stroke-width: 2.2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.end :global(.fill) {
		fill: var(--color-body);
	}
	.end :global(.x) {
		stroke: var(--color-stamp);
		stroke-width: 3;
		stroke-linecap: round;
	}
	.end :global(.x-fill) {
		fill: var(--color-stamp);
	}
	@media (prefers-reduced-motion: reduce) {
		.dots,
		.right {
			transition-duration: 0ms;
			transition-delay: 0ms;
		}
	}
</style>
