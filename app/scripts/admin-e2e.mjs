// Signs in to the admin with a real local Supabase: password, two-step setup,
// sign out, sign in again. Used by .github/workflows/database.yml.
import { createHmac } from 'node:crypto';
import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright-core';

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

  await page.getByRole('button', { name: 'خروج' }).click();
  await title('تسجيل الدخول');
  await signIn(password);
  await title('اكتب كود التحقق');
  // Codes work once, so wait for the next one.
  await page.waitForTimeout(30000 - (Date.now() % 30000) + 500);
  await enter(totp(secret));
  await title('الفنادق');
  console.log('OK: two-step sign-in works from start to finish.');
} finally {
  await browser.close();
  server.close();
}
