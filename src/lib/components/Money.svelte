<script lang="ts">
	import { reveal } from '#lib/actions/reveal.ts';
	import type { Principle } from '#lib/content/types.ts';

	let { principles, disclaimer }: { principles: Principle[]; disclaimer: string } = $props();
</script>

<!-- a page from a ruled notebook: margin line, punch holes, everything on the rules -->
<div use:reveal class="page">
	<span class="tape" style="top:-0.6rem; right:3rem; rotate:4deg"></span>
	<span class="holes" aria-hidden="true"><i></i><i></i><i></i></span>
	<ol>
		{#each principles as principle, i (i)}
			<li>
				<span class="n">{i + 1}.</span>
				<p>
					<span class="font-medium text-ink">{principle.title}</span>
					{principle.body}
				</p>
			</li>
		{/each}
	</ol>
	<p class="small">{disclaimer}</p>
</div>

<style>
	.page {
		--rule: 1.75rem;
		position: relative;
		max-width: 40rem;
		padding: calc(var(--rule) * 1) 1.4rem calc(var(--rule) * 1) 4.1rem;
		border-radius: 4px;
		background:
			linear-gradient(90deg, transparent 3.1rem, rgb(232 72 63 / 0.45) 3.1rem 3.16rem, transparent 3.16rem),
			repeating-linear-gradient(
				transparent 0 calc(var(--rule) - 1px),
				rgb(47 111 228 / 0.2) calc(var(--rule) - 1px) var(--rule)
			),
			var(--color-card);
		box-shadow:
			0 0 0 1px var(--color-line),
			0 1px 2px rgb(var(--shadow-rgb) / 0.05),
			0 14px 30px -18px rgb(var(--shadow-rgb) / 0.25);
		line-height: var(--rule);
	}
	.holes {
		position: absolute;
		left: 1rem;
		top: 0;
		bottom: 0;
		display: flex;
		flex-direction: column;
		justify-content: space-around;
	}
	.holes i {
		width: 0.85rem;
		height: 0.85rem;
		border-radius: 999px;
		background: var(--color-page);
		box-shadow: inset 0 1px 2px rgb(var(--shadow-rgb) / 0.25);
	}
	li {
		display: grid;
		grid-template-columns: 1.6rem 1fr;
	}
	li + li {
		margin-top: var(--rule);
	}
	.n {
		font-family: var(--font-hand);
		font-size: 1.15rem;
		color: var(--crayon-red);
	}
	.small {
		margin-top: var(--rule);
		font-size: 0.85rem;
		color: var(--color-faint);
	}
</style>
