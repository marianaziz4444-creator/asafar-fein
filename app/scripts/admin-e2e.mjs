// Signs in to the admin with a real local Supabase: password, two-step setup,
// sign out, sign in again. Used by .github/workflows/database.yml.
import { exec } from 'node:child_process';
import { createHmac } from 'node:crypto';
import { createServer } from 'node:http';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { promisify } from 'node:util';
import sharp from 'sharp';
import { chromium } from 'playwright-core';

const run = promisify(exec);
const { E2E_EMAIL: email, E2E_PASSWORD: password } = process.env;
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', woff2: 'font/woff2' };

const server = createServer((req, res) => {
  const path = new URL(req.url, 'http://x').pathname;
  const file = join('out', path.endsWith('/') ? `${path}index.html` : path);
  if (!existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': TYPES[file.split('.').pop()] ?? 'application/octet-stream' }).end(readFileSync(file));
}).listen(4300);

function totp(secret, at = Date.now()) {
  const bits = [...secret].map((c) => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c).toString(2).padStart(5, '0')).join('');
  const key = Buffer.from(bits.match(/.{8}/g).map((b) => parseInt(b, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(at / 30000)));
  const hash = createHmac('sha1', key).update(counter).digest();
  const offset = hash[19] & 15;
  return String((hash.readUInt32BE(offset) & 0x7fffffff) % 1e6).padStart(6, '0');
}

const browser = await chromium.launch({ channel: 'chrome' }); // already on GitHub's machines;
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 800 } });
  page.on('pageerror', (e) => { throw e; });
  const title = (name) => page.getByRole('heading', { name }).waitFor({ timeout: 15000 });
  const signIn = async (secretWord) => {
    await page.getByLabel('الإيميل').fill(email);
    await page.getByLabel('كلمة السر').fill(secretWord);
    await page.getByRole('button', { name: 'دخول' }).click();
  };
  const enter = async (code) => {
    await page.getByLabel(/الكود اللي ظاهر/).fill(code);
    await page.getByRole('button', { name: 'تأكيد' }).click();
  };

  await page.goto('http://localhost:4300/admin/');
  await title('تسجيل الدخول');
  await signIn('wrong password');
  await page.getByText('الإيميل أو كلمة السر غلط.').waitFor();
  await signIn(password);
  await title('فعّل التحقق بخطوتين');
  // Leaving halfway must not lock the person out.
  await page.reload();
  await title('فعّل التحقق بخطوتين');
  const drawn = await page.getByAltText('كود الإضافة لتطبيق التحقق').evaluate((img) => img.decode().then(() => img.naturalWidth > 0, () => false));
  if (!drawn) throw new Error('The QR code is not visible.');
  const secret = await page.locator('details code').textContent();
  await enter(totp(secret, Date.now() - 3600_000));
  await page.getByText(/الكود غلط أو وقته خلص/).waitFor();
  await enter(totp(secret));
  await title('الفنادق');
  await page.reload();
  await title('الفنادق');

  // Add a hotel: refused when incomplete, saved as a draft, then completed.
  const answer = (fact, state) => page.getByRole('group', { name: fact, exact: true }).getByText(state, { exact: true }).click();
  const fill = (label, value) => page.getByLabel(label, { exact: true }).fill(value);
  const save = async () => {
    await page.getByRole('button', { name: 'احفظ' }).click();
    await page.getByText('اتحفظ.').waitFor();
  };
  const today = new Date().toISOString().slice(0, 10);

  // Connect the site. The workflow points Cloudflare's address at this machine, where
  // nothing answers, so the link is saved and the admin must say the call failed.
  await fill('لينك Deploy Hook', 'https://example.com/not-a-hook');
  await page.getByRole('button', { name: 'وصّل الموقع' }).click();
  await page.getByText(/ده مش لينك Deploy Hook/).waitFor();
  await fill('لينك Deploy Hook', 'https://api.cloudflare.com/client/v4/workers/builds/deploy_hooks/test');
  await page.getByRole('button', { name: 'وصّل الموقع' }).click();
  await page.getByText(/Cloudflare رفض آخر تحديث/).waitFor();

  // A city's introduction stays hidden until it has a dated source.
  await page.getByRole('link', { name: 'مقدمة صفحة شرم الشيخ' }).click();
  await title('مقدمة صفحة شرم الشيخ');
  await fill('المقدمة', 'مقدمة تجريبية طويلة كفاية عشان تعدي شرط الأربعين حرف.');
  await page.getByRole('button', { name: 'انشر المقدمة' }).click();
  await page.getByText(/عشان تنزل/).waitFor();
  await page.getByRole('button', { name: 'احفظها كمسودة' }).click();
  await page.getByText('اتحفظت كمسودة.').waitFor();
  await fill('المصدر', 'مثال: زيارة');
  await fill('تاريخ المراجعة', today);
  await page.getByRole('button', { name: 'انشر المقدمة' }).click();
  await page.getByText('ظاهرة على الموقع دلوقتي.').waitFor();
  await page.getByRole('link', { name: 'كل الفنادق' }).click();
  await title('الفنادق');

  // A video of the city: a page link is refused, and the saved address is tidy.
  await page.getByRole('link', { name: 'الفيديوهات' }).click();
  await title('الفيديوهات');
  await page.getByRole('link', { name: 'ضيف فيديو' }).click();
  await title('فيديو جديد');
  await fill('لينك الفيديو', 'https://www.youtube.com/@asafer_fen');
  await fill('العنوان', 'فيديو النموذج');
  await page.getByLabel('بيعرض إيه؟', { exact: true }).selectOption('sharm');
  await page.getByLabel('مين صوّره؟', { exact: true }).selectOption('own');
  await page.getByRole('button', { name: 'انشر الفيديو' }).click();
  await page.getByText(/مش لفيديو واحد/).waitFor();
  await fill('لينك الفيديو', 'https://youtube.com/shorts/aaaaaaaaaaa?si=tracking');
  await page.getByRole('button', { name: 'انشر الفيديو' }).click();
  await page.getByText('اتحفظ، وهيظهر على الموقع خلال دقايق.').waitFor();
  if ((await page.getByLabel('لينك الفيديو', { exact: true }).inputValue()) !== 'https://www.youtube.com/shorts/aaaaaaaaaaa') throw new Error('The address was not tidied.');
  await page.getByRole('link', { name: 'كل الفيديوهات' }).click();
  await page.getByRole('link', { name: 'فيديو النموذج' }).waitFor();
  await page.getByRole('link', { name: 'كل الفنادق' }).click();
  await title('الفنادق');

  await page.getByRole('link', { name: 'ضيف فندق' }).click();
  await title('فندق جديد');
  await page.getByRole('button', { name: 'احفظ' }).click();
  await page.getByText('اكتب اسم الفندق.').waitFor();
  await fill('الاسم بالعربي', 'فندق النموذج');
  await fill('أسماء تانية، كل اسم في سطر', 'Demo Hotel');
  if ((await page.getByLabel('عنوان الصفحة في اللينك').inputValue()) !== 'demo-hotel') throw new Error('No page address was suggested.');
  await page.getByLabel('المدينة', { exact: true }).selectOption('sharm');
  await save();
  await title('فندق النموذج');
  await page.getByText('محتاج 8 معلومات على الأقل ليها مصدر وتاريخ.').waitFor();

  await fill('المنطقة', 'نبق');
  await fill('العنوان', 'عنوان نموذج');
  await fill('مكانه على الخريطة', '27.99, 34.43');
  await fill('وصف الفندق', 'وصف تجريبي طويل كفاية عشان يعدي شرط الأربعين حرف.');
  await page.getByLabel('جه منين؟').selectOption('directory');
  await fill('المصدر بالتفصيل', 'مثال: دليل الوزارة');
  await fill('راجعته يوم', today);
  await page.getByLabel('اتأكدنا إزاي؟').selectOption('hotel_letter');
  await fill('تاريخ التأكيد', today);
  await fill('التفاصيل', 'مثال: رد من الفندق');
  for (const fact of ['الشط', 'الأكل', 'Aqua park', 'Kids club', 'Wi-Fi', 'جيم', 'Spa']) await answer(fact, 'فيه');
  await answer('Diving', 'مفيش');
  await answer('Snorkeling', 'لسه بنتأكد');
  await page.getByRole('button', { name: 'احفظ' }).click();
  await page.getByText('اكتب المصدر والتاريخ، أو اختار "لسه بنتأكد".').first().waitFor();
  // The page moves to the first mistake; typing before that would land in the wrong place.
  await page.waitForFunction(() => document.activeElement?.closest('fieldset[id^=fact-]'));
  await fill('مصدر واحد لكذا معلومة', 'مثال: رد من الفندق');
  await fill('تاريخ المصدر ده', today);
  await page.getByRole('button', { name: /حطه في المعلومات/ }).click();
  // A con needs something behind it, and then appears on the page with it.
  await page.getByRole('button', { name: 'ضيف عيب' }).click();
  await fill('الملاحظة', 'مفيش Diving جوه الفندق');
  await page.getByRole('button', { name: 'احفظ' }).click();
  await page.getByText('اختار الملاحظة دي مبنية على إيه.').waitFor();
  await page.waitForFunction(() => document.activeElement?.closest('fieldset[id^=point-]'));
  await page.getByLabel('مبنية على إيه؟').selectOption('diving');
  await save();
  await page.getByLabel(/قارنت الاسم والمكان/).check();
  await page.getByRole('button', { name: 'أكّد الفندق' }).click();
  await page.getByText('مسودة، اتأكدنا منه').waitFor();
  const missing = await page.getByLabel('ناقص', { exact: true }).count();
  if (missing) throw new Error(`${missing} requirements are still missing.`);

  await page.getByRole('button', { name: 'شوفه قبل ما ينزل' }).click();
  await page.getByText('فيه إيه في الفندق؟').waitFor();
  await page.reload();
  await page.getByLabel('المنطقة').waitFor();
  if ((await page.getByLabel('المنطقة').inputValue()) !== 'نبق') throw new Error('The saved hotel did not come back.');

  // A phone photo with its location inside, which must not reach the store or the site.
  const original = await sharp({ create: { width: 2400, height: 1500, channels: 3, background: '#3a9bd0' } })
    .withExif({ IFD0: { Copyright: 'hidden-detail' } }).jpeg().toBuffer();
  const photoStore = (path) => fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/authenticated/hotel-photos/${path}`, {
    headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_KEY },
  });
  await page.getByLabel('مين ادّى الإذن؟').selectOption('hotel_permission');
  await fill('اسم صاحب الصور', 'إدارة فندق النموذج');
  await fill('الإذن موجود فين؟', 'مثال: إيميل من الفندق');
  await fill('تاريخ الإذن', today);
  const uploaded = page.waitForResponse((r) => r.url().includes('/storage/v1/object/hotel-photos/') && r.request().method() === 'POST');
  await page.getByLabel('اختار الصور').setInputFiles([{ name: 'photo.jpg', mimeType: 'image/jpeg', buffer: original }]);
  const photoPath = (await uploaded).url().split('/hotel-photos/')[1];
  await page.getByText('مستنية اعتماد').waitFor();
  await page.getByLabel('الصورة دي فيها إيه؟').fill('بيسين فندق النموذج');
  await page.getByRole('button', { name: /اعتمدها/ }).click();
  await page.getByText('معتمدة').waitFor();
  if ((await photoStore(photoPath)).ok) throw new Error('A visitor can read the photo of a hidden hotel.');

  // A place near it: refused when it is in another city, then saved, pictured, linked and published.
  const hotelEditor = page.url();
  await page.goto('http://localhost:4300/admin/#/activities');
  await page.getByRole('link', { name: 'ضيف مكان' }).click();
  await title('مكان جديد');
  await fill('الاسم', 'متحف النموذج');
  await page.getByLabel('النوع', { exact: true }).selectOption('museum');
  await page.getByLabel('المدينة', { exact: true }).selectOption('sharm');
  await fill('مكانه على الخريطة', '29.96, 31.43');
  await page.getByRole('button', { name: 'احفظه كمسودة' }).click();
  await page.getByText(/المكان ده بعيد عن شرم الشيخ/).waitFor();
  await fill('مكانه على الخريطة', '28.0, 34.4');
  await fill('الوصف', 'وصف تجريبي للمتحف، طويل كفاية عشان يعدي الشرط.');
  await page.getByLabel('الطريقة', { exact: true }).selectOption('own_visit');
  await fill('المصدر', 'مثال: زيارة');
  await fill('راجعته يوم', today);
  await page.getByRole('button', { name: 'احفظه كمسودة' }).click();
  await page.getByText('اتحفظ كمسودة.').waitFor();
  await fill('الصورة فيها إيه؟', 'مدخل متحف النموذج');
  await page.getByLabel('مين ادّى الإذن؟').selectOption('own_photo');
  await fill('اسم صاحب الصورة', 'فريق الموقع');
  await fill('الإذن موجود فين؟', 'مثال: صورتنا');
  await fill('تاريخ الإذن', today);
  await page.getByLabel('اختار الصورة').setInputFiles([{ name: 'place.jpg', mimeType: 'image/jpeg', buffer: original }]);
  await page.getByRole('button', { name: 'شيل الصورة' }).waitFor();
  await page.getByRole('checkbox', { name: /فندق النموذج/ }).check();
  await page.getByRole('button', { name: 'أكّده وانشره' }).click();
  await page.getByText(/وهيظهر في صفحات الفنادق المختارة/).waitFor();
  await page.goto(hotelEditor);
  await page.getByRole('checkbox', { name: /متحف النموذج/, checked: true }).waitFor();

  // Publish it, build the site from the database, then take it down again.
  const published = () => JSON.parse(readFileSync('src/data/hotels.json', 'utf8')).map((h) => h.slug).join();
  await page.getByLabel(/قريت الوصف/).check();
  await page.getByLabel(/شوفت الصفحة/).check();
  await page.getByRole('button', { name: 'انشر الفندق' }).click();
  await page.getByText('بينزل على الموقع.').waitFor();
  await run('npm run build');
  if (published() !== 'demo-hotel') throw new Error('The published hotel did not reach the build.');
  await page.reload();
  await page.getByText('ظاهر على الموقع دلوقتي.').waitFor();
  const stored = await photoStore(photoPath);
  if (!stored.ok) throw new Error(`The site build cannot read an approved photo: ${stored.status}`);
  const details = await sharp(Buffer.from(await stored.arrayBuffer())).metadata();
  if (details.exif || details.width !== 2000) throw new Error('The photo was not cleaned and resized before upload.');
  const visitor = await browser.newPage();
  await visitor.goto('http://localhost:4300/hotels/demo-hotel/');
  await visitor.getByRole('heading', { name: 'فندق النموذج' }).waitFor();
  if (!(await visitor.getByAltText('بيسين فندق النموذج').first().evaluate((img) => img.decode().then(() => img.naturalWidth > 0)))) throw new Error('The photo is not on the page.');
  await visitor.getByText('مفيش Diving جوه الفندق').waitFor();
  await visitor.getByText('على بعد 3.1 كم').waitFor();
  if (!(await visitor.getByAltText('مدخل متحف النموذج').evaluate((img) => img.decode().then(() => img.naturalWidth > 0)))) throw new Error('The picture of the place is not on the page.');
  await visitor.goto('http://localhost:4300/destinations/sharm/');
  await visitor.getByText(/مقدمة تجريبية طويلة/).waitFor();
  await visitor.getByRole('heading', { name: 'فيديو النموذج' }).waitFor();

  // The visits above were counted, and the admin shows them by name.
  await visitor.waitForLoadState('networkidle');
  const editor = page.url();
  await page.goto('http://localhost:4300/admin/#/numbers');
  await page.locator('section').filter({ hasText: 'أكتر فنادق اتفتحت' }).getByText('فندق النموذج').waitFor();
  await page.locator('section').filter({ hasText: 'جم منين؟' }).getByText('كتبوا اللينك أو فتحوه من برنامج').waitFor();

  // The report form is closed on the live site. This test opens it, sends a report and closes that.
  await visitor.goto('http://localhost:4300/hotels/demo-hotel/');
  await visitor.getByText('لقيتوا حاجة غلط؟ بلّغونا').click();
  await visitor.getByRole('button', { name: 'ابعتوا البلاغ' }).click();
  await visitor.getByText('اختاروا نوع المشكلة.').waitFor();
  await visitor.getByLabel('إيه المشكلة؟').selectOption('wrong_info');
  await visitor.getByLabel('اكتبوا التفاصيل').fill('بلاغ تجريبي عن الفندق');
  await visitor.getByLabel('الإيميل').fill('visitor@example.com');
  await visitor.getByRole('button', { name: 'ابعتوا البلاغ' }).click();
  await visitor.getByText('وصلنا البلاغ').waitFor();
  await page.goto('http://localhost:4300/admin/#/');
  await page.getByRole('link', { name: 'البلاغات (1)' }).click();
  await page.getByText('بلاغ تجريبي عن الفندق').waitFor();
  await page.getByRole('link', { name: 'visitor@example.com' }).waitFor();
  await page.getByRole('button', { name: 'اتصلّحت' }).click();
  await page.getByText('مفيش بلاغات مفتوحة.').waitFor();
  await page.goto(editor);
  await page.getByText('ظاهر على الموقع دلوقتي.').waitFor();

  await fill('وصف الفندق', 'قصير');
  await page.getByRole('button', { name: 'احفظ' }).click();
  await page.getByText(/هينقّصه شرط/).waitFor();
  await page.reload();
  await fill('ليه هتوقّفه؟', 'سبب تجريبي');
  await page.getByRole('button', { name: 'وقّف الفندق' }).click();
  await page.getByText('بيتشال من الموقع.').waitFor();
  await run('npm run build');
  if (published() !== '') throw new Error('The suspended hotel is still in the build.');
  if ((await fetch('http://localhost:4300/hotels/demo-hotel/')).status !== 404) throw new Error('The suspended hotel still has a page.');
  if (readdirSync('out/photos').length > 0 || (await photoStore(photoPath)).ok) throw new Error('The suspended hotel still shows its photo.');
  await page.reload();
  await page.getByText('مش ظاهر على الموقع.').waitFor();
  await page.getByText('سجل التغييرات').click();
  await page.getByText('السبب: سبب تجريبي').waitFor();

  await page.getByRole('link', { name: 'كل الفنادق' }).click();
  await title('الفنادق');
  await page.getByRole('link', { name: 'فندق النموذج' }).waitFor();

  await page.getByRole('button', { name: 'خروج' }).click();
  await title('تسجيل الدخول');
  await signIn(password);
  await title('اكتب كود التحقق');
  // Codes work once, so wait for the next one.
  await page.waitForTimeout(30000 - (Date.now() % 30000) + 500);
  await enter(totp(secret));
  await title('الفنادق');
  console.log('OK: two-step sign-in, adding, publishing and suspending a hotel work from start to finish.');
} finally {
  await browser.close();
  server.close();
}
