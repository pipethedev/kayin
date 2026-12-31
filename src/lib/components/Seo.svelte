<script lang="ts">
	import { page } from '$app/state';

	interface Props {
		/** The browser tab's title. */
		title: string;
		/** The headline a shared link shows, when it should differ from the tab's title. */
		heading?: string;
		description: string;
		/** Path or full address of the picture a shared link shows. */
		image?: string;
		type?: 'website' | 'article';
		/** YYYY-MM-DD, for articles. */
		published?: string;
	}

	let { title, heading, description, image = '/og.jpg', type = 'website', published }: Props = $props();

	const site = $derived(page.data.content?.profile?.name ?? '');
	// one address per page, whichever of the site's domains it was opened on
	const origin = $derived(page.url.origin.replace('://www.', '://'));
	const url = $derived(origin + (page.url.pathname === '/' ? '/' : page.url.pathname.replace(/\/$/, '')));
	const picture = $derived(image.startsWith('/') ? origin + image : image);
	const sized = $derived(image.startsWith('/og'));
	const summary = $derived(description.replace(/\s+/g, ' ').trim().slice(0, 200));

	// her X handle, read from her own links
	const handle = $derived.by(() => {
		const links: { url: string }[] = page.data.content?.links ?? [];
		for (const link of links) {
			const match = /^https?:\/\/(?:www\.)?(?:x|twitter)\.com\/([A-Za-z0-9_]{1,15})\/?$/.exec(link.url);
			if (match) return `@${match[1]}`;
		}
		return '';
	});
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={summary} />
	<link rel="canonical" href={url} />

	<meta property="og:site_name" content={site} />
	<meta property="og:type" content={type} />
	<meta property="og:title" content={heading ?? title} />
	<meta property="og:description" content={summary} />
	<meta property="og:url" content={url} />
	<meta property="og:image" content={picture} />
	<meta property="og:image:alt" content={heading ?? title} />
	{#if sized}
		<meta property="og:image:type" content="image/jpeg" />
		<meta property="og:image:width" content="1200" />
		<meta property="og:image:height" content="630" />
	{/if}
	{#if type === 'article' && published}
		<meta property="article:published_time" content="{published}T00:00:00Z" />
		<meta property="article:author" content={site} />
	{/if}

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={heading ?? title} />
	<meta name="twitter:description" content={summary} />
	<meta name="twitter:image" content={picture} />
	<meta name="twitter:image:alt" content={heading ?? title} />
	{#if handle}
		<meta name="twitter:site" content={handle} />
		<meta name="twitter:creator" content={handle} />
	{/if}
</svelte:head>
