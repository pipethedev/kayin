<script lang="ts">
	import { seen } from '#lib/actions/reveal.ts';

	/** Small crayon drawings scattered about the page. Purely decorative. */
	type Name = 'dog' | 'star' | 'sun' | 'naira' | 'spiral' | 'arrow' | 'heart' | 'sparkle' | 'crown' | 'wave' | 'alpha' | 'up';

	let {
		name,
		color = 'var(--crayon-blue)',
		size = 3,
		rotate = 0,
		class: klass = ''
	}: { name: Name; color?: string; size?: number; rotate?: number; class?: string } = $props();

	// every doodle is a handful of strokes on a 64 box
	const strokes: Record<Name, string[]> = {
		dog: [
			'M16 31c0-12 8-19 16-19s16 7 16 19-7 21-16 21-16-9-16-21Z',
			'M18 22c-8-3-13 4-10 13 2 5 6 6 9 2',
			'M46 22c8-3 13 4 10 13-2 5-6 6-9 2',
			'M25 30v2M39 30v2',
			'M29 38h6l-3 3.500Z',
			'M32 41.500V45c-2 3-5 3-7 1M32 45c2 3 5 3 7 1'
		],
		star: ['M32 6l7 17 18 2-14 12 5 18-16-10-16 10 5-18L7 25l18-2Z'],
		sun: [
			'M32 21a11 11 0 1 0 .1 0Z',
			'M32 4v8M32 52v8M4 32h8M52 32h8M12 12l6 6M46 46l6 6M12 52l6-6M46 18l6-6'
		],
		naira: ['M18 54V10l28 44V10', 'M8 27h48M8 37h48'],
		spiral: ['M33 33c-2-3 3-6 6-3 4 4 0 11-6 11-8 0-12-9-8-16 5-9 18-9 24-1 6 9 1 22-10 25'],
		arrow: ['M8 44c10-22 28-30 46-22', 'M42 12l13 10-14 9'],
		heart: ['M32 54C10 40 6 26 12 17c6-8 16-5 20 3 4-8 14-11 20-3 6 9 2 23-20 37Z'],
		sparkle: ['M32 6c2 14 6 20 22 26-16 6-20 12-22 26-2-14-6-20-22-26 16-6 20-12 22-26Z'],
		crown: ['M8 48l-2-30 14 14 12-20 12 20 14-14-2 30Z', 'M9 56h46'],
		wave: ['M4 36c8-12 14-12 20 0s14 12 20 0 12-12 16-4'],
		alpha: ['M52 16C44 40 34 50 24 50c-9 0-14-7-14-16 0-10 6-18 15-18 12 0 18 18 29 34'],
		up: ['M6 52l16-18 10 9 22-28', 'M40 14l15 0 0 15']
	};
</script>

<svg
	use:seen
	viewBox="0 0 64 64"
	class="doodle {klass}"
	style="--c:{color}; width:{size}rem; height:{size}rem; rotate:{rotate}deg"
	fill="none"
	aria-hidden="true"
>
	{#each strokes[name] as d, i (i)}
		<path {d} pathLength="1" style="--i:{i}" />
	{/each}
</svg>

<style>
	.doodle {
		overflow: visible;
		filter: url(#crayon);
		pointer-events: none;
	}
	path {
		stroke: var(--c);
		stroke-width: 3;
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
		transition: stroke-dashoffset 600ms var(--ease-in-out);
		transition-delay: calc(150ms + var(--i) * 140ms);
	}
	:global(.seen).doodle path {
		stroke-dashoffset: 0;
	}
	@media (prefers-reduced-motion: reduce) {
		path {
			transition: none;
			stroke-dashoffset: 0;
		}
	}
</style>
