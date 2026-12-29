// Headless screenshots for visual review.
// usage: node scripts/shot.mjs <url> <out.png> [width=1440] [height=900] [full|fold] [scrollY=0] [waitMs=1200]
import { chromium } from 'playwright';

const [url, out, w = '1440', h = '900', mode = 'fold', scrollY = '0', wait = '1200'] =
	process.argv.slice(2);

const width = Number(w);
const browser = await chromium.launch();
const context = await browser.newContext({
	viewport: { width, height: Number(h) },
	deviceScaleFactor: width < 600 ? 2 : 1,
	isMobile: width < 600,
	hasTouch: width < 600
});
// THEME=dark|light forces a theme for the capture
if (process.env.THEME) {
	await context.addInitScript((t) => localStorage.setItem('theme', t), process.env.THEME);
}
const page = await context.newPage();
page.on('console', (m) => {
	if (m.type() === 'error') console.log('[console.error]', m.text());
});
page.on('pageerror', (e) => console.log('[pageerror]', e.message));

try {
	await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 });
} catch {
	console.log('[warn] networkidle timed out, continuing');
}
await page.waitForTimeout(Number(wait));

if (mode === 'full') {
	// walk the page so scroll-triggered reveals fire before the capture
	const total = await page.evaluate(() => document.documentElement.scrollHeight);
	for (let y = 0; y < total; y += Number(h) * 0.8) {
		await page.evaluate((v) => window.scrollTo(0, v), y);
		await page.waitForTimeout(250);
	}
	await page.evaluate(() => window.scrollTo(0, 0));
	await page.waitForTimeout(400);
	await page.screenshot({ path: out, fullPage: true });
} else if (mode === 'tiles') {
	// whole page as a series of tall tiles: out-0.png, out-1.png, ...
	const total = await page.evaluate(() => document.documentElement.scrollHeight);
	const tile = Number(h) * 2;
	for (let y = 0; y < total; y += Number(h) * 0.8) {
		await page.evaluate((v) => window.scrollTo(0, v), y);
		await page.waitForTimeout(250);
	}
	await page.evaluate(() => window.scrollTo(0, 0));
	await page.waitForTimeout(400);
	for (let i = 0, y = 0; y < total; i++, y += tile) {
		await page.screenshot({
			path: out.replace(/\.png$/, `-${i}.png`),
			fullPage: true,
			clip: { x: 0, y, width, height: Math.min(tile, total - y) }
		});
	}
} else {
	if (Number(scrollY) > 0) {
		await page.evaluate((v) => window.scrollTo(0, v), Number(scrollY));
		await page.waitForTimeout(700);
	}
	await page.screenshot({ path: out });
}

const overflow = await page.evaluate(
	() => document.documentElement.scrollWidth - document.documentElement.clientWidth
);
console.log(`saved ${out}${overflow > 0 ? `  [horizontal overflow: ${overflow}px]` : ''}`);
await browser.close();
