// Exercises the public page's interactions in a real browser.
import { chromium } from 'playwright';
const base = process.argv[2] ?? 'http://localhost:5199';
const shots = process.argv[3] ?? '.';
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await context.grantPermissions(['clipboard-read', 'clipboard-write']);
const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
const ok = (name, pass, extra = '') => console.log(`${pass ? 'PASS' : 'FAIL'}  ${name} ${extra}`);
const drag = async (locator, dx) => {
	const b = await locator.boundingBox();
	const x = b.x + b.width / 2, y = b.y + b.height / 2;
	await page.mouse.move(x, y); await page.mouse.down();
	for (let i = 1; i <= 10; i++) { await page.mouse.move(x + (dx * i) / 10, y); await page.waitForTimeout(10); }
	await page.mouse.up();
};
const fv = (monthly, years, rate) => { const r = rate / 1200, n = years * 12; return monthly * ((Math.pow(1 + r, n) - 1) / r); };
const compact = (n) => '₦' + new Intl.NumberFormat('en-NG', { notation: 'compact', maximumFractionDigits: 1 }).format(n);

await page.goto(base, { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);

// hero figure
const sentence = page.locator('#top figure p');
ok('hero: default sum is right', (await sentence.innerText()).includes(compact(fv(50000, 20, 15))), `(${compact(fv(50000, 20, 15))})`);
const yearsScrub = page.locator('#top [aria-label="Years"]');
await drag(yearsScrub, 90); // 9px a step: ten more years
ok('hero: dragging a blue number changes it', (await yearsScrub.innerText()) === '30 years', `(${await yearsScrub.innerText()})`);
ok('hero: the sum follows', (await sentence.innerText()).includes(compact(fv(50000, 30, 15))), `(${compact(fv(50000, 30, 15))})`);
const handle = page.locator('#top [aria-label="Years invested"]');
await drag(handle, -200);
const after = Number(await handle.getAttribute('aria-valuenow'));
ok('hero: dragging the X along the figure changes the years', after < 30 && after >= 1, `(30 -> ${after})`);
await page.screenshot({ path: `${shots}/v-top.png` });

// stickers
const sticker = page.locator('#top [data-sticker]').first();
const offset = (el) => el.evaluate((n) => /translate3d\(([-\d.]+)px, ([-\d.]+)px/.exec(n.style.transform).slice(1, 3).map(Number));
const a = await sticker.boundingBox();
await page.mouse.move(a.x + 30, a.y + 30); await page.mouse.down();
for (let i = 1; i <= 10; i++) { await page.mouse.move(a.x + 30 - i * 10, a.y + 30 + i * 6); await page.waitForTimeout(12); }
const held = await offset(sticker);
ok('sticker follows the pointer 1:1', Math.abs(held[0] + 100) < 1 && Math.abs(held[1] - 60) < 1, `(${held})`);
await page.mouse.up(); await page.waitForTimeout(900);

// proofs
const card = page.locator('#maths article').nth(1);
await card.scrollIntoViewIfNeeded(); await page.waitForTimeout(900);
ok('proof 02: lose 50, gain 50 leaves 75%', /75%/.test(await card.innerText()));
await drag(card.locator('[role=slider]'), 28); // 7px a step, 5% a step: +20%
ok('proof 02: at 70% you are left with 51% and need +233%', /51%/.test(await card.innerText()) && /\+233%/.test(await card.innerText()), `("${(await card.innerText()).replace(/\s+/g, ' ').slice(30, 150)}")`);
const r72 = page.locator('#maths article').nth(0);
await r72.locator('[role=slider]').focus();
for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowLeft');
ok('proof 01: arrow keys work; 10% doubles in 7.3 years', /7\.3 years/.test(await r72.innerText()));
await page.screenshot({ path: `${shots}/v-proofs.png` });

// gut check
const game = page.locator('#maths .game');
await game.scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
const track = game.locator('.track');
const tb = await track.boundingBox();
await page.mouse.click(tb.x + tb.width * 0.15, tb.y + tb.height / 2);
await game.locator('button:has-text("Lock it in")').click();
await page.waitForTimeout(500);
ok('gut check: reveals the answer (₦6.2M) and the miss', /₦6\.2M/.test(await game.innerText()) && /Off by/.test(await game.innerText()));
await page.screenshot({ path: `${shots}/v-gut.png` });
await game.locator('button:has-text("Next one")').click();
await game.locator('button:has-text("Lock it in")').click();
await game.locator('button:has-text("Next one")').click();
await game.locator('button:has-text("Lock it in")').click();
await game.locator('button:has-text("See how you did")').click();
ok('gut check: three rounds then a score', /On average your gut was off by/.test(await game.innerText()));

// calculator
const lcd = () => page.locator('.calc .lit').innerText();
const key = (label) => page.locator('.calc button', { hasText: new RegExp(`^\\s*${label.replace(/[+.*/]/g, '\\$&')}\\s*$`) }).first().click();
await page.locator('.calc').scrollIntoViewIfNeeded();
for (const k of ['7', '×', '6', '−', '2', '=']) await key(k);
ok('calculator: 7 × 6 − 2 = 40', Number(await lcd()) === 40);
for (const k of ['C', 'C', '1', '0', 'N', '1', '5', 'I/Y', '1', '0', '0', '0', '0', '0', '+/−', 'PV', 'CPT', 'FV']) await key(k);
ok('calculator: CPT FV = 404555.77', (await lcd()) === '404555.77', `(${await lcd()})`);
for (const k of ['0', 'I/Y', 'CPT', 'I/Y']) await key(k);
ok('calculator: solves I/Y back to 15', Math.abs(Number(await lcd()) - 15) < 0.01);
await page.click('button.preset >> nth=2');
await page.waitForSelector('.note.show', { timeout: 15000 });
ok('calculator: a story types itself and explains the result', /61,466,150/.test(await page.locator('p.note.show').innerText()));

// pages
await page.click('nav[aria-label=Pages] a:has-text("Writing")');
await page.waitForURL('**/writing');
await page.waitForSelector('nav[aria-label=Pages] a[aria-current=page]:has-text("Writing")');
ok('nav: Writing page lists published posts', (await page.locator('main a.post').count()) >= 3);
ok('nav: current page is marked', (await page.locator('nav[aria-label=Pages] a[aria-current=page]').innerText()).trim() === 'Writing');
await page.locator('main a.post').first().click();
await page.waitForURL('**/writing/*');
await page.waitForSelector('.prose');
ok('post: Markdown renders as an article', (await page.locator('.prose h2').count()) > 0 && (await page.locator('.prose li').count()) > 0 && (await page.locator('.prose blockquote').count()) > 0);
ok('post: no raw Markdown leaks through', !/\*\*|^## /m.test(await page.locator('.prose').innerText()));
await page.mouse.wheel(0, 900); await page.waitForTimeout(400);
ok('post: reading line fills as you scroll', (await page.locator('.reading span').evaluate((n) => new DOMMatrix(getComputedStyle(n).transform).a)) > 0.1);
await page.screenshot({ path: `${shots}/v-post.png` });
const missing = await page.request.get(`${base}/writing/no-such-post`);
ok('post: unknown address is a 404', missing.status() === 404);

await page.goto(`${base}/about`, { waitUntil: 'networkidle' });
ok('about: says it is a work in progress', /work in progress/i.test(await page.locator('main').innerText()));
const todo = page.locator('button.todo').first();
await todo.click();
ok('about: to-do items tick off', (await todo.getAttribute('aria-pressed')) === 'true');

await page.goto(`${base}/contact`, { waitUntil: 'networkidle' });
await page.waitForTimeout(600);
await page.click('button.copy');
ok('contact: copies the email address', (await page.evaluate(() => navigator.clipboard.readText())).includes('@'));
ok('contact: has a mailto link', (await page.locator('a[href^="mailto:"]').count()) > 0);
await page.goto(base, { waitUntil: 'networkidle' });
ok('home: shows the three latest posts', (await page.locator('#writing a.post').count()) === 3);

// night mode
await page.evaluate(() => window.scrollTo(0, 0));
const bg = () => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
const day = await bg();
await page.click('button[aria-pressed]');
await page.waitForTimeout(800);
const night = await bg();
ok('theme toggle switches to night', day !== night && (await page.evaluate(() => document.documentElement.dataset.theme)) === 'dark', `(${day} -> ${night})`);
await page.reload({ waitUntil: 'networkidle' });
ok('night mode is remembered after a reload', (await page.evaluate(() => document.documentElement.dataset.theme)) === 'dark');

ok('no console or page errors', errors.length === 0, errors.join(' | ').slice(0, 300));
await browser.close();
