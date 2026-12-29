<script lang="ts">
	import { reveal } from '#lib/actions/reveal.ts';
	import type { Project } from '#lib/content/types.ts';

	let { projects }: { projects: Project[] } = $props();
</script>

<div>
	<ul class="max-w-[40rem]">
		{#each projects as project, i (i)}
			<li use:reveal={i * 40}>
				<svelte:element
					this={project.url ? 'a' : 'div'}
					href={project.url || undefined}
					target={project.url ? '_blank' : undefined}
					rel={project.url ? 'noreferrer' : undefined}
					class="row"
				>
					<span class="name">{project.title}</span>
					<span class="what">{project.description}</span>
					<span class="label kind">{project.meta.toLowerCase()}{project.url ? ' ↗' : ''}</span>
				</svelte:element>
			</li>
		{/each}
	</ul>
</div>

<style>
	.row {
		display: grid;
		grid-template-columns: 1fr auto;
		grid-template-areas: 'name kind' 'what what';
		align-items: baseline;
		column-gap: 1rem;
		padding: 0.55rem 0;
	}
	@media (min-width: 34rem) {
		.row {
			grid-template-columns: 9rem 1fr auto;
			grid-template-areas: 'name what kind';
		}
	}
	.name {
		grid-area: name;
		font-weight: 500;
		color: var(--color-ink);
		transition: transform 200ms var(--ease-out);
	}
	.what {
		grid-area: what;
	}
	.kind {
		grid-area: kind;
		white-space: nowrap;
	}
	@media (hover: hover) and (pointer: fine) {
		a.row:hover .name {
			transform: translateX(3px);
		}
	}
</style>
