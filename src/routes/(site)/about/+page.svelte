<script lang="ts">
	import { draggable } from '#lib/actions/draggable.ts';
	import { reveal } from '#lib/actions/reveal.ts';
	import Doodle from '#lib/components/Doodle.svelte';
	import PageHead from '#lib/components/PageHead.svelte';
	import Sticky from '#lib/components/Sticky.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const about = $derived(data.content.about);

	// the list can be ticked off, just for the satisfaction. the last item starts done
	let done = $state<boolean[]>([]);
	$effect(() => {
		done = about.todo.map((_, i) => i === about.todo.length - 1);
	});
</script>

<svelte:head>
	<title>About · {data.content.profile.name}</title>
	<meta name="description" content={about.note} />
</svelte:head>

<main class="mx-auto w-full max-w-[72rem] px-6 pb-10">
	<PageHead title="About" color="var(--crayon-green)" doodle="spiral" />

	<div class="grid items-start gap-x-16 gap-y-12 lg:grid-cols-[1fr_22rem]">
		<!-- a page that has clearly not been written yet -->
		<div use:reveal class="page">
			<span class="tape" style="top:-0.6rem; left:2.4rem; rotate:-4deg"></span>
			<p class="font-hand text-[1.9rem] leading-[1.2] text-ink">{about.note}</p>

			<ul class="mt-7 space-y-1">
				{#each about.todo as item, i (i)}
					<li>
						<button type="button" class="todo" class:done={done[i]} aria-pressed={done[i]} onclick={() => (done[i] = !done[i])}>
							<span class="box" aria-hidden="true">
								<svg viewBox="0 0 24 24" fill="none"><path d="M4 13l5 6L21 4" pathLength="1" /></svg>
							</span>
							<span class="text font-hand">{item}</span>
						</button>
					</li>
				{/each}
			</ul>
		</div>

		<div class="relative hidden h-[19rem] lg:block" aria-hidden="true">
			<div data-sticker use:draggable={{ rotate: -6 }} class="absolute top-0 left-2">
				<Sticky color="sticky">come back soon.</Sticky>
			</div>
			<div data-sticker use:draggable={{ rotate: 5 }} class="absolute top-28 left-36">
				<Sticky color="blush">in the meantime, read something →</Sticky>
			</div>
			<span class="absolute bottom-0 left-6"><Doodle name="dog" color="var(--crayon-orange)" size={5} rotate={-5} /></span>
		</div>
	</div>

	<p use:reveal class="mt-12">
		Until then, the <a class="link" href="/writing">writing</a> says more about me than this page would,
		or you can <a class="link" href="/contact">say hello</a>.
	</p>
</main>

<style>
	.page {
		position: relative;
		max-width: 34rem;
		padding: 2rem 1.8rem 2rem;
		border-radius: 4px;
		background:
			repeating-linear-gradient(transparent 0 1.95rem, rgb(47 111 228 / 0.16) 1.95rem 2rem),
			var(--color-card);
		box-shadow:
			0 0 0 1px var(--color-line),
			0 16px 34px -20px rgb(var(--shadow-rgb) / 0.3);
	}
	.todo {
		display: flex;
		align-items: center;
		gap: 0.8rem;
		min-height: 2.75rem;
		text-align: left;
	}
	.box {
		display: grid;
		place-items: center;
		flex: none;
		width: 1.5rem;
		height: 1.5rem;
		border: 2px solid var(--color-ink);
		border-radius: 4px;
		filter: url(#crayon);
	}
	.box svg {
		width: 1.6rem;
		height: 1.6rem;
		margin: -0.3rem -0.2rem 0 0;
		overflow: visible;
	}
	.box path {
		stroke: var(--crayon-green);
		stroke-width: 4;
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
		transition: stroke-dashoffset 250ms var(--ease-out);
	}
	.todo.done .box path {
		stroke-dashoffset: 0;
	}
	.text {
		font-size: 1.35rem;
		color: var(--color-ink);
		text-decoration: line-through transparent 2px;
		transition:
			color 200ms ease,
			text-decoration-color 200ms ease;
	}
	.todo.done .text {
		color: var(--color-faint);
		text-decoration-color: var(--crayon-red);
	}
	.todo:active .box {
		scale: 0.92;
	}
	@media (prefers-reduced-motion: reduce) {
		.box path {
			transition: none;
		}
	}
</style>
