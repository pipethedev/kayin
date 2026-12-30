<script lang="ts">
	import { enhance } from '$app/forms';
	import Field from '#lib/components/admin/Field.svelte';
	import { callAction, type FieldDef } from '#lib/components/admin/fields.ts';
	import ListEditor from '#lib/components/admin/ListEditor.svelte';
	import type { Content } from '#lib/content/types.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	// The editor works on its own copy; `saved` is what is on disk.
	// svelte-ignore state_referenced_locally
	let content = $state<Content>(structuredClone(data.content));
	// svelte-ignore state_referenced_locally
	let saved = $state(JSON.stringify(data.content));

	const dirty = $derived(JSON.stringify(content) !== saved);

	let status = $state<'idle' | 'saving' | 'saved' | 'error'>('idle');
	let message = $state('');
	let timer: ReturnType<typeof setTimeout>;

	async function save() {
		if (!dirty || status === 'saving') return;
		status = 'saving';
		try {
			const body = new FormData();
			body.set('content', JSON.stringify(content));
			const result = await callAction<{ content: Content }>('save', body);
			content = result.content;
			saved = JSON.stringify(result.content);
			status = 'saved';
			clearTimeout(timer);
			timer = setTimeout(() => (status = 'idle'), 2200);
		} catch (e) {
			status = 'error';
			message = e instanceof Error ? e.message : 'Could not save.';
		}
	}

	let pw = $state({ busy: false, ok: true, message: '' });

	async function changePassword(event: SubmitEvent) {
		event.preventDefault();
		const form = event.currentTarget as HTMLFormElement;
		pw = { busy: true, ok: true, message: '' };
		try {
			await callAction('password', new FormData(form));
			form.reset();
			pw = { busy: false, ok: true, message: 'Password changed. Use the new one next time you sign in.' };
		} catch (e) {
			pw = { busy: false, ok: false, message: e instanceof Error ? e.message : 'Could not change it.' };
		}
	}

	function onkeydown(event: KeyboardEvent) {
		if ((event.metaKey || event.ctrlKey) && event.key === 's') {
			event.preventDefault();
			save();
		}
	}

	function onbeforeunload(event: BeforeUnloadEvent) {
		if (dirty) event.preventDefault();
	}

	const sections = [
		{ id: 'writing', label: 'Writing' },
		{ id: 'profile', label: 'Home page' },
		{ id: 'desk', label: 'Sticky notes' },
		{ id: 'notes', label: 'Money notes' },
		{ id: 'side', label: 'Stuff I’ve said' },
		{ id: 'pages', label: 'About & contact' },
		{ id: 'links', label: 'Links' },
		{ id: 'password', label: 'Password' }
	] as const;

	let tab = $state<(typeof sections)[number]['id']>('writing');

	// newest first, drafts included
	const posts = $derived([...data.content.writing.posts].sort((a, b) => b.date.localeCompare(a.date)));

	const profileFields: FieldDef[] = [
		{ key: 'name', label: 'Full name' },
		{ key: 'shortName', label: 'Short name' },
		{ key: 'tagline', label: 'Headline', hint: 'Crayon marks: *word* is highlighted, _word_ is underlined.', wide: true },
		{ key: 'email', label: 'Email' },
		{ key: 'location', label: 'City' },
		{ key: 'timezone', label: 'Timezone', hint: 'For the live clock, e.g. Africa/Lagos.' },
		{ key: 'accent', label: 'Pen colour', type: 'color' },
		{ key: 'photo', label: 'Photo', type: 'image', hint: 'Shown in the polaroid. Square crops best.' }
	];

	const colors = [
		{ value: 'sticky', label: 'Yellow' },
		{ value: 'blush', label: 'Pink' },
		{ value: 'sky', label: 'Blue' },
		{ value: 'mint', label: 'Green' }
	];

</script>

<svelte:head>
	<title>Edit site</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<svelte:window {onkeydown} {onbeforeunload} />

<div class="mx-auto w-full max-w-[60rem] px-5 pb-40 sm:px-8">
	<header class="flex items-center justify-between gap-4 py-6">
		<div class="flex items-center gap-3">
			<p class="font-medium text-ink">Site editor</p>
		</div>
		<div class="flex items-center gap-1 text-sm">
			<a href="/" target="_blank" class="rounded-full px-3 py-2 text-soft hover:text-ink">
				View site ↗
			</a>
			<form method="POST" action="?/logout" use:enhance>
				<button class="rounded-full px-3 py-2 text-soft hover:text-ink">Sign out</button>
			</form>
		</div>
	</header>

	<div class="gap-10 md:grid md:grid-cols-[11rem_1fr]">
		<!-- section picker: a scrolling strip on phones, a rail on desktop -->
		<nav
			aria-label="Sections"
			class="-mx-5 mb-6 flex gap-1 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:sticky md:top-6 md:mx-0 md:mb-0 md:flex-col md:self-start md:overflow-visible md:px-0"
		>
			{#each sections as section (section.id)}
				<button
					type="button"
					onclick={() => (tab = section.id)}
					aria-current={tab === section.id ? 'page' : undefined}
					class="tab h-10 shrink-0 rounded-full px-4 text-left text-sm font-medium whitespace-nowrap md:rounded-xl"
					class:active={tab === section.id}
				>
					{section.label}
				</button>
			{/each}
		</nav>

		<main class="min-w-0">
			{#if tab === 'writing'}
				<h1 class="text-[1.6rem] font-medium tracking-[-0.02em] text-ink">Writing</h1>
				<p class="mt-1 mb-7 text-soft">
					Everything you have written. Drafts are private until you publish them.
				</p>
				<form method="POST" action="?/newPost" use:enhance>
					<button class="press inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 font-medium text-paper">
						<svg viewBox="0 0 12 12" class="size-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 1v10M1 6h10" /></svg>
						New post
					</button>
				</form>

				<ul class="mt-6">
					{#each posts as post (post.id)}
						<li>
							<a href="/admin/write/{post.id}" class="postrow">
								<span class="min-w-0">
									<span class="block truncate font-medium text-ink">{post.title || 'Untitled'}</span>
									<span class="tabular text-sm text-muted">{post.date}</span>
								</span>
								<span class="chip" class:live={post.status === 'published'}>
									{post.status === 'published' ? 'Published' : 'Draft'}
								</span>
							</a>
						</li>
					{:else}
						<li class="py-6 text-soft">No posts yet. Start the first one.</li>
					{/each}
				</ul>
				<div class="mt-10">
					<Field field={{ key: 'intro', label: 'Line at the top of the Writing page', type: 'textarea' }} bind:value={content.writing.intro} />
				</div>
			{:else if tab === 'pages'}
				<h1 class="text-[1.6rem] font-medium tracking-[-0.02em] text-ink">About & contact</h1>
				<p class="mt-1 mb-7 text-soft">The About page is a placeholder for now. Change the note whenever you are ready.</p>
				<Field field={{ key: 'note', label: 'About: the handwritten note', type: 'textarea' }} bind:value={content.about.note} />
				<h2 class="mt-10 mb-3 text-[1.1rem] font-medium text-ink">About: the to-do list</h2>
				<ListEditor bind:items={content.about.todo} blank={() => ''} noun="item" />
				<div class="mt-10">
					<Field field={{ key: 'note', label: 'Contact: the line under “Say hello”', type: 'textarea' }} bind:value={content.contact.note} />
				</div>
			{:else if tab === 'profile'}
				<h1 class="text-[1.6rem] font-medium tracking-[-0.02em] text-ink">Profile</h1>
				<p class="mt-1 mb-7 text-soft">Her name, the headline and the basics.</p>
				<div class="grid gap-4 sm:grid-cols-2">
					{#each profileFields as field (field.key)}
						<Field {field} bind:value={content.profile[field.key as keyof Content['profile'] & string] as string} />
					{/each}
				</div>
				<h2 class="mt-10 mb-3 text-[1.1rem] font-medium text-ink">Intro paragraphs</h2>
				<ListEditor bind:items={content.profile.intro} blank={() => ''} noun="paragraph" />
			{:else if tab === 'desk'}
				<h1 class="text-[1.6rem] font-medium tracking-[-0.02em] text-ink">Desk notes</h1>
				<p class="mt-1 mb-7 text-soft">
					Sticky notes. The first one sits beside the hero figure on wide screens. Short lines look best.
				</p>
				<ListEditor
					bind:items={content.deskNotes}
					noun="note"
					title={(n) => n.text}
					blank={() => ({ text: '', color: 'sticky' as const })}
					fields={[
						{ key: 'text', label: 'Text' },
						{ key: 'color', label: 'Colour', type: 'select', options: colors }
					]}
				/>
			{:else if tab === 'notes'}
				<h1 class="text-[1.6rem] font-medium tracking-[-0.02em] text-ink">Money notes</h1>
				<p class="mt-1 mb-7 text-soft">The principles, plus the line that keeps compliance happy.</p>
				<ListEditor
					bind:items={content.principles}
					noun="principle"
					title={(p) => p.title}
					blank={() => ({ title: '', body: '' })}
					fields={[
						{ key: 'title', label: 'Principle', wide: true },
						{ key: 'body', label: 'A sentence or two', type: 'textarea' }
					]}
				/>
				<div class="mt-8">
					<Field field={{ key: 'disclaimer', label: 'Disclaimer', type: 'textarea' }} bind:value={content.disclaimer} />
				</div>
			{:else if tab === 'side'}
				<h1 class="text-[1.6rem] font-medium tracking-[-0.02em] text-ink">Stuff I’ve said</h1>
				<p class="mt-1 mb-7 text-soft">
					Tweets to feature on the home page. Paste what the tweet says and the link to it on X.
				</p>
				<ListEditor
					bind:items={content.said}
					noun="tweet"
					title={(t) => t.text || t.url}
					blank={() => ({ text: '', url: '' })}
					fields={[
						{ key: 'text', label: 'What it says', type: 'textarea' },
						{ key: 'url', label: 'Link to the post on X', type: 'url', wide: true }
					]}
				/>
			{:else if tab === 'password'}
				<h1 class="text-[1.6rem] font-medium tracking-[-0.02em] text-ink">Password</h1>
				<p class="mt-1 mb-7 text-soft">Change the password you sign in with. At least 10 characters.</p>
				<!-- 16px inputs so iOS does not zoom the page on focus -->
				<form class="grid max-w-[24rem] gap-4" onsubmit={changePassword}>
					{#each [['current', 'Current password', 'current-password'], ['next', 'New password', 'new-password'], ['confirm', 'New password, again', 'new-password']] as [name, label, hint] (name)}
						<label class="block">
							<span class="mb-1.5 block text-sm text-soft">{label}</span>
							<input type="password" {name} required autocomplete={hint as "current-password" | "new-password"} class="h-11 w-full rounded-xl border border-line bg-sheet px-3.5 text-base text-ink outline-none focus:border-ink" />
						</label>
					{/each}
					<p class="min-h-5 text-sm" class:text-stamp={!pw.ok} aria-live="polite">{pw.message}</p>
					<button disabled={pw.busy} class="press h-11 justify-self-start rounded-full bg-ink px-5 font-medium text-paper disabled:opacity-50">
						{pw.busy ? 'Saving…' : 'Change password'}
					</button>
				</form>
			{:else}
				<h1 class="text-[1.6rem] font-medium tracking-[-0.02em] text-ink">Links</h1>
				<p class="mt-1 mb-7 text-soft">Shown beside “Say hello” and in the contact section.</p>
				<ListEditor
					bind:items={content.links}
					noun="link"
					title={(l) => l.label}
					blank={() => ({ label: '', url: '' })}
					fields={[
						{ key: 'label', label: 'Label' },
						{ key: 'url', label: 'URL', type: 'url' }
					]}
				/>
			{/if}
		</main>
	</div>
</div>

<!-- save bar -->
<div
	class="savebar fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-40 flex items-center gap-4 rounded-full border border-line bg-sheet/90 py-1.5 pr-1.5 pl-5 backdrop-blur-md"
	class:show={dirty || status !== 'idle'}
	inert={!(dirty || status !== 'idle')}
>
	<p class="text-sm whitespace-nowrap" aria-live="polite">
		{#if status === 'error'}
			<span class="text-accent">{message}</span>
		{:else if status === 'saved' && !dirty}
			Saved. It’s live.
		{:else}
			Unsaved changes
		{/if}
	</p>
	<button
		type="button"
		onclick={save}
		disabled={!dirty || status === 'saving'}
		class="press h-10 rounded-full bg-ink px-5 text-sm font-medium text-paper disabled:opacity-50"
	>
		{status === 'saving' ? 'Saving…' : 'Save'}
	</button>
</div>

<style>
	.tab {
		color: var(--color-soft);
		transition:
			background-color 150ms ease,
			color 150ms ease;
	}
	.tab.active {
		background: var(--color-ink);
		color: var(--color-paper);
	}
	@media (hover: hover) and (pointer: fine) {
		.tab:not(.active):hover {
			background: rgb(28 27 24 / 0.05);
			color: var(--color-ink);
		}
	}

	.postrow {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		min-height: 3.75rem;
		padding: 0.6rem 0.75rem;
		margin: 0 -0.75rem;
		border-radius: 0.75rem;
		transition: background-color 120ms ease;
	}
	li + li .postrow {
		border-top: 1px solid var(--color-line);
		border-top-left-radius: 0;
		border-top-right-radius: 0;
	}
	.chip {
		flex: none;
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
	@media (hover: hover) and (pointer: fine) {
		.postrow:hover {
			background: rgb(var(--ink-rgb) / 0.05);
		}
	}

	.savebar {
		translate: -50% 0;
		opacity: 0;
		transform: translateY(12px) scale(0.98);
		box-shadow:
			0 1px 2px rgb(28 27 24 / 0.06),
			0 10px 30px -10px rgb(28 27 24 / 0.25);
		transition:
			opacity 200ms var(--ease-out),
			transform 200ms var(--ease-out);
	}
	.savebar.show {
		opacity: 1;
		transform: none;
		transition-duration: 250ms;
	}
	@media (prefers-reduced-motion: reduce) {
		.savebar {
			transform: none;
		}
	}
</style>
