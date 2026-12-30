// Drives the admin end to end: wrong password, sign in, edit, save, check the public page, restore.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';

const base = process.argv[2] ?? 'http://localhost:5199';
const shots = process.argv[3] ?? '.';
const password = /^ADMIN_PASSWORD=(.*)$/m.exec(readFileSync('.env', 'utf8'))[1].trim();

const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1280, height: 860 } })).newPage();
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
const ok = (name, pass) => console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}`);

await page.goto(`${base}/admin`);
ok('guest is sent to login', page.url().endsWith('/admin/login'));

await page.waitForLoadState('networkidle');
await page.fill('input[name=password]', 'definitely-wrong');
await page.click('button:has-text("Sign in")');
await page.waitForSelector('text=not right');
ok('wrong password rejected', page.url().endsWith('/admin/login'));
await page.screenshot({ path: `${shots}/admin-login.png` });

await page.fill('input[name=password]', password);
await page.click('button:has-text("Sign in")');
await page.waitForURL(`${base}/admin`);
ok('right password signs in', true);
await page.waitForLoadState('networkidle');

// writing, end to end through the editor
const stamp = Date.now();
const title = `Test post ${stamp}`;
const slug = `test-post-${stamp}`;
await page.click('button:has-text("New post")');
await page.waitForURL('**/admin/write/*');
await page.waitForLoadState('networkidle');
ok('New post opens the editor on an empty draft', (await page.locator('.chip').innerText()).trim() === 'Draft');
await page.getByLabel('Title', { exact: true }).fill(title);
const area = page.getByLabel('The post', { exact: true });
await area.fill('Hello world.\n\n<script>window.pwned = 1</script>\n');
// toolbar: select "world" and make it bold
await area.evaluate((el) => { el.focus(); el.setSelectionRange(6, 11); });
await page.click('button[aria-label="Bold"]');
ok('toolbar wraps the selection in bold', (await area.inputValue()).startsWith('Hello **world**.'));
await area.evaluate((el) => { el.focus(); el.setSelectionRange(el.value.length, el.value.length); });
await page.keyboard.type('\n');
await page.click('button[aria-label="Heading"]');
await page.click('button[aria-label="Heading"]');
await page.keyboard.type('A heading\n\n- one\n- two');
ok('word count updates as you type', /\d+ words/.test(await page.locator('.tools').innerText()));
await page.waitForSelector('header >> text=Saved', { timeout: 8000 });
ok('a draft saves itself', true);
ok('a draft post is not public (404)', (await page.request.get(`${base}/writing/${slug}`)).status() === 404);

ok('heading tool does not stack on a line that already has one', !(await area.inputValue()).includes('## ##'));
await page.click('button:has-text("Preview")');
await page.waitForSelector('.prose strong');
ok('preview renders the Markdown', (await page.locator('.prose strong').innerText()) === 'world' && (await page.locator('.prose h2').innerText()) === 'A heading');
await page.screenshot({ path: `${shots}/admin-preview.png` });
await page.click('button:has-text("Back to writing")');

await page.click('button:has-text("Publish")');
await page.waitForSelector('.chip.live');
ok('Publish flips the post to Published', (await page.locator('.chip').innerText()).trim() === 'Published');
await page.screenshot({ path: `${shots}/admin-editor.png` });
const reader = await browser.newPage();
await reader.goto(`${base}/writing/${slug}`);
ok('a published post is live at its address', (await reader.locator('h1').innerText()).includes(title));
ok('script tags in a post are stripped', (await reader.evaluate(() => window.pwned)) === undefined && (await reader.locator('.prose script').count()) === 0);
await reader.goto(`${base}/writing`);
ok('it appears first in the writing list', (await reader.locator('main a.post .words').first().innerText()) === title);

// a live post does not change until Update is pressed
await area.evaluate((el) => { el.focus(); el.setSelectionRange(el.value.length, el.value.length); });
await page.keyboard.type('\n\nSecond thoughts.');
await page.waitForTimeout(2500);
await reader.goto(`${base}/writing/${slug}`);
ok('edits to a live post wait for Update', !(await reader.locator('.prose').innerText()).includes('Second thoughts'));
await page.click('button:has-text("Update")');
await page.waitForSelector('header >> text=Saved');
await reader.reload();
ok('Update pushes the change live', (await reader.locator('.prose').innerText()).includes('Second thoughts'));

await page.click('button:has-text("Unpublish")');
await page.waitForSelector('.chip:not(.live)');
ok('Unpublish takes it down', (await page.request.get(`${base}/writing/${slug}`)).status() === 404);
await reader.close();

await page.click('a:has-text("All posts")');
await page.waitForURL(`${base}/admin`);
await page.waitForLoadState('networkidle');
ok('the post list shows it as a draft', (await page.locator(`a.postrow:has-text("${title}") .chip`).innerText()).trim() === 'Draft');
await page.screenshot({ path: `${shots}/admin-writing.png` });
await page.click(`a.postrow:has-text("${title}")`);
await page.waitForURL('**/admin/write/*');
await page.click('button:has-text("Delete post")');
await page.click('button:has-text("Yes, delete")');
await page.waitForURL(`${base}/admin`);
await page.waitForLoadState('networkidle');
ok('deleting a post removes it', (await page.locator(`a.postrow:has-text("${title}")`).count()) === 0);

await page.click('nav button:has-text("Home page")');
const tagline = page.locator('label:has-text("Headline") input');
const original = await tagline.inputValue();
const marker = `edited ${Date.now()}`;
await tagline.fill(marker);
await page.waitForSelector('text=Unsaved changes');
await page.screenshot({ path: `${shots}/admin-profile.png` });
await page.click('button:has-text("Save")');
await page.waitForSelector('text=Saved');
ok('save reports success', true);

const pub = await browser.newPage();
await pub.goto(base);
ok('public page shows the edit', (await pub.content()).includes(marker));
await pub.close();

await tagline.fill(original);
await page.click('button:has-text("Save")');
await page.waitForSelector('text=Saved');
ok('restored original', true);


await page.setViewportSize({ width: 390, height: 844 });
await page.click('nav button:has-text("Money notes")');
await page.waitForTimeout(200);
await page.screenshot({ path: `${shots}/admin-mobile.png` });
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
ok('no horizontal overflow on mobile admin', overflow <= 0);

// password: change it, sign in with the new one, then put the original back
const fresh = `fresh-${Date.now()}-pw`;
const change = async (current, next) => {
	await page.setViewportSize({ width: 1280, height: 860 });
	await page.click('nav button:has-text("Password")');
	await page.fill('input[name=current]', current);
	await page.fill('input[name=next]', next);
	await page.fill('input[name=confirm]', next);
	await page.click('button:has-text("Change password")');
};
await change('not-the-password', fresh);
await page.waitForSelector('text=current password is not right');
ok('password change needs the current password', true);
await change(password, 'short');
await page.waitForSelector('text=at least 10 characters');
ok('short passwords are refused', true);
await change(password, fresh);
await page.waitForSelector('text=Password changed');
await page.click('button:has-text("Sign out")');
await page.waitForURL(`${base}/admin/login`);
await page.waitForLoadState('networkidle');
await page.fill('input[name=password]', password);
await page.click('button:has-text("Sign in")');
await page.waitForSelector('text=not right');
ok('the old password stops working', true);
await page.fill('input[name=password]', fresh);
await page.click('button:has-text("Sign in")');
await page.waitForURL(`${base}/admin`);
await page.waitForLoadState('networkidle');
ok('the new password signs in', true);
ok('the password is stored hashed, not in plain text', !readFileSync('data/auth.json', 'utf8').includes(fresh));
await change(fresh, password);
await page.waitForSelector('text=Password changed');

await page.click('button:has-text("Sign out")');
await page.waitForURL(`${base}/admin/login`);
await page.goto(`${base}/admin`);
ok('signed out users are locked out again', page.url().endsWith('/admin/login'));
await browser.close();
