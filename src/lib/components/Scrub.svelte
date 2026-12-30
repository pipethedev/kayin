<script lang="ts">
	/**
	 * A number you can drag. Sits inline in a sentence; drag left and right (or
	 * use the arrow keys) and whatever depends on it updates as you go.
	 */
	let {
		value = $bindable(),
		min,
		max,
		step = 1,
		format = (n: number) => String(n),
		label,
		travel = 7
	}: {
		value: number;
		min: number;
		max: number;
		step?: number;
		format?: (n: number) => string;
		label: string;
		/** Pixels of drag per step. */
		travel?: number;
	} = $props();

	let dragging = $state(false);
	let startX = 0;
	let startValue = 0;

	const clamp = (n: number) => Math.min(max, Math.max(min, Math.round(n / step) * step));

	function down(event: PointerEvent) {
		if (event.pointerType === 'mouse' && event.button !== 0) return;
		dragging = true;
		startX = event.clientX;
		startValue = value;
		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
	}

	function move(event: PointerEvent) {
		if (!dragging) return;
		// 1:1 with the pointer: no easing while the number is in hand
		value = clamp(startValue + Math.round((event.clientX - startX) / travel) * step);
	}

	function up() {
		dragging = false;
	}

	function key(event: KeyboardEvent) {
		const big = event.shiftKey ? 10 : 1;
		if (event.key === 'ArrowRight' || event.key === 'ArrowUp') value = clamp(value + step * big);
		else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') value = clamp(value - step * big);
		else if (event.key === 'Home') value = min;
		else if (event.key === 'End') value = max;
		else return;
		event.preventDefault();
	}
</script>

<span
	class="scrub"
	class:dragging
	role="slider"
	tabindex="0"
	aria-label={label}
	aria-valuemin={min}
	aria-valuemax={max}
	aria-valuenow={value}
	aria-valuetext={format(value)}
	onpointerdown={down}
	onpointermove={move}
	onpointerup={up}
	onpointercancel={up}
	onkeydown={key}>{format(value)}</span
>

<style>
	.scrub {
		position: relative;
		display: inline-block;
		padding: 0 0.1em;
		margin: 0 -0.04em;
		border-radius: 4px;
		color: var(--color-pen);
		font-weight: 500;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
		cursor: ew-resize;
		user-select: none;
		touch-action: pan-y;
		background-image: linear-gradient(to right, currentColor 55%, transparent 0);
		background-size: 5px 1px;
		background-repeat: repeat-x;
		background-position: 0 100%;
		transition: background-color 150ms ease;
	}
	.scrub::after {
		content: '↔';
		margin-left: 0.2em;
		font-size: 0.78em;
		font-weight: 400;
		opacity: 0.7;
	}
	/* a taller invisible target so a thumb can catch it */
	.scrub::before {
		content: '';
		position: absolute;
		inset: -8px -4px;
	}
	.scrub.dragging {
		background-color: rgb(from var(--color-pen) r g b / 0.1);
	}
	@media (hover: hover) and (pointer: fine) {
		.scrub:hover {
			background-color: rgb(from var(--color-pen) r g b / 0.08);
		}
	}
	.scrub:focus-visible {
		outline: 2px solid var(--color-pen);
		outline-offset: 1px;
	}
</style>
