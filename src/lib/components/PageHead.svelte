<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import { reveal } from '#lib/actions/reveal.ts';
	import Crayon from './Crayon.svelte';
	import Doodle from './Doodle.svelte';

	let {
		title,
		note = '',
		color,
		doodle
	}: {
		title: string;
		note?: string;
		color: string;
		doodle: ComponentProps<typeof Doodle>['name'];
	} = $props();
</script>

<div class="pt-14 pb-10 sm:pt-20 sm:pb-14">
	<h1
		use:reveal
		class="flex items-center gap-4 text-[2.6rem] leading-none font-semibold tracking-[-0.03em] text-ink sm:text-[3.6rem]"
	>
		<Crayon kind="underline" {color} delay={250}>{title}</Crayon>
		<Doodle name={doodle} {color} size={3} rotate={-8} />
	</h1>
	{#if note}
		<p use:reveal={100} class="mt-7 max-w-[34rem] text-[1.08rem] leading-[1.6]">{note}</p>
	{/if}
</div>
