// Walks the main journey of a visitor through the site built from the demo hotels:
// search, filters, favourites, comparison, videos. Run after "npm run check" with HOTELS_FILE set.
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? 'playwright-core');
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', woff2: 'font/woff2' };
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = join('out', path.endsWith('/') ? `${path}index.html` : path);
  if (!existsSync(file) || statSync(file).isDirectory()) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': TYPES[file.split('.').pop()] ?? 'application/octet-stream' }).end(readFileSync(file));
}).listen(4301);
const SITE = 'http://localhost:4301';
const expect = (ok, what) => {
  if (!ok) throw new Error(what);
};

const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT ? undefined : 'chrome' });
try {
  const context = await browser.newContext({ viewport: { width: 360, height: 800 } });
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: SITE });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror', (error) => { throw error; });
  const button = (name, exact = true) => page.getByRole('button', { name, exact });
  const status = (text) => page.getByRole('status').filter({ hasText: text }).first().waitFor();
  const narrow = async (where) => expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${where} is wider than a phone.`);

  // From the home page, with a common misspelling.
  await page.goto(SITE);
  await narrow('Home');
  await page.getByLabel('اسم الفندق أو المكان').fill('الغردقه');
  await button('دوّروا').click();
  await status('فندقين');
  await narrow('The list');

  // A filter keeps only confirmed hotels, and survives back, forward and a reload.
  await button('الفلاتر').click();
  await page.getByLabel('Aqua park').check();
  await status('فندق واحد');
  await button('شوفوا النتيجة').click();
  await page.goBack();
  await status('فندقين');
  await page.goForward();
  await page.reload();
  await status('فندق واحد');

  // An unknown answer is never shown as a match, and is said out loud.
  await page.goto(`${SITE}/hotels/?has=heatedPool`);
  await status('مفيش فندق متأكدين');
  await page.getByText(/3 فنادق ممكن يناسبكم/).click();
  await page.getByRole('heading', { name: 'منتجع مرجان النموذج' }).waitFor();
  // The menu link to the same page clears the choices.
  await page.getByRole('link', { name: 'الفنادق', exact: true }).first().click();
  await status('3 فنادق');

  // Favourites stay after a reload.
  await button('المفضلة: فندق موجة النموذج').click();
  await page.getByRole('link', { name: 'المفضلة' }).first().click();
  await page.getByRole('heading', { name: 'المفضلة' }).waitFor();
  await page.reload();
  await page.getByRole('heading', { name: 'فندق موجة النموذج' }).waitFor();
  await narrow('Favourites');

  // Compare all three, from cards and from a hotel's page.
  await button('قارنوه فندق موجة النموذج').click();
  await page.goto(`${SITE}/hotels/morgan-demo/`);
  await button('قارنوه منتجع مرجان النموذج').click();
  await narrow('A hotel');
  expect((await page.getByText('بلّغونا').count()) === 0, 'The report form is open before the advice in Q-04.');
  await page.goto(`${SITE}/hotels/`);
  await button('قارنوه منتجع شمس النموذج').click();
  await page.getByRole('link', { name: 'قارنوا دلوقتي' }).click();
  const table = page.getByRole('table', { name: 'مقارنة الفنادق' });
  await table.waitFor();
  await narrow('The comparison');
  const row = (name) => table.getByRole('row').filter({ has: page.getByRole('rowheader', { name }) });
  expect((await row('Heated pool').innerText()).includes('لسه مش عارفين'), 'Unknown is not written as unknown.');
  expect(!(await row('Heated pool').innerText()).includes('مفيش'), 'Unknown is shown as "no".');
  await button('الفروق بس').click();
  await row('Aqua park').waitFor();
  expect((await row('Wi-Fi').count()) === 0, 'A row without a difference stayed.');

  // The link opens the same comparison on a device that saved nothing.
  await button('انسخوا لينك المقارنة').click();
  await status('اللينك اتنسخ');
  const link = await page.evaluate(() => navigator.clipboard.readText());
  const friend = await (await browser.newContext()).newPage();
  await friend.goto(link);
  await friend.getByRole('columnheader').nth(2).waitFor();
  expect((await friend.getByRole('columnheader').count()) === 3, 'The shared link lost a hotel.');

  // A hotel that is no longer public is left out, and its name is not revealed.
  await friend.goto(`${SITE}/compare/?hotels=suspended-demo,shams-demo`);
  await friend.getByText(/مش موجود على الموقع دلوقتي/).waitFor();
  expect(!(await friend.content()).includes('فندق متوقف'), 'A hidden hotel was named.');

  // Videos: nothing reaches YouTube or Facebook before the press, and only the chosen one after it.
  const outside = [];
  await context.route(/youtube|facebook/, (route) => {
    outside.push(route.request().url());
    return route.abort();
  });
  await page.goto(`${SITE}/videos/`);
  await narrow('Videos');
  await button('شرم الشيخ').click();
  await page.getByRole('heading', { name: 'الغردقة بالليل' }).waitFor({ state: 'detached' });
  await page.goto(`${SITE}/hotels/shams-demo/`);
  await page.getByRole('heading', { name: 'شوفوا الفندق بالفيديو' }).waitFor();
  // Nearby places: nearest first, and nothing too far or checked too long ago.
  const nearby = page.locator('section').filter({ has: page.getByRole('heading', { name: 'تعملوا إيه قريب من الفندق؟' }) });
  expect((await nearby.getByRole('heading', { level: 3 }).allInnerTexts()).join() === 'رحلة مركب النموذج,متحف النموذج', 'The nearby places are wrong.');
  await nearby.getByText('نقطة البداية على بعد 3.2 كم').waitFor();
  await narrow('Nearby places');
  await page.waitForLoadState('networkidle');
  expect(outside.length === 0, 'A video site was called before the press.');
  await page.getByRole('button', { name: /شغّلوا الفيديو/ }).click();
  await page.locator('iframe').waitFor();
  expect(outside.length === 1 && outside[0].startsWith('https://www.youtube-nocookie.com/embed/aaaaaaaaaaa'), 'The wrong player was opened.');

  // Without scripts the whole list is still there.
  const plain = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await plain.goto(`${SITE}/hotels/`);
  expect((await plain.getByRole('article').count()) === 3, 'The list needs scripts.');
  console.log('OK: search, filters, favourites, comparison, videos and nearby places work from start to finish.');
} finally {
  await browser.close();
  server.close();
}
