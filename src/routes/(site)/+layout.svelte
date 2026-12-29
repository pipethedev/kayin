<script lang="ts">
	import { onNavigate } from '$app/navigation';
	import Backdrop from '#lib/components/Backdrop.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import Nav from '#lib/components/Nav.svelte';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	// a soft crossfade between pages where the browser supports it
	onNavigate((navigation) => {
		if (!document.startViewTransition) return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});
</script>

<Backdrop />
<div class="grain" aria-hidden="true"></div>

<!-- crayon: a wobbly edge, with waxy gaps where the paper shows through -->
<svg width="0" height="0" class="absolute" aria-hidden="true">
	<filter id="crayon" x="-15%" y="-15%" width="130%" height="130%">
		<feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="3" result="wobble" />
		<feDisplacementMap in="SourceGraphic" in2="wobble" scale="3.2" result="wobbly" />
		<feTurbulence type="fractalNoise" baseFrequency="1.15" numOctaves="2" seed="8" result="grain" />
		<feColorMatrix in="grain" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.7 1.5" result="gaps" />
		<feComposite in="wobbly" in2="gaps" operator="in" />
	</filter>
</svg>

<!-- a sliver of sunset along the top edge -->
<div class="sunset" aria-hidden="true"></div>

<div class="site flex min-h-dvh flex-col" style="--pen-day:{data.content.profile.accent}">
	<Nav profile={data.content.profile} />
	<div class="flex-1">
		{@render children()}
	</div>
	<Footer />
</div>

<style>
	.sunset {
		height: 4px;
		background: linear-gradient(90deg, #1d6f7a, #58a79b 28%, #f3c969 58%, #f08a4b 80%, #d9534f);
	}
</style>
