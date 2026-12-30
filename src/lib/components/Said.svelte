<script lang="ts">
	import { reveal } from '#lib/actions/reveal.ts';
	import type { Said } from '#lib/content/types.ts';

	let { said }: { said: Said[] } = $props();

	// index cards pinned up, each in its own crayon
	const crayons = ['red', 'blue', 'yellow', 'green', 'pink', 'orange'];
	const safe = (url: string) => (/^https?:\/\//.test(url) ? url : undefined);
</script>

<ul class="grid max-w-[46rem] gap-3 sm:grid-cols-2">
	{#each said as item, i (i)}
		<li use:reveal={i * 50} class:wide={i === 0 && said.length % 2 === 1}>
			<svelte:element
				this={safe(item.url) ? 'a' : 'div'}
				href={safe(item.url)}
				target={safe(item.url) ? '_blank' : undefined}
				rel={safe(item.url) ? 'noreferrer' : undefined}
				class="card"
				style="--c:var(--crayon-{crayons[i % crayons.length]})"
			>
				<span class="mark" aria-hidden="true">“</span>
				{#if item.text}
					<span class="text">{item.text}</span>
				{:else}
					<span class="text empty">Number {i + 1} lives on X.</span>
				{/if}
				{#if safe(item.url)}
					<span class="go">read it on X <span aria-hidden="true">↗</span></span>
				{/if}
			</svelte:element>
		</li>
	{/each}
</ul>

<style>
	@media (min-width: 40rem) {
		.wide {
			grid-column: span 2;
		}
	}
	.card {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 0.9rem;
		height: 100%;
		padding: 1.5rem 1.2rem 1.1rem 1.35rem;
		border-radius: 10px;
		background: var(--color-card);
		box-shadow:
			0 0 0 1px var(--color-line),
			0 1px 2px rgb(var(--shadow-rgb) / 0.03);
		transition:
			translate 200ms var(--ease-out),
			box-shadow 200ms var(--ease-out);
	}
	/* a crayon stripe down the edge, like the ruled line on an index card */
	.card::before {
		content: '';
		position: absolute;
		left: 0;
		top: 0.9rem;
		bottom: 0.9rem;
		width: 4px;
		border-radius: 3px;
		background: var(--c);
		filter: url(#crayon);
	}
	.mark {
		position: absolute;
		top: 0.15rem;
		right: 0.9rem;
		font-family: var(--font-display);
		font-size: 3.2rem;
		line-height: 1;
		color: var(--c);
		opacity: 0.55;
	}
	.text {
		flex: 1;
		padding-right: 1.6rem;
		font-family: var(--font-display);
		font-size: 1.12rem;
		font-weight: 500;
		line-height: 1.42;
		letter-spacing: -0.01em;
		color: var(--color-ink);
		white-space: pre-line;
	}
	.text.empty {
		font-family: var(--font-hand);
		font-weight: 400;
		font-size: 1.3rem;
		color: var(--color-body);
	}
	.go {
		font-size: 0.85rem;
		font-weight: 600;
		color: var(--color-body);
		transition: color 150ms ease;
	}
	.go span {
		display: inline-block;
		transition: transform 200ms var(--ease-out);
	}
	a.card:active {
		translate: 0 1px;
	}
	@media (hover: hover) and (pointer: fine) {
		a.card:hover {
			translate: 0 -3px;
			box-shadow:
				0 0 0 1px var(--color-line),
				0 14px 26px -16px rgb(var(--shadow-rgb) / 0.35);
		}
		a.card:hover .go {
			color: var(--color-ink);
		}
		a.card:hover .go span {
			transform: translate(2px, -2px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.card,
		.go span {
			transition: none;
		}
	}
</style>
