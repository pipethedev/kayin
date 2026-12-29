import { error } from '@sveltejs/kit';
import { readMedia } from '#lib/server/storage.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params }) => {
	const media = await readMedia(params.path);
	if (!media) error(404, 'Not found');
	return new Response(new Uint8Array(media.body), {
		headers: {
			'content-type': media.type,
			'cache-control': 'public, max-age=31536000, immutable',
			'x-content-type-options': 'nosniff'
		}
	});
};
