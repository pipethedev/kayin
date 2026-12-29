<script lang="ts">
	import { reveal } from '#lib/actions/reveal.ts';

	interface PostMeta {
		title: string;
		slug: string;
		date: string;
		excerpt: string;
		minutes: number;
	}

	let { posts, fresh = true }: { posts: PostMeta[]; fresh?: boolean } = $props();

	const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
	const when = (date: string) => day.format(new Date(`${date}T00:00:00Z`));
</script>

{#if posts.length}
	<ul class="max-w-[42rem]">
		{#each posts as post, i (post.slug)}
			<li use:reveal={i * 50}>
				<a href="/writing/{post.slug}" class="post">
					<span class="meta label tabular">
						<time datetime={post.date}>{when(post.date)}</time>
						<span aria-hidden="true">·</span>
						{post.minutes} min
					</span>
					<span class="title font-display">
						<span class="words">{post.title}</span>
						{#if fresh && i === 0}<span class="new font-hand">new!</span>{/if}
					</span>
					{#if post.excerpt}<span class="excerpt">{post.excerpt}</span>{/if}
				</a>
			</li>
		{/each}
	</ul>
{:else}
	<p class="font-hand text-[1.2rem] text-body">Nothing here yet. The first one is being written.</p>
{/if}

<style>
	.post {
		display: grid;
		gap: 0.2rem;
		padding: 0.95rem 0;
		border-bottom: 1px dashed rgb(var(--ink-rgb) / 0.16);
	}
	li:first-child .post {
		padding-top: 0;
	}
	.title {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.6rem;
		font-size: 1.4rem;
		font-weight: 600;
		line-height: 1.2;
		letter-spacing: -0.015em;
		color: var(--color-ink);
	}
	/* a highlighter swipe that fills in behind the title */
	.words {
		background: linear-gradient(var(--crayon-yellow), var(--crayon-yellow)) no-repeat 0 85% / 0% 42%;
		transition: background-size 300ms var(--ease-out);
	}
	:global([data-theme='dark']) .words {
		background-image: linear-gradient(rgb(255 207 51 / 0.35), rgb(255 207 51 / 0.35));
	}
	.new {
		font-size: 1rem;
		font-weight: 400;
		letter-spacing: 0;
		color: var(--crayon-red);
		rotate: -6deg;
	}
	.excerpt {
		max-width: 34rem;
	}
	@media (hover: hover) and (pointer: fine) {
		.post:hover .words {
			background-size: 100% 42%;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.words {
			transition: none;
		}
	}
</style>
