import { expect, test } from '@playwright/test';

test('displays the supplied design and switches the example basket', async ({page}) => {
  await page.goto('/');
  await expect(page).toHaveTitle('BasketFlow · Liefertermine für deinen Einkauf');
  await page.locator('#more').click();
  await expect(page.locator('#qty')).toHaveText('2');
  await expect(page.locator('#answer')).toContainText('Samstag');
  await page.locator('#less').click();
  await expect(page.locator('#answer')).toContainText('Freitag');
  await page.locator('#tourTop').click();
  await expect(page.locator('#walk')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#walk')).toBeHidden();
});
