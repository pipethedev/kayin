<script lang="ts">
	import type { Snippet } from 'svelte';
	import { seen } from '#lib/actions/reveal.ts';

	/**
	 * A word someone went over with a crayon: scribbled highlight, a wobbly
	 * underline, or a loop drawn around it. The stroke draws itself the first
	 * time it scrolls into view.
	 */
	let {
		kind = 'underline',
		color = 'var(--crayon-yellow)',
		delay = 0,
		children
	}: {
		kind?: 'highlight' | 'underline' | 'circle';
		color?: string;
		delay?: number;
		children: Snippet;
	} = $props();

	const paths = {
		highlight: 'M3 7 96 4 5 11 97 9 4 16 95 14',
		underline: 'M2 9C22 3 36 15 52 8S84 4 98 10M95 15C70 19 38 12 7 17',
		circle: 'M54 2C82 0 99 5 97 10 95 18 62 20 40 19 14 18 0 14 3 8 6 2 34 0 66 3'
	};
</script>

<span class="crayon {kind}" use:seen style="--c:{color}; --delay:{delay}ms"
	><svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"
		><path d={paths[kind]} pathLength="1" /></svg
	><span class="word">{@render children()}</span></span
>

<style>
	.crayon {
		position: relative;
		display: inline-block;
		white-space: nowrap;
	}
	.word {
		position: relative;
	}
	svg {
		position: absolute;
		overflow: visible;
		filter: url(#crayon);
		pointer-events: none;
	}
	path {
		fill: none;
		stroke: var(--c);
		stroke-linecap: round;
		stroke-linejoin: round;
		vector-effect: non-scaling-stroke;
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
		transition: stroke-dashoffset 700ms var(--ease-in-out) var(--delay);
	}
	:global(.seen) > svg path {
		stroke-dashoffset: 0;
	}

	.highlight svg {
		inset: 4% -4% 0 -4%;
		width: 108%;
		height: 96%;
	}
	.highlight path {
		stroke-width: 0.34em;
		opacity: 0.85;
	}
	.underline svg {
		left: -3%;
		bottom: -0.2em;
		width: 106%;
		height: 0.36em;
	}
	.underline path {
		stroke-width: 0.085em;
	}
	.circle svg {
		inset: -18% -9%;
		width: 118%;
		height: 136%;
	}
	.circle path {
		stroke-width: 0.07em;
	}

	@media (prefers-reduced-motion: reduce) {
		path {
			transition: none;
			stroke-dashoffset: 0;
		}
	}
</style>
