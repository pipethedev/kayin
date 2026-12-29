import { fail, redirect } from '@sveltejs/kit';
import { endSession } from '#lib/server/auth.ts';
import { createPost, readContent, writeContent } from '#lib/server/content.ts';
import { saveMedia, UploadError } from '#lib/server/storage.ts';
import type { Actions, PageServerLoad } from './$types';

// Access is enforced in hooks.server.ts for everything under /admin.

export const load: PageServerLoad = async () => {
	return { content: await readContent() };
};

export const actions: Actions = {
	save: async ({ request }) => {
		const raw = String((await request.formData()).get('content') ?? '');
		let parsed: unknown;
		try {
			parsed = JSON.parse(raw);
		} catch {
			return fail(400, { message: 'Could not read that content.' });
		}
		try {
			// posts are edited one at a time in their own editor; this form never overwrites them
			const current = await readContent();
			const incoming = (parsed ?? {}) as { writing?: { intro?: unknown } };
			const merged = {
				...(parsed as object),
				writing: { intro: incoming.writing?.intro, posts: current.writing.posts }
			};
			return { content: await writeContent(merged) };
		} catch {
			return fail(500, { message: 'Could not save. Is the data folder writable?' });
		}
	},

	upload: async ({ request }) => {
		const file = (await request.formData()).get('file');
		if (!(file instanceof File) || file.size === 0) {
			return fail(400, { message: 'Choose an image first.' });
		}
		try {
			return { url: await saveMedia(file) };
		} catch (error) {
			if (error instanceof UploadError) return fail(400, { message: error.message });
			return fail(500, { message: 'Upload failed.' });
		}
	},

	newPost: async () => {
		const id = await createPost();
		redirect(303, `/admin/write/${id}`);
	},

	logout: async ({ cookies }) => {
		endSession(cookies);
		redirect(303, '/admin/login');
	}
};
