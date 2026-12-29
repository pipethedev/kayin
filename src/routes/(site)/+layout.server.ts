import { publishedPosts, readContent } from '#lib/server/content.ts';
import { readingTime } from '#lib/server/markdown.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async () => {
	const content = await readContent();
	// post bodies stay on the server; every page only needs the listing
	const posts = publishedPosts(content).map(({ title, slug, date, excerpt, body }) => ({
		title,
		slug,
		date,
		excerpt,
		minutes: readingTime(body)
	}));
	return { content: { ...content, writing: { intro: content.writing.intro } }, posts };
};
