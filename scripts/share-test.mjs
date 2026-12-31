// Link previews end to end: default card, first photo in the article, featured image.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';

const base = process.argv[2] ?? 'http://localhost:5199';
const [tall, wide, shots = '.'] = process.argv.slice(3);
const password = /^ADMIN_PASSWORD=(.*)$/m.exec(readFileSync('.env', 'utf8'))[1].trim();

const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
const ok = (name, pass, extra = '') => console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : '  ' + extra}`);

// what a crawler sees: the raw HTML, no scripts run
const meta = async (path) => {
	const html = await (await page.request.get(base + path)).text();
	const get = (key) => new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)"`).exec(html)?.[1];
	return { html, get };
};
const image = async (url) => {
	const res = await page.request.get(url);
	return { status: res.status(), type: res.headers()['content-type'], bytes: (await res.body()).length };
};

for (const path of ['/', '/writing', '/about', '/contact']) {
	const { get } = await meta(path);
	const img = get('og:image') ?? '';
	ok(`${path} has title, description, absolute image, large card`,
		!!get('og:title') && !!get('og:description') && img === `${base}/og.jpg` && get('twitter:card') === 'summary_large_image', img);
}
ok('site card is served', (await image(`${base}/og.jpg`)).type === 'image/jpeg');
ok('X handle comes from her links', (await meta('/')).get('twitter:site') === '@oyinkanbadejo');

await page.goto(`${base}/admin/login`);
await page.waitForLoadState('networkidle');
await page.fill('input[name=password]', password);
await page.click('button:has-text("Sign in")');
await page.waitForURL(`${base}/admin`);
await page.waitForLoadState('networkidle');

const stamp = Date.now();
const slug = `share-test-${stamp}`;
await page.click('button:has-text("New post")');
await page.waitForURL('**/admin/write/*');
await page.waitForLoadState('networkidle');
await page.getByLabel('Title', { exact: true }).fill(`Share test ${stamp}`);
await page.getByLabel('Summary', { exact: true }).fill('A line about "quotes" & ampersands.');
await page.getByLabel('The post', { exact: true }).fill('Just words, no photos.');
ok('editor says the site card is used', (await page.locator('#share-title').locator('..').innerText()).includes('site’s own card'));
await page.click('button:has-text("Publish")');
await page.waitForSelector('.chip.live');

let m = await meta(`/writing/${slug}`);
ok('post with no photo falls back to the site card', m.get('og:image') === `${base}/og.jpg`, m.get('og:image'));
ok('post is an article with its own title, date and address',
	m.get('og:type') === 'article' && m.get('og:title').startsWith(`Share test ${stamp}`) &&
	m.get('og:url') === `${base}/writing/${slug}` && /^\d{4}-\d\d-\d\dT/.test(m.get('article:published_time') ?? ''));
ok('description is escaped, not broken', m.get('og:description') === 'A line about &quot;quotes&quot; &amp; ampersands.', m.get('og:description'));

// a photo inside the article becomes the preview
await page.locator('.tools input[type=file]').setInputFiles(tall);
await page.waitForFunction(() => document.querySelector('textarea').value.includes('/media/'));
ok('editor says the first photo is used', (await page.locator('#share-title').locator('..').innerText()).includes('first photo'));
await page.click('button:has-text("Update")');
await page.waitForSelector('header >> text=Saved');
m = await meta(`/writing/${slug}`);
const first = m.get('og:image');
ok('first photo in the article is the preview', /\/og\/[0-9a-f]{16}-png\.jpg$/.test(first), first);
let got = await image(first);
ok('preview copy is a small JPEG', got.status === 200 && got.type === 'image/jpeg' && got.bytes < 300_000, JSON.stringify(got));
const size = await page.evaluate(async (src) => { const i = new Image(); i.src = src; await i.decode(); return [i.naturalWidth, i.naturalHeight]; }, first);
ok('a tall phone photo is cropped to 1200x630', size[0] === 1200 && size[1] === 630, String(size));

// a featured image wins over the first photo
await page.locator('.pick input[type=file]').setInputFiles(wide);
await page.waitForSelector('text=Using your featured image.');
await page.screenshot({ path: `${shots}/share-editor.png`, fullPage: true });
await page.click('button:has-text("Update")');
await page.waitForSelector('header >> text=Saved');
m = await meta(`/writing/${slug}`);
const featured = m.get('og:image');
ok('featured image wins over the first photo', /-jpg\.jpg$/.test(featured) && featured !== first, featured);
ok('featured preview is served', (await image(featured)).status === 200);
ok('same image for X', m.get('twitter:image') === featured);

await page.click('button:has-text("Remove")');
await page.click('button:has-text("Update")');
await page.waitForSelector('header >> text=Saved');
ok('removing it goes back to the first photo', (await meta(`/writing/${slug}`)).get('og:image') === first);

ok('made-up preview names are refused', (await image(`${base}/og/0000000000000000-png.jpg`)).status === 404 && (await image(`${base}/og/..%2f..%2fcontent.json`)).status === 404);

await page.click('button:has-text("Delete post")');
await page.click('button:has-text("Yes, delete")');
await page.waitForURL(`${base}/admin`);
ok('test post cleaned up', (await page.request.get(`${base}/writing/${slug}`)).status() === 404);
await browser.close();
