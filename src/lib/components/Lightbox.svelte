<script lang="ts">
	import { tick, type Snippet } from 'svelte';

	// Wraps an article. Any photo inside it can be opened large: it grows out of
	// its place on the page and settles back into it when closed.
	let { children }: { children: Snippet } = $props();

	let root = $state<HTMLElement>();
	let photos = $state<HTMLImageElement[]>([]);
	let index = $state(-1);
	let view = $state({ w: 0, h: 0 });
	let big = $state<HTMLImageElement>();
	let shade = $state<HTMLElement>();
	let closer = $state<HTMLButtonElement>();
	let closing = false;

	const current = $derived(index >= 0 ? photos[index] : undefined);
	// the editor's placeholder is not a caption
	const caption = $derived.by(() => {
		const alt = current?.alt.trim() ?? '';
		return alt && alt.toLowerCase() !== 'describe the image' ? alt : '';
	});

	// where the large photo sits: as big as the screen allows, never stretched past its own pixels
	const box = $derived.by(() => {
		if (!current || !view.w) return { left: 0, top: 0, width: 0, height: 0 };
		const pad = view.w < 640 ? 12 : 48;
		const foot = caption || photos.length > 1 ? 56 : 0;
		const ratio = current.naturalWidth / current.naturalHeight || 1.5;
		const shown = current.getBoundingClientRect().width;
		const width = Math.min(view.w - pad * 2, (view.h - pad * 2 - foot) * ratio, Math.max(current.naturalWidth, shown));
		const height = width / ratio;
		return { left: (view.w - width) / 2, top: (view.h - foot - height) / 2, width, height };
	});

	const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const EASE = 'cubic-bezier(0.23, 1, 0.32, 1)';

	/** The transform that lays the large photo exactly over the small one. */
	function over(photo: HTMLImageElement): string | null {
		const from = photo.getBoundingClientRect();
		if (from.bottom < 0 || from.top > window.innerHeight) return null; // scrolled out of sight
		return `translate(${from.left - box.left}px, ${from.top - box.top}px) scale(${from.width / box.width}, ${from.height / box.height})`;
	}

	$effect(() => {
		if (!root) return;
		const found = [...root.querySelectorAll<HTMLImageElement>('img')];
		for (const photo of found) {
			photo.tabIndex = 0;
			photo.setAttribute('role', 'button');
			photo.setAttribute('aria-label', `View larger${photo.alt ? `: ${photo.alt}` : ''}`);
			photo.classList.add('zoomable');
		}
		photos = found;
	});

	async function open(at: number) {
		if (index >= 0 || at < 0) return;
		view = { w: window.innerWidth, h: window.innerHeight };
		index = at;
		await tick();
		const photo = photos[at];
		const start = over(photo);
		photo.style.visibility = 'hidden';
		closer?.focus({ preventScroll: true });
		shade?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
		if (calm() || !start) big?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' });
		else big?.animate([{ transform: start }, { transform: 'none' }], { duration: 340, easing: EASE });
	}

	async function close() {
		const photo = current;
		if (!photo || closing) return;
		closing = true;
		const end = over(photo);
		const fade = { duration: 200, easing: 'ease-out', fill: 'forwards' as const };
		const moves = [shade?.animate([{ opacity: 1 }, { opacity: 0 }], fade)];
		if (calm() || !end) moves.push(big?.animate([{ opacity: 1 }, { opacity: 0 }], fade));
		else moves.push(big?.animate([{ transform: 'none' }, { transform: end }], { duration: 260, easing: EASE, fill: 'forwards' }));
		await Promise.allSettled(moves.map((move) => move?.finished));
		photo.style.visibility = '';
		index = -1;
		closing = false;
		photo.focus({ preventScroll: true });
	}

	function step(by: number) {
		if (index < 0 || photos.length < 2 || closing) return;
		photos[index].style.visibility = '';
		index = (index + by + photos.length) % photos.length;
		photos[index].style.visibility = 'hidden';
	}

	function onclick(event: MouseEvent) {
		const at = photos.indexOf(event.target as HTMLImageElement);
		if (at >= 0) open(at);
	}

	function onkey(event: KeyboardEvent) {
		if (event.key !== 'Enter' && event.key !== ' ') return;
		const at = photos.indexOf(event.target as HTMLImageElement);
		if (at < 0) return;
		event.preventDefault();
		open(at);
	}

	function onwindowkey(event: KeyboardEvent) {
		if (index < 0) return;
		if (event.key === 'Escape') close();
		else if (event.key === 'ArrowRight') step(1);
		else if (event.key === 'ArrowLeft') step(-1);
		else if (event.key === 'Tab') {
			// only the buttons in here can take focus while it is open
			const stops = [...(shade?.querySelectorAll<HTMLElement>('button') ?? [])];
			if (!stops.length) return;
			const at = stops.indexOf(document.activeElement as HTMLElement);
			event.preventDefault();
			stops[(at + (event.shiftKey ? -1 : 1) + stops.length) % stops.length].focus();
		}
	}
</script>

<svelte:window
	onkeydown={onwindowkey}
	onscroll={() => index >= 0 && close()}
	onresize={() => index >= 0 && (view = { w: window.innerWidth, h: window.innerHeight })}
/>

<!-- svelte-ignore a11y_no_static_element_interactions, a11y_click_events_have_key_events -->
<div bind:this={root} class="contents" {onclick} onkeydown={onkey}>
	{@render children()}
</div>

{#if current}
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
	<div bind:this={shade} class="shade" role="dialog" tabindex="-1" aria-modal="true" aria-label={caption || 'Photo'} onclick={close}>
		<button bind:this={closer} type="button" class="round close" aria-label="Close">
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
		</button>

		<img
			bind:this={big}
			src={current.currentSrc || current.src}
			alt={current.alt}
			class="big"
			style="left:{box.left}px;top:{box.top}px;width:{box.width}px;height:{box.height}px"
		/>

		{#if caption || photos.length > 1}
			<div class="foot">
				{#if photos.length > 1}
					<button type="button" class="round" aria-label="Previous photo" onclick={(e) => (e.stopPropagation(), step(-1))}>
						<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6l-6 6 6 6" /></svg>
					</button>
				{/if}
				<p class="note">
					{#if caption}<span class="words">{caption}</span>{/if}
					{#if photos.length > 1}<span class="count tabular">{index + 1} / {photos.length}</span>{/if}
				</p>
				{#if photos.length > 1}
					<button type="button" class="round" aria-label="Next photo" onclick={(e) => (e.stopPropagation(), step(1))}>
						<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 6l6 6-6 6" /></svg>
					</button>
				{/if}
			</div>
		{/if}
	</div>
{/if}

<style>
	:global(.zoomable) {
		cursor: zoom-in;
	}
	.shade {
		position: fixed;
		inset: 0;
		z-index: 80;
		background: color-mix(in srgb, var(--color-page) 94%, transparent);
		backdrop-filter: blur(14px);
		cursor: zoom-out;
	}
	.big {
		position: fixed;
		max-width: none;
		border-radius: 8px;
		transform-origin: 0 0;
		will-change: transform;
		box-shadow:
			0 0 0 1px var(--color-line),
			0 30px 70px -30px rgb(var(--shadow-rgb) / 0.55);
	}
	.foot {
		position: fixed;
		left: 0;
		right: 0;
		bottom: max(0.75rem, env(safe-area-inset-bottom));
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.75rem;
		padding: 0 0.75rem;
	}
	.note {
		display: flex;
		align-items: baseline;
		gap: 0.75rem;
		min-width: 0;
		font-size: 0.95rem;
		color: var(--color-body);
	}
	.words {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.count {
		flex: none;
		font-size: 0.85rem;
		color: var(--color-faint);
	}
	.round {
		flex: none;
		display: grid;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		border-radius: 999px;
		color: var(--color-ink);
		background: var(--color-card);
		box-shadow: 0 0 0 1px var(--color-line);
		cursor: pointer;
		transition: transform 140ms ease-out;
	}
	.round:active {
		transform: scale(0.94);
	}
	.round svg {
		width: 1.15rem;
		height: 1.15rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.close {
		position: fixed;
		top: max(0.9rem, env(safe-area-inset-top));
		right: 0.9rem;
		z-index: 1;
	}
	@media (prefers-reduced-motion: reduce) {
		.round {
			transition: none;
		}
	}
</style>
