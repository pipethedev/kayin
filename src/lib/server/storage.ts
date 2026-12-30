import { randomBytes } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

/**
 * Media storage. Files live on local disk for now and are served from /media.
 *
 * To move to S3 later, replace the bodies of `saveMedia` (PutObject, return the
 * public URL) and drop the /media route. Nothing else in the app knows where
 * files live: content only ever stores the URL this returns.
 */

const DIR = path.resolve(process.env.DATA_DIR || 'data', 'uploads');
const MAX_BYTES = 8 * 1024 * 1024;

const TYPES: Record<string, string> = {
	'image/jpeg': 'jpg',
	'image/png': 'png',
	'image/webp': 'webp',
	'image/avif': 'avif',
	'image/gif': 'gif'
};

export class UploadError extends Error {}

export async function saveMedia(file: File): Promise<string> {
	const ext = TYPES[file.type];
	if (!ext) throw new UploadError('Use a JPG, PNG, WebP, AVIF or GIF image.');
	if (file.size > MAX_BYTES) throw new UploadError('That image is over 8 MB.');

	const name = `${randomBytes(8).toString('hex')}.${ext}`;
	await mkdir(DIR, { recursive: true });
	await writeFile(path.join(DIR, name), Buffer.from(await file.arrayBuffer()));
	return `/media/${name}`;
}

export async function readMedia(name: string): Promise<{ body: Buffer; type: string } | null> {
	// names are generated above; refuse anything that is not one of ours
	const match = /^[0-9a-f]{16}\.(jpg|png|webp|avif|gif)$/.exec(name);
	if (!match) return null;
	try {
		const body = await readFile(path.join(DIR, name));
		const type = Object.entries(TYPES).find(([, ext]) => ext === match[1])![0];
		return { body, type };
	} catch {
		return null;
	}
}
