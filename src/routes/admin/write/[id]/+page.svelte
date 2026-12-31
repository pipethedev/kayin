<script lang="ts">
	import { tick } from 'svelte';
	import { enhance } from '$app/forms';
	import { callAction } from '#lib/components/admin/fields.ts';
	import type { Post } from '#lib/content/types.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const path = $derived(`/admin/write/${data.post.id}`);

	// the editor works on its own copy; `saved` is what is on disk
	// svelte-ignore state_referenced_locally
	let post = $state<Post>({ ...data.post });
	// svelte-ignore state_referenced_locally
	let saved = $state(JSON.stringify(data.post));
	const dirty = $derived(JSON.stringify(post) !== saved);

	let phase = $state<'idle' | 'saving' | 'saved' | 'error'>('idle');
	let message = $state('');
	let area = $state<HTMLTextAreaElement>();

	const words = $derived(post.body.trim() ? post.body.trim().split(/\s+/).length : 0);
	const minutes = $derived(Math.max(1, Math.round(words / 220)));

	async function save(next?: Post['status']): Promise<boolean> {
		if (phase === 'saving') return false;
		phase = 'saving';
		try {
			const body = new FormData();
			const draft = { ...post, status: next ?? post.status };
			for (const key of ['title', 'slug', 'date', 'excerpt', 'image', 'body', 'status'] as const) {
				body.set(key, draft[key]);
			}
			const result = await callAction<{ post: Post }>('save', body, path);
			// keep whatever was typed while the request was in flight
			const typedSince = JSON.stringify(post) !== JSON.stringify({ ...draft, status: post.status });
			saved = JSON.stringify(result.post);
			if (!typedSince) post = { ...result.post };
			else post.status = result.post.status;
			phase = 'saved';
			return true;
		} catch (e) {
			phase = 'error';
			message = e instanceof Error ? e.message : 'Could not save.';
			return false;
		}
	}

	// drafts save themselves a moment after you stop typing. published posts never do:
	// a live post only changes when you press Update.
	let timer: ReturnType<typeof setTimeout>;
	$effect(() => {
		void JSON.stringify(post);
		clearTimeout(timer);
		if (dirty && post.status === 'draft' && phase !== 'saving') {
			timer = setTimeout(() => save(), 1500);
		}
		return () => clearTimeout(timer);
	});

	// ---- preview
	let previewing = $state(false);
	let html = $state('');

	async function togglePreview() {
		previewing = !previewing;
		if (!previewing) return;
		const body = new FormData();
		body.set('body', post.body);
		try {
			html = (await callAction<{ html: string }>('preview', body, path)).html;
		} catch {
			html = '<p>Could not build the preview.</p>';
		}
	}

	// ---- formatting toolbar: wraps the selection, or drops in a starter
	async function wrap(before: string, after = before, placeholder = 'text') {
		const el = area;
		if (!el) return;
		const { selectionStart: start, selectionEnd: end } = el;
		const chosen = post.body.slice(start, end) || placeholder;
		post.body = post.body.slice(0, start) + before + chosen + after + post.body.slice(end);
		await tick();
		el.focus();
		el.setSelectionRange(start + before.length, start + before.length + chosen.length);
	}

	async function line(prefix: string, placeholder: string) {
		const el = area;
		if (!el) return;
		const start = post.body.lastIndexOf('\n', el.selectionStart - 1) + 1;
		const rest = post.body.slice(start);
		// already a heading, quote or list item: leave it alone rather than stacking marks
		if (rest.startsWith(prefix)) {
			el.focus();
			return;
		}
		const empty = rest === '' || rest[0] === '\n';
		const insert = prefix + (empty ? placeholder : '');
		post.body = post.body.slice(0, start) + insert + rest;
		await tick();
		el.focus();
		el.setSelectionRange(start + prefix.length, start + insert.length);
	}

	let uploading = $state(false);
	async function upload(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;
		uploading = true;
		try {
			const body = new FormData();
			body.set('file', file);
			const { url } = await callAction<{ url: string }>('upload', body, path);
			const at = area?.selectionStart ?? post.body.length;
			const snippet = `\n\n![describe the image](${url})\n\n`;
			post.body = post.body.slice(0, at) + snippet + post.body.slice(at);
		} catch (e) {
			phase = 'error';
			message = e instanceof Error ? e.message : 'Upload failed.';
		} finally {
			uploading = false;
			input.value = '';
		}
	}

	// ---- the picture a shared link shows: her pick, else the first photo in the article
	const firstPhoto = $derived(/!\[[^\]]*\]\(\s*<?([^\s)>]+)/.exec(post.body)?.[1] ?? '');
	const shareSrc = $derived(post.image || firstPhoto || '/og.jpg');
	const shareNote = $derived(
		post.image
			? 'Using your featured image.'
			: firstPhoto
				? 'No featured image, so the first photo in the article is used.'
				: 'No photos yet, so the site’s own card is used.'
	);

	let featuring = $state(false);
	async function feature(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;
		featuring = true;
		try {
			const body = new FormData();
			body.set('file', file);
			post.image = (await callAction<{ url: string }>('upload', body, path)).url;
		} catch (e) {
			phase = 'error';
			message = e instanceof Error ? e.message : 'Upload failed.';
		} finally {
			featuring = false;
			input.value = '';
		}
	}

	function onkeydown(event: KeyboardEvent) {
		const mod = event.metaKey || event.ctrlKey;
		if (mod && event.key === 's') {
			event.preventDefault();
			save();
		} else if (mod && event.key === 'b') {
			event.preventDefault();
			wrap('**');
		} else if (mod && event.key === 'i') {
			event.preventDefault();
			wrap('*');
		}
	}

	function onbeforeunload(event: BeforeUnloadEvent) {
		if (dirty) event.preventDefault();
	}

	let confirming = $state(false);

	const tools = [
		{ label: 'Bold', glyph: 'B', run: () => wrap('**'), class: 'font-bold' },
		{ label: 'Italic', glyph: 'I', run: () => wrap('*'), class: 'italic' },
		{ label: 'Heading', glyph: 'H', run: () => line('## ', 'Heading'), class: 'font-semibold' },
		{ label: 'Quote', glyph: '”', run: () => line('> ', 'Quote'), class: 'text-lg leading-none' },
		{ label: 'List', glyph: '•', run: () => line('- ', 'Item'), class: '' },
		{ label: 'Link', glyph: '↗', run: () => wrap('[', '](https://)', 'link text'), class: '' }
	];
</script>

<svelte:head>
	<title>{post.title || 'New post'} · Editor</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<svelte:window {onkeydown} {onbeforeunload} />

<!-- the same crayon filter the site uses, so the preview looks like the real thing -->
<svg width="0" height="0" class="absolute" aria-hidden="true">
	<filter id="crayon" x="-15%" y="-15%" width="130%" height="130%">
		<feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="3" result="wobble" />
		<feDisplacementMap in="SourceGraphic" in2="wobble" scale="3.2" result="wobbly" />
		<feTurbulence type="fractalNoise" baseFrequency="1.15" numOctaves="2" seed="8" result="grain" />
		<feColorMatrix in="grain" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.7 1.5" result="gaps" />
		<feComposite in="wobbly" in2="gaps" operator="in" />
	</filter>
</svg>

<div class="mx-auto w-full max-w-[46rem] px-5 pb-32 sm:px-8">
	<!-- bar: where you are, what state the post is in, what you can do next -->
	<header class="bar sticky top-0 z-30 -mx-5 flex flex-wrap items-center gap-x-3 gap-y-2 px-5 py-3 sm:-mx-8 sm:px-8">
		<a href="/admin" class="mr-auto text-sm text-soft hover:text-ink">← All posts</a>

		<span class="chip" class:live={post.status === 'published'}>
			{post.status === 'published' ? 'Published' : 'Draft'}
		</span>
		<span class="w-[8.5rem] text-right text-sm text-muted" aria-live="polite">
			{#if phase === 'saving'}Saving…
			{:else if phase === 'error'}<span class="text-stamp">Not saved</span>
			{:else if dirty}{post.status === 'published' ? 'Unpublished changes' : 'Unsaved'}
			{:else}Saved{/if}
		</span>

		<button type="button" class="ghost" aria-pressed={previewing} onclick={togglePreview}>
			{previewing ? 'Back to writing' : 'Preview'}
		</button>
		{#if post.status === 'published'}
			<button type="button" class="solid press" disabled={!dirty || phase === 'saving'} onclick={() => save()}>
				Update
			</button>
		{:else}
			<button type="button" class="solid press" disabled={phase === 'saving'} onclick={() => save('published')}>
				Publish
			</button>
		{/if}
	</header>

	{#if phase === 'error'}
		<p class="mt-3 rounded-xl bg-stamp/10 px-4 py-3 text-sm text-stamp" role="alert">{message}</p>
	{/if}

	{#if previewing}
		<article class="mt-10">
			<p class="label">{post.date} · {minutes} min read</p>
			<h1 class="mt-3 font-display text-[2.2rem] leading-[1.08] font-semibold tracking-[-0.03em] text-ink sm:text-[3rem]">
				{post.title || 'Untitled'}
			</h1>
			{#if post.excerpt}<p class="mt-5 text-[1.15rem] leading-[1.55]">{post.excerpt}</p>{/if}
			<!-- rendered and cleaned on the server, exactly as the public page does it -->
			<div class="prose mt-10">{@html html}</div>
		</article>
	{:else}
		<!-- 16px and up on every field so iOS does not zoom the page on focus -->
		<input
			bind:value={post.title}
			placeholder="Title"
			aria-label="Title"
			class="mt-8 w-full bg-transparent font-display text-[2.1rem] leading-[1.1] font-semibold tracking-[-0.03em] text-ink outline-none placeholder:text-muted/60 sm:text-[2.7rem]"
		/>
		<input
			bind:value={post.excerpt}
			placeholder="One line that sums it up (shown in the list)"
			aria-label="Summary"
			class="mt-3 w-full bg-transparent text-[1.1rem] text-body outline-none placeholder:text-muted/70"
		/>

		<div class="tools mt-7 flex flex-wrap items-center gap-1">
			{#each tools as tool (tool.label)}
				<button
					type="button"
					class="tool {tool.class}"
					aria-label={tool.label}
					title={tool.label}
					onpointerdown={(e) => e.preventDefault()}
					onclick={tool.run}
				>
					{tool.glyph}
				</button>
			{/each}
			<label class="tool wide" class:busy={uploading}>
				{uploading ? 'Uploading…' : 'Image'}
				<input type="file" accept="image/*" class="sr-only" onchange={upload} disabled={uploading} />
			</label>
			<span class="tabular ml-auto text-sm text-muted">{words} {words === 1 ? 'word' : 'words'} · {minutes} min</span>
		</div>

		<textarea
			bind:this={area}
			bind:value={post.body}
			placeholder="Start writing. Markdown works: ## heading, **bold**, > quote, - list."
			aria-label="The post"
			spellcheck="true"
			class="body mt-3 w-full resize-none bg-transparent text-[1.08rem] leading-[1.75] text-ink outline-none placeholder:text-muted/70"
		></textarea>

		<section class="mt-10 rounded-2xl border border-line bg-sheet/60 px-5 py-5" aria-labelledby="share-title">
			<h2 id="share-title" class="text-sm font-medium text-ink">When you share the link</h2>
			<p class="mt-1 text-sm text-soft">This is roughly what WhatsApp, X and LinkedIn will show.</p>

			<div class="mt-4 grid items-start gap-5 sm:grid-cols-[minmax(0,19rem)_1fr]">
				<div class="card">
					<img src={shareSrc} alt="" class="shot" />
					<div class="px-3.5 py-3">
						<p class="truncate text-[0.72rem] tracking-wide text-muted uppercase">oyinkanbadejo.com</p>
						<p class="mt-0.5 line-clamp-2 text-[0.95rem] leading-snug font-semibold text-ink">{post.title || 'Untitled'}</p>
						{#if post.excerpt}<p class="mt-0.5 line-clamp-2 text-[0.82rem] leading-snug text-soft">{post.excerpt}</p>{/if}
					</div>
				</div>

				<div>
					<p class="text-sm text-body" aria-live="polite">{shareNote}</p>
					<div class="mt-3 flex flex-wrap items-center gap-2">
						<label class="ghost press pick" class:busy={featuring}>
							{featuring ? 'Uploading…' : post.image ? 'Change featured image' : 'Upload featured image'}
							<input type="file" accept="image/*" class="sr-only" onchange={feature} disabled={featuring} />
						</label>
						{#if post.image}
							<button type="button" class="px-2 text-sm text-soft hover:text-ink" onclick={() => (post.image = '')}>Remove</button>
						{/if}
					</div>
					<p class="mt-3 text-xs leading-relaxed text-muted">
						Optional. Wide photos work best; it is cropped to fit. Apps remember a preview for a while, so a changed
						image can take time to show on a link you already shared.
					</p>
				</div>
			</div>
		</section>

		<details class="mt-4 rounded-2xl border border-line bg-sheet/60 px-5 py-4">
			<summary class="cursor-pointer text-sm font-medium text-ink">Date and address</summary>
			<div class="mt-4 grid gap-4 sm:grid-cols-2">
				<label class="block">
					<span class="mb-1.5 block text-sm text-soft">Date</span>
					<input type="date" bind:value={post.date} class="field" />
				</label>
				<label class="block">
					<span class="mb-1.5 block text-sm text-soft">Address</span>
					<input bind:value={post.slug} placeholder="made from the title" class="field font-mono" />
					<span class="mt-1.5 block text-xs text-muted">/writing/{post.slug || '…'}</span>
				</label>
			</div>
		</details>

		<div class="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm">
			{#if post.status === 'published'}
				<span class="flex items-center gap-4">
					<a class="link" href="/writing/{post.slug}" target="_blank">View it live ↗</a>
					<button type="button" class="text-soft hover:text-ink" onclick={() => save('draft')}>Unpublish</button>
				</span>
			{:else}
				<span class="text-muted">Drafts save themselves. Nobody sees this until you publish.</span>
			{/if}

			{#if confirming}
				<form method="POST" action="?/delete" use:enhance class="flex items-center gap-3">
					<span class="text-soft">Delete for good?</span>
					<button class="font-medium text-stamp">Yes, delete</button>
					<button type="button" class="text-soft" onclick={() => (confirming = false)}>Keep it</button>
				</form>
			{:else}
				<button type="button" class="text-muted hover:text-stamp" onclick={() => (confirming = true)}>Delete post</button>
			{/if}
		</div>
	{/if}
</div>

<style>
	.bar {
		background: color-mix(in srgb, var(--color-page) 88%, transparent);
		backdrop-filter: blur(10px);
		border-bottom: 1px solid var(--color-line);
	}
	.chip {
		padding: 0.15rem 0.6rem;
		border-radius: 999px;
		font-size: 0.78rem;
		font-weight: 600;
		background: rgb(var(--ink-rgb) / 0.08);
		color: var(--color-body);
	}
	.chip.live {
		background: color-mix(in srgb, var(--crayon-green) 22%, transparent);
		color: var(--color-ink);
	}
	.ghost,
	.solid {
		height: 2.4rem;
		padding: 0 0.95rem;
		border-radius: 999px;
		font-size: 0.9rem;
		font-weight: 600;
	}
	.ghost {
		color: var(--color-ink);
		box-shadow: inset 0 0 0 1px var(--color-line);
	}
	.solid {
		background: var(--color-ink);
		color: var(--color-page);
	}
	.solid:disabled {
		opacity: 0.4;
	}

	.card {
		overflow: hidden;
		border-radius: 0.9rem;
		border: 1px solid var(--color-line);
		background: var(--color-card);
	}
	.shot {
		display: block;
		width: 100%;
		aspect-ratio: 1200 / 630;
		object-fit: cover;
		background: rgb(var(--ink-rgb) / 0.06);
	}
	.pick {
		display: inline-grid;
		place-items: center;
		cursor: pointer;
	}
	.pick.busy {
		opacity: 0.6;
	}

	.tool {
		display: grid;
		place-items: center;
		min-width: 2.5rem;
		height: 2.5rem;
		border-radius: 8px;
		color: var(--color-ink);
		cursor: pointer;
		transition: background-color 120ms ease;
	}
	.tool.wide {
		padding: 0 0.8rem;
		font-size: 0.9rem;
		font-weight: 500;
	}
	.tool.busy {
		opacity: 0.6;
	}
	.tool:active {
		background: rgb(var(--ink-rgb) / 0.12);
	}
	@media (hover: hover) and (pointer: fine) {
		.tool:hover,
		.ghost:hover {
			background: rgb(var(--ink-rgb) / 0.06);
		}
	}

	/* the writing area grows with the text instead of scrolling inside itself */
	.body {
		min-height: 55vh;
		field-sizing: content;
	}
	.field {
		width: 100%;
		height: 2.75rem;
		padding: 0 0.85rem;
		border-radius: 0.75rem;
		border: 1px solid var(--color-line);
		background: var(--color-card);
		color: var(--color-ink);
		font-size: 1rem;
		outline: none;
	}
	.field:focus {
		border-color: var(--color-ink);
	}
</style>
