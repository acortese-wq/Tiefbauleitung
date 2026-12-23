import { test, expect } from '@playwright/test';

// Tempo und Ruhe beim Laden. Das HTML steht ab dem ersten Bild im fertigen Zustand (eingeklappt, gekürzt, vorgewählt);
// die Fassung ohne JavaScript entsteht nur über @media (scripting: none). Sonst springt die Seite, sobald ein Skript umbaut.
const SEITEN = [
  '/', '/projekte/', '/leistungen/', '/kontakt/', '/profil/', '/kompetenzen/', '/kompetenzen/netzinfrastruktur-leitungsbau/',
  '/ki-labor/', '/ki-labor/werkbank/', '/ki-labor/gesetzespruefung/', '/ki-labor/nutzenrechner/', '/ki-labor/radar/', '/netzbau-quiz/',
];

for (const pfad of SEITEN) {
  test(`${pfad} springt beim Laden nicht, auch wenn die Skripte spät kommen`, async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { sprung: number };
      w.sprung = 0;
      new PerformanceObserver((liste) => {
        for (const e of liste.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!e.hadRecentInput) w.sprung += e.value;
      }).observe({ type: 'layout-shift', buffered: true });
    });
    await page.route('**/*.js', async (r) => { await new Promise((x) => setTimeout(x, 700)); await r.continue(); });
    await page.goto(pfad, { waitUntil: 'load' });
    await page.waitForTimeout(500);
    // Google wertet bis 0.1 als gut; hier strenger, damit ein Rückfall früh auffällt
    expect(await page.evaluate(() => (window as unknown as { sprung: number }).sprung)).toBeLessThan(0.03);
  });
}

test('Referenzseite lädt nur Bilder, die zu sehen sind: auf dem Handy ohne Karte und in passender Grösse', async ({ page, isMobile }) => {
  const bilder: { pfad: string; bytes: number }[] = [];
  page.on('response', async (r) => {
    if (r.request().resourceType() !== 'image' || !r.ok()) return;
    bilder.push({ pfad: new URL(r.url()).pathname, bytes: (await r.body().catch(() => Buffer.alloc(0))).length });
  });
  await page.goto('/projekte/', { waitUntil: 'networkidle' });
  expect(bilder.length).toBeGreaterThan(3);
  expect(bilder.filter((b) => b.pfad.endsWith('-960.webp')).map((b) => b.pfad)).toEqual([]);
  // Vor Dezember 2026 waren es auf dem Handy 1.5 MB
  if (isMobile) expect(bilder.reduce((s, b) => s + b.bytes, 0)).toBeLessThan(850_000);
  // Karte: auf breiten Bildschirmen beim Hinscrollen, auf dem Handy erst auf Wunsch
  const karteGeladen = () => bilder.some((b) => b.pfad.startsWith('/bilder/karte/'));
  await page.locator('#referenzobjekte article:visible').nth(3).scrollIntoViewIfNeeded();
  if (isMobile) {
    await page.waitForLoadState('networkidle');
    expect(karteGeladen()).toBe(false);
    await page.locator('#referenzobjekte').getByRole('button', { name: /^Karte/ }).click();
  }
  await expect.poll(karteGeladen).toBe(true);
});

test('Interne Seiten werden beim Zeigen auf den Link vorausgeladen', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Zeigen gibt es nur mit Maus');
  await page.goto('/', { waitUntil: 'networkidle' });
  const anfrage = page.waitForRequest((r) => new URL(r.url()).pathname === '/leistungen/');
  await page.getByRole('navigation', { name: 'Hauptnavigation' }).getByRole('link', { name: 'Leistungen', exact: true }).hover();
  await anfrage;
});

test('Sprungmarken landen knapp unter der Kopfzeile', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); // Endlage messen, nicht die Bewegung dorthin
  for (const ziel of ['/kontakt/#anfrage', '/leistungen/#pruefung', '/leistungen/#ablauf', '/profil/#stationen', '/ki-labor/#einsatzfelder', '/projekte/#werkzeugkasten']) {
    await page.goto(ziel);
    const oben = () => page.locator(':target').evaluate((e) => Math.round(e.getBoundingClientRect().top));
    await expect.poll(oben, { message: ziel }).toBeGreaterThanOrEqual(56);
    await expect.poll(oben, { message: ziel }).toBeLessThanOrEqual(110);
  }
});

test('Links im ganzen Auftritt: jede Sprungmarke gibt es, vor und nach Links fehlt kein Leerschlag', async ({ request }) => {
  const seiten = new Map<string, string>();
  const offen = ['/'];
  while (offen.length) {
    const pfad = offen.shift()!;
    if (seiten.has(pfad)) continue;
    const r = await request.get(pfad);
    if (!(r.headers()['content-type'] ?? '').includes('text/html')) { seiten.set(pfad, ''); continue; }
    const html = await r.text();
    seiten.set(pfad, html);
    for (const [, h] of html.matchAll(/<a\b[^>]*?\shref="(\/[^"#?]*)/g)) if (!seiten.has(h)) offen.push(h);
  }
  const fehlt: string[] = [];
  for (const [pfad, html] of seiten) {
    for (const [, ziel, anker] of html.matchAll(/<a\b[^>]*?\shref="(\/[^"#?]*)?#([^"]+)"/g)) {
      const seite = seiten.get(ziel ?? pfad) ?? '';
      if (!seite.includes(` id="${decodeURIComponent(anker)}"`)) fehlt.push(`${pfad} → ${ziel ?? ''}#${anker}`);
    }
  }
  expect([...new Set(fehlt)]).toEqual([]);
  expect(seiten.size).toBeGreaterThan(15);
  // Astro entfernt Zeilenumbrüche zwischen Text und Element; dort braucht es {' '}. Interne Hinweise (class="offen") erscheinen nur lokal.
  const klebt = [...seiten].flatMap(([pfad, html]) => {
    const inhalt = (html.match(/<main\b[\s\S]*?<\/main>/)?.[0] ?? '').replace(/<(script|style|svg|template)\b[\s\S]*?<\/\1>/g, ' ');
    return [...inhalt.matchAll(/.{0,40}(?:[\p{L}\d,;:.!?»)]<(?:a|strong|em|code)\b(?! class="offen")|<\/(?:a|strong|em|code)>[\p{L}\d«(])/gu)].map((m) => `${pfad}: ${m[0]}`);
  });
  expect(klebt).toEqual([]);
});

test('Referenzobjekte merken sich Ansicht und Karte erst, wenn jemand sie umstellt', async ({ page }) => {
  const speicher = () => page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('ro-')).sort());
  await page.goto('/projekte/');
  await expect(page.locator('[data-ro-zaehler]')).toContainText('56');
  expect(await speicher()).toEqual([]);
  const ro = page.locator('#referenzobjekte');
  await ro.getByRole('button', { name: 'Liste', exact: true }).click();
  expect(await speicher()).toEqual(['ro-ansicht']);
  await page.reload();
  await expect(ro.locator('[data-ro-raster]')).toHaveAttribute('data-ansicht', 'liste');
});
