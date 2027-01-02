import { test, expect } from '@playwright/test';

// Zahlongus (Mathe-Lernspiel) unter /app/zahlongus/. Quelle: Repository acortese-wq/Pokemon_LP21,
// erzeugt mit «python3 tools/homepage_app.py public/app/zahlongus» (siehe docs/ZAHLONGUS.md).
const APP = '/app/zahlongus/';
// Zum Ausprobieren lässt sich die alte Version umstellen, z. B. ZAHLONGUS_ALT_URL=https://acortese-wq.github.io/Pokemon_LP21/zahlongus/
const LIVE = process.env.ZAHLONGUS_ALT_URL || 'https://tiefbauleitung.com/app/zahlongus/';

test('Zahlongus startet fehlerfrei und lädt nichts von fremden Servern', async ({ page }) => {
  const fehler: string[] = [];
  const fremd: string[] = [];
  page.on('pageerror', (e) => fehler.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
  page.on('request', (r) => { if (!r.url().startsWith('http://127.0.0.1') && !r.url().startsWith('data:')) fremd.push(r.url()); });
  const antwort = await page.goto(APP);
  expect(antwort?.status()).toBe(200);
  await page.fill('#pn', 'Testkind');
  await page.click('#nf button');
  await expect(page.locator('[data-act=play]')).toBeVisible();
  await page.click('[data-act=play]');
  await page.click('[data-act=startRound]');
  await page.waitForTimeout(800);
  expect(fehler).toEqual([]);
  expect(fremd).toEqual([]);
  const info = await page.goto(`${APP}info.html`);
  expect(info?.status()).toBe(200);
});

test('Zahlongus: jede Welt lässt sich wählen und startet fehlerfrei', async ({ page }) => {
  const fehler: string[] = [];
  page.on('pageerror', (e) => fehler.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
  await page.goto(APP);
  await page.fill('#pn', 'Testkind');
  await page.click('#nf button');
  await page.click('#worldBtn');
  const welten = await page.locator('.wb[data-arg]:not([data-arg=random])').evaluateAll((l) => l.map((e) => (e as HTMLElement).dataset.arg!));
  expect(welten.length).toBe(9);
  expect(await page.locator('.wb img').evaluateAll((l) => l.every((i) => (i as HTMLImageElement).naturalWidth > 0))).toBe(true);
  await page.click('[data-act=worldsBack]');
  for (const welt of welten) {
    await page.click('#worldBtn');
    await page.click(`.wb[data-arg=${welt}]`);
    await page.click('[data-act=play]');
    await page.click('[data-act=startRound]');
    await page.waitForTimeout(250);
    expect(await page.evaluate(() => (window as any).__zl.G.world)).toBe(welt);
    await page.click('[data-act=pause]');
    await page.click('[data-act=toHome]');
  }
  expect(fehler).toEqual([]);
});

// Schützt die Spielstände der Kinder: Ein Spielstand der Version, die gerade online ist,
// muss nach dem Update vollständig erhalten bleiben (neue Felder dürfen dazukommen).
test('Spielstand bleibt beim Update erhalten', async ({ page }) => {
  test.setTimeout(60_000);
  let alt = '';
  try { const r = await fetch(LIVE, { cache: 'no-store' }); if (r.ok) alt = await r.text(); } catch { /* offline */ }
  test.skip(!alt.includes('APP_VERSION'), 'Noch keine Version online, die einen Spielstand haben kann');

  const fehler: string[] = [];
  page.on('pageerror', (e) => fehler.push(e.message));
  // Die bisherige Version unter derselben Adresse ausliefern (auch für ihre eigene Update-Prüfung)
  const altRoute = /\/app\/zahlongus\/(\?.*)?$/;
  await page.route(altRoute, (r) => r.fulfill({ body: alt, contentType: 'text/html; charset=utf-8' }));
  await page.goto(APP);
  await page.waitForTimeout(800);
  if (await page.locator('#pn').isVisible()) { await page.fill('#pn', 'Testkind'); await page.click('#nf button'); }
  await page.evaluate(() => {
    const S = (window as any).__zl.S;
    S.stars = 77; S.wins = 3; S.color = 7; S.owned['🍀'] = 1; S.hat = '🍀';
    if (S.skills) S.skills['sub:hunderter'] = { r: 1, f: 2, w: 2, run: 0, weak: true, pin: false, ex: [], was: true };
  });
  await page.goto('about:blank'); // verlassen = speichern
  await page.goto(APP);
  await page.waitForTimeout(800);
  const vorher = await page.evaluate(() => JSON.parse(JSON.stringify((window as any).__zl.S)));
  await page.goto('about:blank');

  await page.unroute(altRoute); // jetzt die neue Version aus dem Build
  await page.goto(APP);
  await page.waitForTimeout(1500);
  const nachher = await page.evaluate(() => JSON.parse(JSON.stringify((window as any).__zl.S)));

  const fluechtig = new Set(['savedAt', 'time', 'lastVersion']); // lastVersion: zuletzt verwendete Version, ändert sich bei jedem Update
  const fehlt: string[] = [];
  const pruefe = (a: any, b: any, pfad: string) => {
    if (fluechtig.has(pfad.split('.').pop() || '')) return;
    if (a && typeof a === 'object' && !Array.isArray(a)) {
      if (!b || typeof b !== 'object') { fehlt.push(`${pfad}: fehlt`); return; }
      for (const k of Object.keys(a)) pruefe(a[k], b[k], pfad ? `${pfad}.${k}` : k);
    } else if (JSON.stringify(a) !== JSON.stringify(b)) fehlt.push(`${pfad}: vorher ${JSON.stringify(a)}, nachher ${JSON.stringify(b)}`);
  };
  pruefe(vorher, nachher, '');
  expect(nachher.name).toBe('Testkind');
  expect(fehlt).toEqual([]);
  expect(fehler).toEqual([]);
});
