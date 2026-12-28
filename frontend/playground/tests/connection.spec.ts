import { expect, test } from '@playwright/test';

test('checks the live backend on load and on request', async ({ page }) => {
  await page.goto('/playground.html');
  await expect(page.getByRole('status')).toHaveText('Verbunden');
  const nextCheck = page.waitForResponse(r => r.url().endsWith('/actuator/health'));
  await page.getByRole('button', { name: 'Erneut prüfen' }).click();
  expect(await (await nextCheck).json()).toEqual({ status: 'UP' });
  await expect(page.getByRole('status')).toHaveText('Verbunden');
});

test('shows a failed check and recovers after retry', async ({ page }) => {
  await page.route('**/actuator/health', route => route.abort());
  await page.goto('/playground.html');
  await expect(page.getByRole('status')).toHaveText('Verbindung fehlgeschlagen');
  await page.unroute('**/actuator/health');
  await page.getByRole('button', { name: 'Erneut prüfen' }).click();
  await expect(page.getByRole('status')).toHaveText('Verbunden');
});

test('shows a pending check and distinguishes a non-ready service', async ({ page }) => {
  let finish!: () => void;
  const pending = new Promise<void>(resolve => { finish = resolve; });
  await page.route('**/actuator/health', async route => {
    await pending;
    await route.fulfill({ json: { status: 'UNKNOWN' } });
  });
  await page.goto('/playground.html');
  await expect(page.getByRole('status')).toHaveText('Prüfung läuft');
  await expect(page.getByRole('button', { name: 'Erneut prüfen' })).toBeDisabled();
  finish();
  await expect(page.getByRole('status')).toHaveText('Dienst nicht bereit');
});
