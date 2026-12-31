import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { readMedia } from './storage.ts';

/**
 * Link previews (WhatsApp, X, LinkedIn, iMessage) want a small 1200x630 JPEG.
 * Uploads are whatever came off her phone, so each one gets a preview-sized
 * copy, made the first time a crawler asks for it and kept on disk after that.
 */

const DIR = path.resolve(process.env.DATA_DIR || 'data', 'uploads', 'og');
const LOCAL = /^\/media\/([0-9a-f]{16})\.(jpg|png|webp|avif|gif)$/;

/** The site's own card, for pages and posts with no photo. */
export const DEFAULT_CARD = '/og.jpg';

/** Keeps a featured image only if it is one of our uploads or a plain https link. */
export function cleanImage(value: string): string {
	const url = value.trim();
	if (LOCAL.test(url)) return url;
	if (/^https:\/\/[^\s"'<>]+$/.test(url) && url.length < 500) return url;
	return '';
}

/** The first photo in an article, read from its rendered (already cleaned) HTML. */
export function firstImage(html: string): string {
	const match = /<img[^>]*\ssrc="([^"]+)"/.exec(html);
	return match ? match[1].replace(/&amp;/g, '&') : '';
}

/** The picture a shared link should show: featured image, else first photo, else the site card. */
export function shareImage(featured: string, html: string): string {
	const pick = cleanImage(featured) || cleanImage(firstImage(html));
	if (!pick) return DEFAULT_CARD;
	const local = LOCAL.exec(pick);
	return local ? `/og/${local[1]}-${local[2]}.jpg` : pick;
}

/** Builds (or reads back) the preview-sized copy of an upload. */
export async function readCard(name: string): Promise<Buffer | null> {
	const match = /^([0-9a-f]{16})-(jpg|png|webp|avif|gif)\.jpg$/.exec(name);
	if (!match) return null;
	const file = path.join(DIR, `${match[1]}.jpg`);
	try {
		return await readFile(file);
	} catch {
		// not made yet
	}
	const media = await readMedia(`${match[1]}.${match[2]}`);
	if (!media) return null;
	try {
		// loaded on demand, so the site still runs if the image library ever fails to install
		const { default: sharp } = await import('sharp');
		const card = await sharp(media.body)
			.rotate() // phone photos carry their orientation as metadata
			.resize(1200, 630, { fit: 'cover', position: 'attention' })
			.flatten({ background: '#fafaf9' })
			.jpeg({ quality: 80, mozjpeg: true })
			.toBuffer();
		await mkdir(DIR, { recursive: true });
		const tmp = `${file}.${process.pid}.tmp`;
		await writeFile(tmp, card);
		await rename(tmp, file);
		return card;
	} catch {
		return null;
	}
}
