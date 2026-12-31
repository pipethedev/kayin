import { randomBytes } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { defaultContent } from '../content/default';
import { cleanImage } from './share.ts';
import type { Content, Post } from '../content/types';

// DATA_DIR points at persistent storage in production; ./data locally
const FILE = path.resolve(process.env.DATA_DIR || 'data', 'content.json');

function isObject(v: unknown): v is Record<string, unknown> {
	return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/**
 * Shapes untrusted input to match the defaults: unknown keys are dropped,
 * wrong types fall back, arrays keep only items of the right shape.
 */
function conform<T>(shape: T, input: unknown): T {
	if (Array.isArray(shape)) {
		if (!Array.isArray(input)) return shape;
		const sample = shape[0];
		if (sample === undefined) return input as T;
		return input
			.filter((item) => typeof item === typeof sample)
			.slice(0, 500)
			.map((item) => conform(sample, item)) as T;
	}
	if (isObject(shape)) {
		const source = isObject(input) ? input : {};
		const out: Record<string, unknown> = {};
		for (const key of Object.keys(shape)) {
			out[key] = conform((shape as Record<string, unknown>)[key], source[key]);
		}
		return out as T;
	}
	if (typeof shape === 'string') {
		return (typeof input === 'string' ? input.slice(0, 200_000) : shape) as T;
	}
	return (typeof input === typeof shape ? input : shape) as T;
}

const newId = () => randomBytes(6).toString('hex');

export function slugify(text: string): string {
	return text
		.toLowerCase()
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 80);
}

/** Published posts, newest first. */
export function publishedPosts(content: Content): Post[] {
	return content.writing.posts
		.filter((post) => post.status === 'published')
		.sort((a, b) => b.date.localeCompare(a.date));
}

export function sanitize(input: unknown): Content {
	const content = conform(defaultContent, input);
	if (!/^#[0-9a-f]{6}$/i.test(content.profile.accent)) {
		content.profile.accent = defaultContent.profile.accent;
	}

	// every post gets a stable id, a valid date and (once public) a clean, unique address
	const taken = new Set<string>();
	const ids = new Set<string>();
	for (const post of content.writing.posts) {
		if (!/^[a-z0-9-]{4,40}$/.test(post.id) || ids.has(post.id)) post.id = newId();
		ids.add(post.id);
		if (!/^\d{4}-\d{2}-\d{2}$/.test(post.date)) post.date = new Date().toISOString().slice(0, 10);
		if (post.status !== 'published') post.status = 'draft';
		post.image = cleanImage(post.image);

		// A draft's address stays open (blank) unless one was typed, so it can follow the
		// title while it is being written. It is fixed the moment the post is published.
		let base = slugify(post.slug);
		if (!base && post.status === 'published') base = slugify(post.title) || 'untitled';
		if (base) {
			let slug = base;
			for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
			taken.add(slug);
			post.slug = slug;
		} else post.slug = '';
	}
	return content;
}

export async function readContent(): Promise<Content> {
	try {
		return sanitize(JSON.parse(await readFile(FILE, 'utf8')));
	} catch {
		return defaultContent;
	}
}

export async function writeContent(input: unknown): Promise<Content> {
	const content = sanitize(input);
	await mkdir(path.dirname(FILE), { recursive: true });
	// write-then-rename so a crash mid-write never leaves a broken file
	const tmp = `${FILE}.tmp`;
	await writeFile(tmp, JSON.stringify(content, null, '\t'));
	await rename(tmp, FILE);
	return content;
}

/** Starts an empty draft at the top of the list and returns its id. */
export async function createPost(): Promise<string> {
	const content = await readContent();
	const id = newId();
	const post: Post = {
		id,
		title: '',
		slug: '',
		date: new Date().toISOString().slice(0, 10),
		excerpt: '',
		image: '',
		body: '',
		status: 'draft'
	};
	await writeContent({ ...content, writing: { ...content.writing, posts: [post, ...content.writing.posts] } });
	return id;
}

export async function findPost(id: string): Promise<Post | undefined> {
	return (await readContent()).writing.posts.find((post) => post.id === id);
}

/** Replaces one post's fields. Returns the saved post, or undefined if it no longer exists. */
export async function savePost(id: string, fields: Partial<Post>): Promise<Post | undefined> {
	const content = await readContent();
	if (!content.writing.posts.some((post) => post.id === id)) return undefined;
	const posts = content.writing.posts.map((post) =>
		// a renamed post gets a fresh address only while its slug is left blank
		post.id === id ? { ...post, ...fields, id } : post
	);
	const saved = await writeContent({ ...content, writing: { ...content.writing, posts } });
	return saved.writing.posts.find((post) => post.id === id);
}

export async function deletePost(id: string): Promise<void> {
	const content = await readContent();
	const posts = content.writing.posts.filter((post) => post.id !== id);
	await writeContent({ ...content, writing: { ...content.writing, posts } });
}
