<script lang="ts">
	import type { ComponentProps, Snippet } from 'svelte';
	import { reveal } from '#lib/actions/reveal.ts';
	import Crayon from './Crayon.svelte';
	import Doodle from './Doodle.svelte';

	let {
		id,
		title,
		note,
		dot,
		doodle,
		children
	}: {
		id: string;
		title: string;
		note: string;
		/** The crayon this section is drawn in. */
		dot: string;
		doodle?: ComponentProps<typeof Doodle>['name'];
		children: Snippet;
	} = $props();
</script>

<!-- label on the left, the thing itself on the right -->
<section {id} class="mx-auto grid w-full max-w-[72rem] gap-x-10 gap-y-6 px-6 lg:grid-cols-[15rem_1fr]">
	<div use:reveal class="lg:sticky lg:top-8 lg:self-start">
		<h2 class="flex items-center gap-2.5 text-[1.35rem] font-semibold tracking-[-0.015em] text-ink">
			<Crayon kind="underline" color={dot} delay={200}>{title}</Crayon>
			{#if doodle}<Doodle name={doodle} color={dot} size={1.7} rotate={-8} />{/if}
		</h2>
		<p class="mt-3.5 max-w-[22rem] text-[0.93rem] leading-[1.5] lg:max-w-[13rem]">{note}</p>
	</div>
	<div class="min-w-0">
		{@render children()}
	</div>
</section>
