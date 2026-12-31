import { error, fail, redirect } from '@sveltejs/kit';
import { deletePost, findPost, savePost } from '#lib/server/content.ts';
import { readingTime, renderMarkdown } from '#lib/server/markdown.ts';
import { saveMedia, UploadError } from '#lib/server/storage.ts';
import type { Actions, PageServerLoad } from './$types';

// Access is enforced in hooks.server.ts for everything under /admin.

export const load: PageServerLoad = async ({ params }) => {
	const post = await findPost(params.id);
	if (!post) error(404, 'That post no longer exists.');
	return { post };
};

const text = (form: FormData, key: string) => String(form.get(key) ?? '');

export const actions: Actions = {
	save: async ({ request, params }) => {
		const form = await request.formData();
		const status = text(form, 'status') === 'published' ? 'published' : 'draft';
		const title = text(form, 'title').trim();
		if (status === 'published' && !title) {
			return fail(400, { message: 'Give it a title before publishing.' });
		}
		try {
			const post = await savePost(params.id, {
				title,
				slug: text(form, 'slug').trim(),
				date: text(form, 'date'),
				excerpt: text(form, 'excerpt').trim(),
				image: text(form, 'image'),
				body: text(form, 'body'),
				status
			});
			if (!post) return fail(404, { message: 'That post no longer exists.' });
			return { post };
		} catch {
			return fail(500, { message: 'Could not save. Is the data folder writable?' });
		}
	},

	preview: async ({ request }) => {
		const body = text(await request.formData(), 'body');
		return { html: renderMarkdown(body), minutes: readingTime(body) };
	},

	upload: async ({ request }) => {
		const file = (await request.formData()).get('file');
		if (!(file instanceof File) || file.size === 0) {
			return fail(400, { message: 'Choose an image first.' });
		}
		try {
			return { url: await saveMedia(file) };
		} catch (e) {
			if (e instanceof UploadError) return fail(400, { message: e.message });
			return fail(500, { message: 'Upload failed.' });
		}
	},

	delete: async ({ params }) => {
		await deletePost(params.id);
		redirect(303, '/admin');
	}
};
