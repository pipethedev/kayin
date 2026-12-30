import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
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

// A password chosen in the admin is kept here as a salted scrypt hash, never in plain text.
// When this file exists it replaces ADMIN_PASSWORD from the environment.
const authFile = () => path.resolve(env('DATA_DIR') || 'data', 'auth.json');

function stored(): { salt: string; hash: string } | null {
	try {
		const data = JSON.parse(readFileSync(authFile(), 'utf8'));
		return typeof data.salt === 'string' && typeof data.hash === 'string' ? data : null;
	} catch {
		return null;
	}
}

const derive = (password: string, salt: string) =>
	scryptSync(password, Buffer.from(salt, 'hex'), 64).toString('hex');

export function adminConfigured(): boolean {
	return existsSync(authFile()) || Boolean(env('ADMIN_PASSWORD'));
}

export function setPassword(next: string): void {
	const salt = randomBytes(16).toString('hex');
	const file = authFile();
	mkdirSync(path.dirname(file), { recursive: true });
	writeFileSync(`${file}.tmp`, JSON.stringify({ salt, hash: derive(next, salt) }), { mode: 0o600 });
	renameSync(`${file}.tmp`, file);
}

export function checkPassword(candidate: string): boolean {
	const saved = stored();
	if (saved) return safeEqual(derive(candidate, saved.salt), saved.hash);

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
