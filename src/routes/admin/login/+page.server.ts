import { fail, redirect } from '@sveltejs/kit';
import { adminConfigured, checkPassword, isAdmin, startSession } from '#lib/server/auth.ts';
import type { Actions, PageServerLoad } from './$types';

// Small in-memory brake on guessing: 5 tries per address every 10 minutes.
const WINDOW = 10 * 60 * 1000;
const LIMIT = 5;
const attempts = new Map<string, { count: number; reset: number }>();

function blocked(address: string): boolean {
	const now = Date.now();
	const entry = attempts.get(address);
	if (!entry || entry.reset < now) {
		attempts.set(address, { count: 1, reset: now + WINDOW });
		return false;
	}
	entry.count += 1;
	return entry.count > LIMIT;
}

export const load: PageServerLoad = async ({ cookies }) => {
	if (isAdmin(cookies)) redirect(303, '/admin');
	return { configured: adminConfigured() };
};

export const actions: Actions = {
	default: async ({ request, cookies, getClientAddress }) => {
		const address = getClientAddress();
		if (blocked(address)) {
			return fail(429, { message: 'Too many tries. Give it ten minutes.' });
		}
		const password = String((await request.formData()).get('password') ?? '');
		if (!checkPassword(password)) {
			return fail(401, { message: 'That password is not right.' });
		}
		attempts.delete(address);
		startSession(cookies);
		redirect(303, '/admin');
	}
};
