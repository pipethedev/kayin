// Studies a reference site: screenshots at several scroll depths + its real type/colour/spacing.
// usage: node scripts/study.mjs <url> <outPrefix> [depths=0,900,1800,2700]
import { chromium } from 'playwright';
const [url, out, depths = '0,900,1800,2700'] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
try { await page.goto(url, { waitUntil: 'networkidle', timeout: 40000 }); } catch {}
await page.waitForTimeout(3000);
const info = await page.evaluate(() => {
	const cs = (el) => getComputedStyle(el);
	const tally = new Map();
	const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
	let n;
	while ((n = walker.nextNode())) {
		const text = n.textContent.trim();
		if (!text || !n.parentElement) continue;
		const s = cs(n.parentElement);
		if (s.display === 'none' || s.visibility === 'hidden') continue;
		const key = `${s.fontFamily.split(',')[0].replace(/"/g, '')} | ${s.fontSize} | w${s.fontWeight} | lh ${s.lineHeight} | ls ${s.letterSpacing} | ${s.color}`;
		tally.set(key, (tally.get(key) ?? 0) + text.length);
	}
	const main = document.querySelector('main') ?? document.body.firstElementChild;
	return {
		title: document.title,
		bodyBg: cs(document.body).backgroundColor,
		htmlBg: cs(document.documentElement).backgroundColor,
		pageHeight: document.documentElement.scrollHeight,
		type: [...tally.entries()].sort((a, b) => b[1] - a[1]).slice(0, 9).map(([k, v]) => `${v} chars: ${k}`),
		canvases: document.querySelectorAll('canvas').length,
		videos: document.querySelectorAll('video').length,
		svgs: document.querySelectorAll('svg').length,
		imgs: document.querySelectorAll('img').length
	};
});
console.log(url, JSON.stringify(info, null, 1));
let i = 0;
for (const d of depths.split(',').map(Number)) {
	if (d > info.pageHeight) break;
	await page.mouse.wheel(0, d - (await page.evaluate(() => window.scrollY)));
	await page.waitForTimeout(1400);
	await page.screenshot({ path: `${out}-${i++}.jpg`, type: 'jpeg', quality: 70 });
}
await browser.close();
