import { createHmac, timingSafeEqual } from 'node:crypto';
import type { Cookies } from '@sveltejs/kit';
import { dev } from '$app/env';
import { env } from './env';

const COOKIE = 'admin_session';
const MAX_AGE = 60 * 60 * 24 * 14; // two weeks

function secret(): string | null {
	return env('SESSION_SECRET') || env('ADMIN_PASSWORD') || null;
}

function sign(payload: string, key: string): string {
	return createHmac('sha256', key).update(payload).digest('base64url');
}

function safeEqual(a: string, b: string): boolean {
	const x = Buffer.from(a);
	const y = Buffer.from(b);
	return x.length === y.length && timingSafeEqual(x, y);
}

export function adminConfigured(): boolean {
	return Boolean(env('ADMIN_PASSWORD'));
}

export function checkPassword(candidate: string): boolean {
	const expected = env('ADMIN_PASSWORD');
	if (!expected) return false;
	// compare digests so length differences do not leak
	return safeEqual(sign(candidate, 'pw'), sign(expected, 'pw'));
}

export function startSession(cookies: Cookies): void {
	const key = secret();
	if (!key) return;
	const expires = String(Date.now() + MAX_AGE * 1000);
	cookies.set(COOKIE, `${expires}.${sign(expires, key)}`, {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		secure: !dev,
		maxAge: MAX_AGE
	});
}

export function endSession(cookies: Cookies): void {
	cookies.delete(COOKIE, { path: '/' });
}

export function isAdmin(cookies: Cookies): boolean {
	const key = secret();
	const raw = cookies.get(COOKIE);
	if (!key || !raw) return false;
	const [expires, signature] = raw.split('.');
	if (!expires || !signature) return false;
	if (!safeEqual(signature, sign(expires, key))) return false;
	return Number(expires) > Date.now();
}
