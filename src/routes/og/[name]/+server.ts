import { error } from '@sveltejs/kit';
import { readCard } from '#lib/server/share.ts';
import type { RequestHandler } from './$types';

// Preview-sized copies of uploaded photos, for link previews on social apps.
export const GET: RequestHandler = async ({ params }) => {
	const card = await readCard(params.name);
	if (!card) error(404, 'Not found');
	return new Response(new Uint8Array(card), {
		headers: {
			'content-type': 'image/jpeg',
			'cache-control': 'public, max-age=31536000, immutable',
			'x-content-type-options': 'nosniff'
		}
	});
};
