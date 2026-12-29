<script lang="ts">
	import Calculator from '#lib/components/Calculator.svelte';
	import Cfa from '#lib/components/Cfa.svelte';
	import GutCheck from '#lib/components/GutCheck.svelte';
	import Hero from '#lib/components/Hero.svelte';
	import Money from '#lib/components/Money.svelte';
	import Proofs from '#lib/components/Proofs.svelte';
	import Route from '#lib/components/Route.svelte';
	import Section from '#lib/components/Section.svelte';
	import Side from '#lib/components/Side.svelte';
	import PostList from '#lib/components/PostList.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const content = $derived(data.content);
	const plain = $derived(content.profile.tagline.replace(/[*_]/g, ''));
	const description = $derived(content.profile.intro[0] ?? plain);

	// sunset, left to right
	const teal = 'var(--crayon-blue)';
	const sea = 'var(--crayon-green)';
	const gold = 'var(--crayon-yellow)';
	const coral = 'var(--crayon-orange)';
	const red = 'var(--crayon-red)';
</script>

<svelte:head>
	<title>{content.profile.name}</title>
	<meta name="description" content={description} />
	<meta property="og:title" content={content.profile.name} />
	<meta property="og:description" content={plain} />
	<meta property="og:type" content="website" />
</svelte:head>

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
			id="cfa"
			title="The CFA"
			note="Three exams, taken one at a time, around a full-time job."
			dot={sea}
			doodle="crown"
		>
			<Cfa cfa={content.cfa} />
		</Section>

		<Route from="wheat" to="anchor" />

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

		<Route from="anchor" to="compass" />

		<Section id="money" title="What I believe" note="The short version, in words." dot={coral} doodle="star">
			<Money principles={content.principles} disclaimer={content.disclaimer} />
		</Section>

		<Route from="compass" to="palm" />

		<Section id="side" title="On the side" note="Products, panels, the occasional consult." dot={red} doodle="spiral">
			<Side projects={content.projects} />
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


