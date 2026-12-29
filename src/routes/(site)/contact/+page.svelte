<script lang="ts">
	import { reveal } from '#lib/actions/reveal.ts';
	import PageHead from '#lib/components/PageHead.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const profile = $derived(data.content.profile);

	let copied = $state(false);
	let timer: ReturnType<typeof setTimeout>;

	async function copy() {
		try {
			await navigator.clipboard.writeText(profile.email);
			copied = true;
			clearTimeout(timer);
			timer = setTimeout(() => (copied = false), 1800);
		} catch {
			window.location.href = `mailto:${profile.email}`;
		}
	}
</script>

<svelte:head>
	<title>Contact · {profile.name}</title>
	<meta name="description" content={data.content.contact.note} />
</svelte:head>

<main class="mx-auto w-full max-w-[72rem] px-6 pb-10">
	<PageHead title="Say hello" note={data.content.contact.note} color="var(--crayon-orange)" doodle="heart" />

	<!-- a postcard, addressed and stamped, waiting for a message -->
	<div use:reveal class="card">
		<span class="tape" style="top:-0.6rem; left:50%; margin-left:-2.2rem; rotate:-3deg"></span>

		<div class="message">
			<p class="font-hand text-[1.5rem] leading-[1.3] text-ink">
				Dear {profile.shortName},<br />
				<span class="text-faint">(your bit goes here)</span>
			</p>
			<a href="mailto:{profile.email}" class="write press">
				Write to me
				<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
					<path d="M3 8h10m0 0L9 4m4 4-4 4" />
				</svg>
			</a>
		</div>

		<div class="address">
			<span class="stamp" aria-hidden="true">
				<span class="sun"></span>
			</span>
			<p class="label">to</p>
			<p class="line">
				<a href="mailto:{profile.email}" class="font-display text-[1.25rem] font-semibold text-ink sm:text-[1.4rem]">
					{profile.email}
				</a>
			</p>
			<p class="line">
				<button type="button" onclick={copy} class="copy">
					<span class="swap" class:off={copied}>copy the address</span>
					<span class="swap done" class:off={!copied} aria-hidden={!copied}>copied. talk soon.</span>
				</button>
				<span class="sr-only" aria-live="polite">{copied ? 'Email address copied' : ''}</span>
			</p>
			<p class="line flex flex-wrap gap-x-5">
				{#each data.content.links as link (link.url)}
					<a class="link" href={link.url} target="_blank" rel="noreferrer">
						{link.label}<span class="ml-0.5 text-faint">↗</span>
					</a>
				{/each}
			</p>
		</div>
	</div>
</main>

<style>
	.card {
		position: relative;
		display: grid;
		max-width: 46rem;
		border-radius: 6px;
		background: var(--color-card);
		box-shadow:
			0 0 0 1px var(--color-line),
			0 2px 3px rgb(var(--shadow-rgb) / 0.04),
			0 24px 44px -24px rgb(var(--shadow-rgb) / 0.35);
	}
	.message,
	.address {
		padding: 1.75rem 1.6rem;
	}
	.message {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 2rem;
		min-height: 13rem;
	}
	.address {
		position: relative;
		border-top: 1px dashed rgb(var(--ink-rgb) / 0.2);
	}
	@media (min-width: 42rem) {
		.card {
			grid-template-columns: 1fr 1fr;
		}
		.address {
			border-top: 0;
			border-left: 1px dashed rgb(var(--ink-rgb) / 0.2);
			padding-top: 5.6rem;
		}
	}
	/* each address line sits on a ruled line, like the back of a postcard */
	.line {
		display: flex;
		align-items: center;
		min-height: 2.9rem;
		border-bottom: 1px solid rgb(var(--ink-rgb) / 0.16);
	}

	/* a perforated stamp with a small sunset on it */
	.stamp {
		position: absolute;
		top: 1.3rem;
		right: 1.4rem;
		display: grid;
		place-items: end center;
		width: 3.4rem;
		height: 4.1rem;
		padding: 0.3rem;
		background:
			linear-gradient(#1d6f7a, #58a79b 34%, #f3c969 62%, #f08a4b 76%, #7a2f3a 77%) content-box,
			#fff;
		rotate: 4deg;
		/* perforations: dots of the card colour biting into the white edge */
		outline: 5px dotted var(--color-card);
		outline-offset: -2.5px;
		box-shadow: 0 2px 5px rgb(var(--shadow-rgb) / 0.18);
	}
	.sun {
		width: 0.7rem;
		height: 0.7rem;
		margin-bottom: 0.72rem;
		border-radius: 999px;
		background: #fff3c4;
	}

	.write {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		align-self: flex-start;
		height: 2.75rem;
		padding: 0 1.1rem;
		border-radius: 999px;
		background: var(--color-ink);
		color: var(--color-page);
		font-weight: 600;
	}
	.write svg {
		width: 0.95rem;
		height: 0.95rem;
		transition: transform 200ms var(--ease-out);
	}
	@media (hover: hover) and (pointer: fine) {
		.write:hover svg {
			transform: translateX(3px);
		}
	}

	.copy {
		display: grid;
		min-height: 2.75rem;
		align-items: center;
		font-family: var(--font-hand);
		font-size: 1.2rem;
		color: var(--color-pen);
		text-align: left;
	}
	.swap {
		grid-area: 1 / 1;
		transition:
			opacity 200ms ease,
			filter 200ms ease,
			transform 200ms var(--ease-out);
	}
	.swap.done {
		color: var(--crayon-green);
	}
	.swap.off {
		opacity: 0;
		filter: blur(3px);
		transform: translateY(4px);
	}
	@media (prefers-reduced-motion: reduce) {
		.swap {
			transition: opacity 200ms ease;
		}
		.swap.off {
			filter: none;
			transform: none;
		}
	}
</style>
