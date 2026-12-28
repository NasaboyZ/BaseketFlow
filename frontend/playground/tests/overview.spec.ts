import { expect, test } from '@playwright/test';

test('compares real stock and plans the basket for two zones', async ({ page }) => {
  await page.goto('/playground.html');
  await expect(page.getByRole('heading', {name: 'Logistikübersicht'})).toBeVisible();
  const apples = page.getByRole('row').filter({hasText:'Äpfel'});
  await expect(apples.getByRole('cell').last()).toHaveText('34');
  await page.getByLabel('Lagerstandort').selectOption('B');
  await expect(apples.getByRole('cell').last()).toHaveText('0');
  await expect(page.getByText('Prognose', {exact:true})).toBeVisible();
  await page.getByLabel('Liefergebiet').selectOption('Z2');
  await expect(page.getByText('Demolager Chriesital', {exact:true}).last()).toBeVisible();
  await expect(page.getByText('Prognose', {exact:true})).toHaveCount(0);
});

test('keeps warehouse and delivery options reachable on a phone', async ({ page }) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('/playground.html');
  await expect(page.getByRole('heading', {name: 'Lagerbestand'})).toBeVisible();
  await page.getByText('Ausgeschlossene Fenster', {exact:false}).click();
  await expect(page.getByText(/Transport ausgebucht/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
