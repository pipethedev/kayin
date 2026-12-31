<script lang="ts">
	import Calculator from '#lib/components/Calculator.svelte';
	import GutCheck from '#lib/components/GutCheck.svelte';
	import Hero from '#lib/components/Hero.svelte';
	import Money from '#lib/components/Money.svelte';
	import Proofs from '#lib/components/Proofs.svelte';
	import Route from '#lib/components/Route.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import Section from '#lib/components/Section.svelte';
	import Said from '#lib/components/Said.svelte';
	import PostList from '#lib/components/PostList.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const content = $derived(data.content);
	const plain = $derived(content.profile.tagline.replace(/[*_]/g, ''));
	// her headline first, then the opening line of her intro
	const description = $derived([plain, content.profile.intro[0] ?? ''].join(' '));

	// sunset, left to right
	const teal = 'var(--crayon-blue)';
	const gold = 'var(--crayon-yellow)';
	const coral = 'var(--crayon-orange)';
	const red = 'var(--crayon-red)';
</script>

<Seo title={content.profile.name} {description} />

	<main class="space-y-14 sm:space-y-16">
		<Hero profile={content.profile} links={content.links} notes={content.deskNotes} />

		<Route from="compass" to="anchor" />

		<Section
			id="writing"
			title="Writing"
			note="The main thing here. I write to think."
			dot="var(--crayon-pink)"
			doodle="heart"
		>
			<PostList posts={data.posts.slice(0, 3)} />
			<a class="more" href="/writing">All writing <span aria-hidden="true">→</span></a>
		</Section>

		<Route from="anchor" to="wheat" />

		<Section
			id="maths"
			title="Maths I live by"
			note="The treasure is in the maths. These are the numbers that changed how I handle money. Play with them."
			dot={gold}
			doodle="naira"
		>
			<Proofs />
			<div class="mt-12">
				<GutCheck />
			</div>
			<div class="mt-12">
				<Calculator />
			</div>
		</Section>

		<Route from="wheat" to="compass" />

		<Section id="money" title="What I believe" note="The short version, in words." dot={coral} doodle="star">
			<Money principles={content.principles} disclaimer={content.disclaimer} />
		</Section>

		<Route from="compass" to="palm" />

		<Section id="said" title="Stuff I’ve said" note="Out loud, on the internet. Tap one to read it on X." dot={red} doodle="spiral">
			<Said said={content.said} />
		</Section>

	</main>

<style>
	.more {
		display: inline-block;
		margin-top: 1.25rem;
		font-weight: 500;
		color: var(--color-ink);
	}
	.more span {
		display: inline-block;
		transition: transform 200ms var(--ease-out);
	}
	@media (hover: hover) and (pointer: fine) {
		.more:hover span {
			transform: translateX(4px);
		}
	}
</style>


