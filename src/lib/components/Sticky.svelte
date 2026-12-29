<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		color = 'sticky',
		size = 'md',
		children
	}: { color?: string; size?: 'sm' | 'md'; children: Snippet } = $props();

	const colors: Record<string, string> = {
		sticky: 'var(--color-sticky)',
		blush: 'var(--color-blush)',
		sky: 'var(--color-sky)',
		mint: 'var(--color-mint)'
	};
</script>

<span class="sticky {size}" style="--paper:{colors[color] ?? colors.sticky}">
	<span class="text">{@render children()}</span>
</span>

<style>
	.sticky {
		position: relative;
		display: flex;
		align-items: center;
		background:
			linear-gradient(rgb(0 0 0 / 0.045), transparent 16%),
			linear-gradient(135deg, transparent 82%, rgb(0 0 0 / 0.05)), var(--paper);
		color: #1d1d1b;
		font-family: var(--font-hand);
		box-shadow: 0 1px 1px rgb(0 0 0 / 0.1);
	}
	/* the lifted bottom edge: a soft shadow that grows when the note is picked up */
	.sticky::after {
		content: '';
		position: absolute;
		z-index: -1;
		left: 6%;
		right: 3%;
		bottom: 3px;
		height: 30%;
		background: rgb(0 0 0 / calc(0.28 + var(--lift, 0) * 0.1));
		filter: blur(calc(7px + var(--lift, 0) * 8px));
		transform: translateY(calc(3px + var(--lift, 0) * 12px)) rotate(1.5deg);
	}
	.md {
		width: 7.4rem;
		height: 7.4rem;
		padding: 0.8rem 0.75rem;
		font-size: 1.02rem;
		line-height: 1.16;
	}
	.sm {
		width: 6.9rem;
		height: 6.9rem;
		padding: 0.7rem 0.65rem;
		font-size: 0.95rem;
		line-height: 1.16;
	}
	.text {
		display: block;
		width: 100%;
	}
</style>
