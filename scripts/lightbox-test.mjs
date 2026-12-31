// The photo viewer on a post: open, move between photos, close, on desktop and phone.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';

const base = process.argv[2] ?? 'http://localhost:5199';
const [tall, wide, shots = '.'] = process.argv.slice(3);
const password = /^ADMIN_PASSWORD=(.*)$/m.exec(readFileSync('.env', 'utf8'))[1].trim();
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1280, height: 860 } })).newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const ok = (name, pass, extra = '') => console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : '  ' + extra}`);

await page.goto(`${base}/admin/login`);
await page.waitForLoadState('networkidle');
await page.fill('input[name=password]', password);
await page.click('button:has-text("Sign in")');
await page.waitForURL(`${base}/admin`);
await page.waitForLoadState('networkidle');
const stamp = Date.now();
const slug = `photo-test-${stamp}`;
await page.click('button:has-text("New post")');
await page.waitForURL('**/admin/write/*');
await page.waitForLoadState('networkidle');
await page.getByLabel('Title', { exact: true }).fill(`Photo test ${stamp}`);
const area = page.getByLabel('The post', { exact: true });
await area.fill('First paragraph.\n\n' + 'Filler line.\n\n'.repeat(12));
for (const file of [wide, tall]) {
	const before = (await area.inputValue()).split('/media/').length;
	await area.evaluate((el) => el.setSelectionRange(el.value.length, el.value.length));
	await page.locator('.tools input[type=file]').setInputFiles(file);
	await page.waitForFunction((n) => document.querySelector('textarea').value.split('/media/').length > n, before);
}
await area.evaluate((el) => {
	el.value = el.value.replace('describe the image', 'a wide orange one') + '\n\nLast paragraph.\n\n' + 'More filler.\n\n'.repeat(10);
	el.dispatchEvent(new Event('input', { bubbles: true }));
});
await page.click('button:has-text("Publish")');
await page.waitForSelector('.chip.live');

const run = async (label, viewport) => {
	await page.setViewportSize(viewport);
	await page.goto(`${base}/writing/${slug}`);
	await page.waitForLoadState('networkidle');
	const imgs = page.locator('.prose img');
	await imgs.first().scrollIntoViewIfNeeded();
	ok(`${label}: photos are marked as openable`, (await imgs.first().getAttribute('role')) === 'button' && (await imgs.count()) === 2);
	const small = await imgs.first().boundingBox();
	await imgs.first().click();
	await page.waitForSelector('[role=dialog]');
	await page.waitForTimeout(450);
	const big = await page.locator('.big').boundingBox();
	ok(`${label}: opens larger and inside the screen`, big.width >= small.width && big.x >= 0 && big.y >= 0 &&
		big.x + big.width <= viewport.width + 1 && big.y + big.height <= viewport.height + 1, JSON.stringify(big));
	ok(`${label}: centred`, Math.abs(big.x + big.width / 2 - viewport.width / 2) < 1.5);
	ok(`${label}: shape is kept (2:1)`, Math.abs(big.width / big.height - 2) < 0.02, String(big.width / big.height));
	ok(`${label}: caption and count shown`, (await page.locator('.foot').innerText()).includes('a wide orange one') && (await page.locator('.count').innerText()).trim() === '1 / 2');
	ok(`${label}: focus is on Close`, await page.evaluate(() => document.activeElement?.getAttribute('aria-label') === 'Close'));
	ok(`${label}: the photo on the page steps aside`, (await imgs.first().evaluate((el) => el.style.visibility)) === 'hidden');
	await page.screenshot({ path: `${shots}/lightbox-${label}.png` });

	await page.keyboard.press('ArrowRight');
	await page.waitForTimeout(100);
	const second = await page.locator('.big').boundingBox();
	ok(`${label}: arrow key moves to the next photo, which fits too`, (await page.locator('.count').innerText()).trim() === '2 / 2' &&
		second.height <= viewport.height && Math.abs(second.width / second.height - 0.75) < 0.02, JSON.stringify(second));
	ok(`${label}: placeholder alt is not shown as a caption`, !(await page.locator('.foot').innerText()).includes('describe'));
	await page.click('button[aria-label="Previous photo"]');
	ok(`${label}: on-screen arrow goes back`, (await page.locator('.count').innerText()).trim() === '1 / 2');

	await page.keyboard.press('Escape');
	await page.waitForSelector('[role=dialog]', { state: 'detached' });
	ok(`${label}: Escape closes and the photo returns`, (await imgs.first().evaluate((el) => el.style.visibility)) === '' &&
		await imgs.first().evaluate((el) => document.activeElement === el));

	await page.keyboard.press('Enter');
	await page.waitForSelector('[role=dialog]');
	ok(`${label}: Enter on a focused photo opens it`, true);
	await page.waitForTimeout(400);
	await page.mouse.click(8, viewport.height / 2);
	await page.waitForSelector('[role=dialog]', { state: 'detached' });
	ok(`${label}: clicking outside closes`, true);

	await imgs.first().click();
	await page.waitForSelector('[role=dialog]');
	await page.waitForTimeout(400);
	await page.mouse.wheel(0, 300);
	await page.waitForSelector('[role=dialog]', { state: 'detached' });
	ok(`${label}: scrolling closes`, true);
};
await run('desktop', { width: 1280, height: 860 });
await run('phone', { width: 390, height: 780 });
ok('no page errors', errors.length === 0, errors.join(' | '));

await page.setViewportSize({ width: 1280, height: 860 });
await page.goto(`${base}/admin`);
await page.waitForLoadState('networkidle');
await page.click(`a:has-text("Photo test ${stamp}")`);
await page.waitForURL('**/admin/write/*');
await page.waitForLoadState('networkidle');
await page.click('button:has-text("Delete post")');
await page.click('button:has-text("Yes, delete")');
await page.waitForURL(`${base}/admin`);
ok('test post cleaned up', (await page.request.get(`${base}/writing/${slug}`)).status() === 404);
await browser.close();
