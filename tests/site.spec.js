import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';

const screenshots = path.join(os.tmpdir(), 'sadie-g-tattoos-qa');
async function ready(page) {
  await page.goto('./');
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.querySelectorAll('img[src]')].map(img => {
      img.loading = 'eager';
      return img.decode();
    }));
  });
}
async function capture(page, name, fullPage = false) {
  await mkdir(screenshots, { recursive: true });
  await page.screenshot({ path: path.join(screenshots, name + '.png'), fullPage, animations: 'disabled' });
}

for (const width of [390, 768, 1440]) {
  test(`layout, gallery, navigation and enquiry at ${width}px`, async ({ page, context }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
    const errors = [];
    const requests = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('requestfailed', request => errors.push(request.url()));
    page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
    page.on('request', request => requests.push({ method: request.method(), url: request.url() }));
    await ready(page);
    await expect(page).toHaveTitle(/Sadie G Tattoos/);
    await expect(page.locator('h1')).toHaveText('Soft lines.Dark romance.');
    const layout = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > innerWidth,
      broken: [...document.images].filter(img => img.hasAttribute('src') && !img.naturalWidth).length,
      bodyFont: parseFloat(getComputedStyle(document.body).fontSize),
      inputFonts: [...document.querySelectorAll('input, select, textarea')].map(el => parseFloat(getComputedStyle(el).fontSize))
    }));
    expect(layout.overflow).toBe(false);
    expect(layout.broken).toBe(0);
    expect(layout.bodyFont).toBeGreaterThanOrEqual(16);
    expect(Math.min(...layout.inputFonts)).toBeGreaterThanOrEqual(16);
    await capture(page, `home-${width}`);
    await capture(page, `full-${width}`, true);

    if (width === 390) {
      const menu = page.getByRole('button', { name: 'Menu' });
      await menu.click();
      await expect(menu).toHaveAttribute('aria-expanded', 'true');
      await capture(page, 'mobile-menu');
      await page.keyboard.press('Escape');
      await expect(menu).toBeFocused();
      await expect(menu).toHaveAttribute('aria-expanded', 'false');
      await menu.click();
      await page.getByRole('navigation').getByRole('link', { name: 'The work' }).click();
      await expect(menu).toHaveAttribute('aria-expanded', 'false');
    } else await page.getByRole('navigation').getByRole('link', { name: 'The work' }).click();
    await expect(page).toHaveURL(/#work$/);
    await expect.poll(() => page.locator('#work').evaluate(el => Math.round(el.getBoundingClientRect().top))).toBeGreaterThanOrEqual(70);

    await page.getByRole('button', { name: 'Floral', exact: true }).click();
    await expect(page.locator('.gallery figure:visible')).toHaveCount(3);
    await page.getByRole('button', { name: 'Black & grey', exact: true }).click();
    await expect(page.locator('.gallery figure:visible')).toHaveCount(2);
    await page.getByRole('button', { name: 'All work', exact: true }).click();
    await expect(page.locator('.gallery figure:visible')).toHaveCount(6);
    const photo = page.getByRole('button', { name: 'Enlarge Peony in bloom' });
    await photo.click();
    await expect(page.getByRole('dialog', { name: 'Peony in bloom' })).toBeVisible();
    await expect(page.locator('#dialog-image')).toHaveAttribute('alt', /peony/);
    if (width === 390) await capture(page, 'mobile-gallery-dialog');
    await page.keyboard.press('Escape');
    await expect(photo).toBeFocused();
    await expect(page.locator('#photo-dialog')).not.toBeVisible();
    await photo.click();
    await page.getByRole('button', { name: 'Close photo' }).click();

    await page.getByRole('link', { name: 'Plan a small piece' }).click();
    await expect(page.getByLabel('Approximate size')).toHaveValue('Small — up to 10 cm');
    await page.getByRole('button', { name: 'Preview my idea' }).click();
    await expect(page.locator('#draft-dialog')).not.toBeVisible();
    await expect(page.getByLabel('The idea')).toBeFocused();
    await page.getByLabel('The idea').fill('A fine-line lily with a crescent moon');
    await page.getByLabel('Placement', { exact: true }).fill('Inner forearm');
    await page.getByRole('button', { name: 'Preview my idea' }).click();
    await expect(page.locator('#draft-dialog')).toBeVisible();
    await expect(page.getByLabel('Your enquiry draft')).toHaveValue(/fine-line lily[\s\S]*Inner forearm[\s\S]*Labelle, Cheadle/);
    await expect(page.locator('#draft-dialog')).toContainText('Nothing has been sent');
    await capture(page, `draft-${width}`);
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.getByRole('button', { name: 'Copy my idea' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Copied to your clipboard' })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('A fine-line lily');
    const booking = page.getByRole('link', { name: 'Continue to Get Ink' });
    await expect(booking).toHaveAttribute('href', 'https://www.getink.app/artists/sadiegtattoos');
    await expect(booking).toHaveAttribute('target', '_blank');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: 'Preview my idea' })).toBeFocused();
    await page.locator('summary').filter({ hasText: 'How do I enquire?' }).click();
    await expect(page.locator('details[open]')).toContainText('Get Ink page');
    expect(requests.filter(request => request.method !== 'GET')).toEqual([]);
    expect(requests.filter(request => !request.url.startsWith('http://127.0.0.1:4387/'))).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('keyboard access, reduced motion and clipboard fallback', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await ready(page);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto');
  await page.getByRole('link', { name: 'Explore a larger piece' }).click();
  await expect(page.getByLabel('Approximate size')).toHaveValue('Large — over 20 cm');
  await page.getByLabel('The idea').fill('          ');
  await page.getByLabel('Placement', { exact: true }).fill('Arm');
  await page.getByRole('button', { name: 'Preview my idea' }).click();
  await expect(page.locator('#draft-dialog')).not.toBeVisible();
  await page.getByLabel('The idea').fill('A full floral sleeve');
  await page.getByRole('button', { name: 'Preview my idea' }).click();
  await page.evaluate(() => { navigator.clipboard.writeText = async () => { throw Error('Clipboard unavailable'); }; });
  await page.getByRole('button', { name: 'Copy my idea' }).click();
  await expect(page.locator('#copy-status')).toContainText('Select and copy');
  await expect(page.getByLabel('Your enquiry draft')).toBeFocused();
  await page.getByRole('button', { name: 'Close draft' }).click();
});

test('core content and existing booking route work without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4387/1-/');
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Enquire on Get Ink' })).toBeVisible();
  await expect(page.getByRole('navigation')).toBeVisible();
  await expect(page.locator('#idea-form')).not.toBeVisible();
  await context.close();
});
