<script lang="ts">
	import { onMount } from 'svelte';
	import { reveal } from '#lib/actions/reveal.ts';
	import Lightbox from '#lib/components/Lightbox.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import Doodle from '#lib/components/Doodle.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const post = $derived(data.post);

	const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

	// a crayon line along the top that fills as you read
	let progress = $state(0);
	onMount(() => {
		let queued = false;
		const update = () => {
			queued = false;
			const room = document.documentElement.scrollHeight - window.innerHeight;
			progress = room > 0 ? Math.min(1, window.scrollY / room) : 0;
		};
		const onScroll = () => {
			if (queued) return;
			queued = true;
			requestAnimationFrame(update);
		};
		update();
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => window.removeEventListener('scroll', onScroll);
	});
</script>

<Seo
	title="{post.title} · {data.content.profile.name}"
	heading={post.title}
	description={post.excerpt || post.title}
	image={post.share}
	type="article"
	published={post.date}
/>

<div class="reading" aria-hidden="true"><span style="transform:scaleX({progress})"></span></div>

<main class="mx-auto w-full max-w-[72rem] px-6 pt-12 sm:pt-16">
	<article class="mx-auto max-w-[40rem]">
		<a href="/writing" class="back label">← all writing</a>

		<header use:reveal class="mt-8">
			<p class="label tabular">
				<time datetime={post.date}>{day.format(new Date(`${post.date}T00:00:00Z`))}</time>
				· {post.minutes} min read
			</p>
			<h1 class="mt-3 text-[2.2rem] leading-[1.08] font-semibold tracking-[-0.03em] text-ink sm:text-[3rem]">
				{post.title}
			</h1>
			{#if post.excerpt}
				<p class="mt-5 text-[1.15rem] leading-[1.55]">{post.excerpt}</p>
			{/if}
		</header>

		<!-- the post body is Markdown, rendered and cleaned on the server -->
		<!-- keyed, so the photos are found again when moving from one post to the next -->
		{#key post.html}
			<Lightbox>
				<div use:reveal={120} class="prose mt-10">{@html post.html}</div>
			</Lightbox>
		{/key}

		<p class="mt-12 flex items-center gap-3 font-hand text-[1.25rem] text-body">
			<Doodle name="dog" color="var(--crayon-orange)" size={2.6} rotate={-6} />
			thanks for reading.
		</p>

		<nav aria-label="More writing" class="mt-10 grid gap-3 border-t border-dashed border-ink/15 pt-6 sm:grid-cols-2">
			{#if data.older}
				<a href="/writing/{data.older.slug}" class="near">
					<span class="label">← older</span>
					<span class="font-display font-semibold text-ink">{data.older.title}</span>
				</a>
			{:else}
				<span></span>
			{/if}
			{#if data.newer}
				<a href="/writing/{data.newer.slug}" class="near sm:text-right">
					<span class="label">newer →</span>
					<span class="font-display font-semibold text-ink">{data.newer.title}</span>
				</a>
			{/if}
		</nav>
	</article>
</main>

<style>
	.reading {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 60;
		height: 5px;
		filter: url(#crayon);
		pointer-events: none;
	}
	.reading span {
		display: block;
		height: 100%;
		background: var(--crayon-pink);
		transform-origin: left;
	}

	.back {
		transition: color 150ms ease;
	}
	.near {
		display: grid;
		gap: 0.15rem;
	}
	@media (hover: hover) and (pointer: fine) {
		.back:hover {
			color: var(--color-ink);
		}
		.near:hover .font-display {
			text-decoration: underline;
			text-decoration-color: var(--crayon-pink);
			text-decoration-thickness: 2px;
			text-underline-offset: 4px;
		}
	}
</style>
