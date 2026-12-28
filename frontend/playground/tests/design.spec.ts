import { expect, test } from '@playwright/test';

for (const width of [1440, 390]) {
  test('whole-basket journey and accessible tour at ' + width, async ({page}) => {
    await page.setViewportSize({width, height: 900});
    await page.emulateMedia({reducedMotion:'reduce'});
    const writes: string[] = [];
    page.on('request', r => { if (r.method() !== 'GET') writes.push(new URL(r.url()).pathname); });
    await page.goto('/');
    await expect(page.getByRole('link', {name:'Warum BasketFlow?'})).toBeVisible();
    await expect(page.getByText('Wie die Idee entstand')).toBeVisible();
    const summary = page.locator('#answer');
    await expect(summary).toContainText('Freitag, 17:00–19:00 Uhr');
    await expect(page.locator('#ticketValue')).toHaveText(await summary.innerText());
    const nextResponse = page.waitForResponse(r => r.url().endsWith('/fulfillment/options'));
    await page.getByRole('button',{name:'Vollmilch mehr'}).click();
    const result = await (await nextResponse).json();
    expect(result.options[0]).toMatchObject({slotId:'BS-SA', availability:'FORECAST'});
    await expect(summary).toHaveText('Voraussichtlich: Samstag, 09:00–11:00 Uhr');
    await expect(page.locator('#summary')).toContainText('Bestand an Vollmilch');
    await expect(page.locator('#ticketValue')).toHaveText(await summary.innerText());
    await page.getByRole('button',{name:'Rückgängig'}).click();
    await expect(summary).toContainText('Freitag');
    await page.locator('#guide').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#more')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#less')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button',{name:'Fertig'})).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#guide')).toBeFocused();
    await page.locator('#tourTop').click();
    await expect(page.locator('#more')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.locator('#tourTop')).toBeFocused();
    await page.getByRole('button',{name:'Woher kommen die Daten?'}).click();
    await expect(page.locator('#source')).toContainText('lokale BasketFlow-Core');
    await page.getByRole('button',{name:'Packzeit'}).click();
    await expect(page.locator('#packingCopy')).toBeVisible();
    await page.getByLabel('Produkt hinzufügen').selectOption('P01');
    await page.getByRole('button',{name:'Äpfel mehr'}).click();
    await page.getByRole('button',{name:'Zurücksetzen'}).click();
    await expect(page.getByRole('button',{name:'Äpfel mehr'})).toHaveCount(0);
    await expect(summary).toContainText('Freitag');
    expect(writes.length).toBeGreaterThan(1);
    expect(writes.every(p => p === '/api/v1/fulfillment/options')).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test('works without a postcode and handles an empty basket, missing photo, API failure and retry', async ({page}) => {
  await page.route('**/media/milk.webp', route => route.fulfill({status:404}));
  await page.goto('/');
  const summary = page.locator('#answer');
  await expect(summary).toContainText('Freitag');
  await expect(page.locator('.placeholder')).toHaveCount(1);
  await expect(page.getByText(/Postleitzahl|4051|4001/)).toHaveCount(0);
  for (const name of ['Vollmilch','Ruchbrot','Rispentomaten']) {
    await page.getByRole('button',{name:name+' entfernen'}).click();
  }
  await expect(summary).toHaveText('Dein Warenkorb ist leer.');
  await page.route('**/fulfillment/options', r => r.fulfill({status:503}));
  await page.getByRole('button',{name:'Zurücksetzen'}).click();
  await expect(summary).toContainText('nicht erreichbar');
  await expect(page.locator('#slots .slot')).toHaveCount(0);
  await page.unroute('**/fulfillment/options');
  await page.getByRole('button',{name:'Erneut versuchen'}).click();
  await expect(summary).toContainText('Freitag');
});

test('discards obsolete checks and uses backend media for all seven images', async ({page,request}) => {
  const media = new Set<string>();
  page.on('response', r => {
    const path = new URL(r.url()).pathname;
    if (path.startsWith('/media/') && r.ok()) media.add(path);
  });
  await page.goto('/');
  await expect(page.locator('#answer')).toContainText('Freitag');
  let release!: () => void;
  const gate = new Promise<void>(resolve => release = resolve);
  let checks = 0;
  await page.route('**/fulfillment/options', async route => {
    checks++;
    if (checks === 1) await gate;
    await route.continue();
  });
  await page.locator('#more').click();
  await expect(page.locator('#answer')).toContainText('geprüft');
  await expect(page.locator('#ticketValue')).not.toContainText('Freitag');
  await page.locator('#less').click();
  await expect(page.locator('#answer')).toContainText('Freitag');
  release();
  await page.locator('#prinzip').scrollIntoViewIfNeeded();
  await expect.poll(() => media.size).toBe(7);
  expect(checks).toBe(2);
  await expect(page.locator('#answer')).toContainText('Freitag');
  const image = await request.get('/media/hero.webp');
  expect(image.headers()['content-type']).toBe('image/webp');
  expect(image.headers()['cache-control']).toMatch(/max-age=/);
  expect((await request.get('/media/missing.webp')).status()).toBe(404);
});

test('distinguishes unchanged and impossible baskets and recovers from timeout', async ({page}) => {
  await page.goto('/');
  await expect(page.locator('#answer')).toContainText('Freitag');
  await page.getByRole('button',{name:'Ruchbrot mehr'}).click();
  await expect(page.locator('#summary')).toContainText('früheste Termin bleibt gleich');
  await page.getByLabel('Produkt hinzufügen').selectOption('P21');
  await expect(page.locator('#answer')).toHaveText('Kein Lieferfenster für den ganzen Einkauf.');
  // Leave the response pending until HttpClient cancels it at its deadline.
  await page.route('**/fulfillment/options', () => {});
  await page.getByRole('button',{name:'Zurücksetzen'}).click();
  await expect(page.locator('#answer')).toContainText('nicht erreichbar', {timeout:12000});
  await page.unroute('**/fulfillment/options');
  await page.getByRole('button',{name:'Erneut versuchen'}).click();
  await expect(page.locator('#answer')).toContainText('Freitag');
});

for (const width of [1440, 768, 390, 320]) {
  test('centres section links and loads all seven images before scrolling at ' + width, async ({page}) => {
    await page.setViewportSize({width, height:844});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto('/');
    await expect(page.locator('#answer')).toContainText('Freitag');
    await expect.poll(() => page.locator('main img').evaluateAll(images =>
      images.filter(image => image instanceof HTMLImageElement && image.naturalWidth > 0).length
    )).toBe(7);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);

    const nav = page.getByRole('navigation', {name:'Hauptnavigation'});
    const box = await nav.boundingBox();
    expect(box).not.toBeNull();
    expect(Math.abs(box!.x + box!.width / 2 - width / 2)).toBeLessThan(1);
    for (const link of await nav.getByRole('link').all()) {
      const rect = await link.boundingBox();
      expect(rect!.height).toBe(40);
    }
    const project = nav.getByRole('link', {name:'Projekt'});
    await project.click();
    await expect(project).toHaveAttribute('aria-current','location');
    const active = await nav.locator('.cursor').boundingBox();
    const tab = await project.boundingBox();
    expect(Math.abs(active!.x - tab!.x)).toBeLessThan(1);
  });
}
