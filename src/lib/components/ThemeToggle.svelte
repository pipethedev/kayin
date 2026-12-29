<script lang="ts">
	import { onMount } from 'svelte';

	// The sun goes down, the moon comes up.
	let dark = $state(false);

	onMount(() => {
		dark = document.documentElement.dataset.theme === 'dark';
	});

	function toggle() {
		dark = !dark;
		document.documentElement.dataset.theme = dark ? 'dark' : 'light';
		try {
			localStorage.setItem('theme', dark ? 'dark' : 'light');
		} catch {
			// private mode: the choice just lasts for this visit
		}
	}
</script>

<button
	type="button"
	onclick={toggle}
	class="toggle press"
	class:dark
	aria-label={dark ? 'Switch to day' : 'Switch to night'}
	aria-pressed={dark}
>
	<span class="sky">
		<svg viewBox="0 0 24 24" class="sun" fill="none" aria-hidden="true">
			<circle cx="12" cy="12" r="4.200" fill="currentColor" />
			<path
				d="M12 2.500v2.200M12 19.300v2.200M2.500 12h2.200M19.300 12h2.200M5.300 5.300l1.600 1.600M17.100 17.100l1.600 1.600M5.300 18.700l1.600-1.600M17.100 6.900l1.600-1.600"
				stroke="currentColor"
				stroke-width="1.7"
				stroke-linecap="round"
			/>
		</svg>
		<svg viewBox="0 0 24 24" class="moon" fill="currentColor" aria-hidden="true">
			<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a.6.6 0 0 0-.8-.7A9 9 0 1 0 20.700 15.300a.6.6 0 0 0-.7-.8Z" />
		</svg>
	</span>
</button>

<style>
	.toggle {
		display: grid;
		place-items: center;
		width: 2.25rem;
		height: 2.25rem;
		border-radius: 8px;
		color: var(--color-ink);
		overflow: hidden;
		transition:
			background-color 150ms ease,
			transform 160ms var(--ease-out);
	}
	.sky {
		position: relative;
		display: block;
		width: 1.15rem;
		height: 1.15rem;
	}
	svg {
		position: absolute;
		inset: 0;
		transition:
			transform 450ms var(--ease-out),
			opacity 250ms ease;
	}
	/* the sun sets as the moon rises, and back again */
	.sun {
		color: var(--color-coral);
	}
	.moon {
		color: var(--color-gold);
		transform: translateY(1.6rem) rotate(-40deg);
		opacity: 0;
	}
	.dark .sun {
		transform: translateY(1.6rem) rotate(60deg);
		opacity: 0;
	}
	.dark .moon {
		transform: none;
		opacity: 1;
	}
	@media (hover: hover) and (pointer: fine) {
		.toggle:hover {
			background: rgb(var(--ink-rgb) / 0.06);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		svg {
			transition: opacity 200ms ease;
		}
		.moon,
		.dark .sun {
			transform: none;
		}
	}
</style>
