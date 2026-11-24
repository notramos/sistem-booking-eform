import { expect, test } from '@playwright/test';

test('login membuka dashboard dan kalender tanpa error browser', async ({ page }) => {
  const browserErrors: string[] = [];
  const unauthorizedRequests: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') browserErrors.push(message.text());
  });
  page.on('pageerror', (error) => browserErrors.push(error.message));
  page.on('response', (response) => {
    if (response.status() === 401) unauthorizedRequests.push(response.url());
  });

  await page.goto('/login');
  await page.getByLabel('Email atau username').fill('itadmin.demo');
  await page.locator('input[name="password"]').fill('AlbertusKU2026!');
  await page.getByRole('button', { name: 'Masuk', exact: true }).click();

  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole('heading', { name: /Selamat datang/i })).toBeVisible();
  browserErrors.length = 0;
  unauthorizedRequests.length = 0;

  const agreement = page.getByRole('heading', { name: 'Tata Tertib Penggunaan Aplikasi' });
  if (await agreement.isVisible().catch(() => false)) {
    await page.getByRole('checkbox', { name: /menyetujui tata tertib/i }).check();
    await page.getByRole('button', { name: 'Saya Setuju' }).click();
  }

  await page.getByRole('link', { name: /Kalender ruangan/i }).first().click();
  await expect(page).toHaveURL(/\/booking\/calendar$/);
  await expect(page.getByRole('heading', { name: 'Peminjaman Ruangan' })).toBeVisible({ timeout: 15_000 });

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Peminjaman Ruangan' })).toBeVisible({ timeout: 15_000 });
  expect(browserErrors).toEqual([]);
  expect(unauthorizedRequests).toEqual([]);
});
