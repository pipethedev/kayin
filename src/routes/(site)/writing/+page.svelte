<script lang="ts">
	import PageHead from '#lib/components/PageHead.svelte';
	import PostList from '#lib/components/PostList.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	// grouped by year, newest first
	const years = $derived.by(() => {
		const groups = new Map<string, typeof data.posts>();
		for (const post of data.posts) {
			const year = post.date.slice(0, 4);
			groups.set(year, [...(groups.get(year) ?? []), post]);
		}
		return [...groups.entries()];
	});
</script>

<svelte:head>
	<title>Writing · {data.content.profile.name}</title>
	<meta name="description" content={data.content.writing.intro} />
</svelte:head>

<main class="mx-auto w-full max-w-[72rem] px-6">
	<PageHead title="Writing" note={data.content.writing.intro} color="var(--crayon-pink)" doodle="heart" />

	{#if years.length}
		{#each years as [year, posts], i (year)}
			<section class="grid gap-x-10 gap-y-4 pb-14 lg:grid-cols-[15rem_1fr]">
				<h2 class="font-hand text-[1.9rem] leading-none text-faint lg:sticky lg:top-8 lg:self-start">
					{year}
				</h2>
				<PostList {posts} fresh={i === 0} />
			</section>
		{/each}
	{:else}
		<PostList posts={[]} />
	{/if}
</main>
