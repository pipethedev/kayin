import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';

/** Markdown to safe HTML. Only the tags an article needs survive. */
export function renderMarkdown(source: string): string {
	const html = marked.parse(source, { async: false, gfm: true, breaks: false });
	return sanitizeHtml(html, {
		allowedTags: [
			'h2', 'h3', 'h4', 'p', 'a', 'ul', 'ol', 'li', 'blockquote', 'strong', 'em', 'del',
			'code', 'pre', 'hr', 'br', 'img', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'sup', 'sub'
		],
		allowedAttributes: {
			a: ['href', 'title'],
			img: ['src', 'alt', 'title'],
			th: ['align'],
			td: ['align']
		},
		allowedSchemes: ['http', 'https', 'mailto'],
		// a "# Heading" in a post must not compete with the page's own h1
		transformTags: {
			h1: 'h2',
			a: (tagName, attribs) => {
				const external = /^https?:\/\//.test(attribs.href ?? '');
				return {
					tagName,
					attribs: external ? { ...attribs, target: '_blank', rel: 'noreferrer' } : attribs
				};
			}
		},
		allowedSchemesAppliedToAttributes: ['href', 'src']
	});
}

/** Rough reading time in minutes, at 220 words a minute. */
export function readingTime(source: string): number {
	return Math.max(1, Math.round(source.trim().split(/\s+/).length / 220));
}
