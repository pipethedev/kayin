import { redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { isAdmin } from '#lib/server/auth.ts';

export const handle: Handle = async ({ event, resolve }) => {
	const { pathname } = event.url;
	if (pathname.startsWith('/admin') && pathname !== '/admin/login' && !isAdmin(event.cookies)) {
		redirect(303, '/admin/login');
	}
	return resolve(event);
};
