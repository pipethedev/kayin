import { error } from '@sveltejs/kit';
import { publishedPosts, readContent } from '#lib/server/content.ts';
import { readingTime, renderMarkdown } from '#lib/server/markdown.ts';
import { shareImage } from '#lib/server/share.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const posts = publishedPosts(await readContent());
	const index = posts.findIndex((post) => post.slug === params.slug);
	// drafts are not in this list, so they 404 like anything else that is not there
	if (index === -1) error(404, 'Not found');

	const post = posts[index];
	const html = renderMarkdown(post.body);
	const link = (p?: (typeof posts)[number]) => (p ? { title: p.title, slug: p.slug } : null);
	return {
		post: {
			title: post.title,
			date: post.date,
			excerpt: post.excerpt,
			minutes: readingTime(post.body),
			html,
			share: shareImage(post.image, html)
		},
		newer: link(posts[index - 1]),
		older: link(posts[index + 1])
	};
};
