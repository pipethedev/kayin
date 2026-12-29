<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let busy = $state(false);
</script>

<svelte:head>
	<title>Sign in</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main class="grid min-h-dvh place-items-center px-6">
	<form
		method="POST"
		class="w-full max-w-[20rem]"
		use:enhance={() => {
			busy = true;
			return async ({ update }) => {
				await update();
				busy = false;
			};
		}}
	>
		<h1 class="text-[1.6rem] font-medium tracking-[-0.02em] text-ink">Welcome back.</h1>
		<p class="mt-1 text-soft">One password and you’re in.</p>

		{#if !data.configured}
			<p class="mt-6 rounded-xl bg-sticky/60 p-3 text-sm leading-normal">
				No password is set yet. Add <code class="font-mono text-xs">ADMIN_PASSWORD</code> to the
				<code class="font-mono text-xs">.env</code> file and restart.
			</p>
		{/if}

		<label class="mt-8 block">
			<span class="sr-only">Password</span>
			<!-- 16px text keeps iOS from zooming the page on focus -->
			<input
				type="password"
				name="password"
				required
				autocomplete="current-password"
				placeholder="Password"
				class="h-12 w-full rounded-xl border border-line bg-sheet px-4 text-base text-ink outline-none placeholder:text-muted focus:border-ink"
			/>
		</label>

		<p class="mt-2 min-h-5 text-sm text-stamp" aria-live="polite">{form?.message ?? ''}</p>

		<button
			disabled={busy}
			class="press mt-2 h-12 w-full rounded-full bg-ink font-medium text-paper disabled:opacity-60"
		>
			{busy ? 'Checking…' : 'Sign in'}
		</button>

		<a href="/" class="mt-6 inline-block text-sm text-muted hover:text-ink">← Back to the site</a>
	</form>
</main>
