<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import type { Profile } from '#lib/content/types.ts';
	import ThemeToggle from './ThemeToggle.svelte';

	let { profile }: { profile: Profile } = $props();

	const links = [
		{ href: '/', label: 'Home', color: 'var(--crayon-blue)' },
		{ href: '/writing', label: 'Writing', color: 'var(--crayon-pink)' },
		{ href: '/about', label: 'About', color: 'var(--crayon-green)' },
		{ href: '/contact', label: 'Contact', color: 'var(--crayon-orange)' }
	];

	const current = (href: string) =>
		href === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(href);

	let time = $state('');
	onMount(() => {
		let format: Intl.DateTimeFormat;
		const options = { hour: '2-digit', minute: '2-digit' } as const;
		try {
			format = new Intl.DateTimeFormat('en-GB', { ...options, timeZone: profile.timezone });
		} catch {
			format = new Intl.DateTimeFormat('en-GB', options);
		}
		const update = () => (time = format.format(new Date()));
		update();
		const id = setInterval(update, 15_000);
		return () => clearInterval(id);
	});
</script>

<header class="mx-auto w-full max-w-[72rem] px-6 pt-5">
	<div class="flex items-center justify-between gap-4">
		<a href="/" class="flex items-center gap-2 font-display text-[1.05rem] font-semibold text-ink">
			<span class="size-2 rounded-full bg-coral" aria-hidden="true"></span>
			{profile.name}
		</a>

		<div class="flex items-center gap-1">
			<!-- fixed width so the clock arriving after hydration never shifts the row -->
			<p class="label mr-2 hidden items-center gap-1.5 sm:flex">
				{profile.location}
				<span class="tabular inline-block w-[5ch] text-body" aria-label="Local time">{time}</span>
			</p>
			<ThemeToggle />
		</div>
	</div>

	<nav aria-label="Pages" class="mt-4 flex gap-1 sm:mt-5">
		{#each links as link (link.href)}
			<a
				href={link.href}
				class="tab"
				class:on={current(link.href)}
				aria-current={current(link.href) ? 'page' : undefined}
				style="--c:{link.color}"
			>
				{link.label}
				<!-- the page you are on is underlined in crayon -->
				<svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
					<path d="M3 5C22 1 38 9 55 4s28-2 42 2" pathLength="1" />
				</svg>
			</a>
		{/each}
	</nav>
</header>

<style>
	.tab {
		position: relative;
		display: inline-flex;
		align-items: center;
		height: 2.5rem;
		padding: 0 0.7rem;
		margin-left: -0.7rem;
		margin-right: 0.7rem;
		font-family: var(--font-display);
		font-size: 1.02rem;
		font-weight: 500;
		color: var(--color-body);
		transition: color 150ms ease;
	}
	.tab.on {
		color: var(--color-ink);
	}
	.tab svg {
		position: absolute;
		left: 0.5rem;
		right: 0.5rem;
		bottom: 0.2rem;
		width: calc(100% - 1rem);
		height: 0.45rem;
		overflow: visible;
		filter: url(#crayon);
	}
	.tab path {
		fill: none;
		stroke: var(--c);
		stroke-width: 3;
		stroke-linecap: round;
		vector-effect: non-scaling-stroke;
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
		transition: stroke-dashoffset 350ms var(--ease-out);
	}
	.tab.on path {
		stroke-dashoffset: 0;
	}
	@media (hover: hover) and (pointer: fine) {
		.tab:hover {
			color: var(--color-ink);
		}
		.tab:hover path {
			stroke-dashoffset: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.tab path {
			transition: none;
		}
	}
</style>
