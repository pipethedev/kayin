<script lang="ts">
	import { onMount } from 'svelte';

	/**
	 * Wall Street, quietly. A black-and-white loop fixed behind the page at low
	 * opacity, with a veil that keeps the text column clean. People who prefer
	 * reduced motion get the still frame only.
	 */
	let video: HTMLVideoElement;
	let ready = $state(false);

	onMount(() => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			ready = true;
			return;
		}
		video.play().catch(() => {
			// autoplay refused (low power mode, data saver): the poster stays
		});
		ready = true;
	});
</script>

<div class="backdrop" class:ready aria-hidden="true">
	<video
		bind:this={video}
		muted
		loop
		playsinline
		preload="metadata"
		poster="/footage/wall-street.jpg"
		src="/footage/wall-street.mp4"
		tabindex="-1"
	></video>
	<div class="veil"></div>
</div>

<style>
	.backdrop {
		position: fixed;
		inset: 0;
		z-index: -1;
		pointer-events: none;
		opacity: 0;
		transition: opacity 1400ms ease;
	}
	.backdrop.ready {
		opacity: 1;
	}
	video {
		width: 100%;
		height: 100%;
		object-fit: cover;
		filter: grayscale(1) contrast(1.08) brightness(1.05);
		opacity: 0.08;
	}
	/* daytime only: night mode stays plain dark */
	:global([data-theme='dark']) .backdrop {
		display: none;
	}
	/* phones: one even wash. the footage is texture, never content */
	.veil {
		position: absolute;
		inset: 0;
		background: linear-gradient(
			to bottom,
			color-mix(in srgb, var(--color-page) 30%, transparent),
			color-mix(in srgb, var(--color-page) 70%, transparent) 55%,
			var(--color-page)
		);
	}
	@media (min-width: 68rem) {
		video {
			opacity: 0.1;
		}
	}
</style>
