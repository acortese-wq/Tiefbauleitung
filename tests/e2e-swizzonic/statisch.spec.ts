import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readdir, readFile } from 'node:fs/promises';
import { gesperrteBegriffe } from '../hilfe/gesperrt';

const SEITEN = [
  '/', '/profil/', '/kompetenzen/', '/kompetenzen/netzinfrastruktur-leitungsbau/', '/kompetenzen/tiefbau-infrastruktur/',
  '/kompetenzen/digitalisierung-prozesse/', '/kompetenzen/ki-agenten/', '/projekte/', '/projekte/trennungskompass/', '/projekte/jenins-ortsdurchfahrt/', '/projekte/nasstobel-lehnenbruecke/', '/projekte/plessurbruecke-litziruety/', '/projekte/rheinbruecke-flaesch-kolksicherung/',
  '/suche/', '/kontakt/', '/impressum/', '/datenschutz/',
];
const DOMAIN = 'https://tiefbauleitung.com';

for (const pfad of SEITEN) {
  test(`${pfad}: an der Wurzel fehlerfrei und barrierefrei`, async ({ page }) => {
    const fehler: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
    page.on('requestfailed', (r) => fehler.push(`${r.url()} ${r.failure()?.errorText}`));
    const antwort = await page.goto(pfad);
    expect(antwort?.status()).toBe(200);
    await page.waitForLoadState('networkidle');
    expect(fehler).toEqual([]);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${DOMAIN}${pfad}`);
    await expect(page.locator('.offen, .hinweis')).toHaveCount(0);
    // Keine Reste des GitHub-Unterordners
    const html = await page.content();
    expect(html).not.toContain('/Tiefbauleitung/');
    expect(html).not.toContain('github.io');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(axe.violations.map((v) => v.id)).toEqual([]);
  });
}

test('Datenschutz nennt Swizzonic als Hoster', async ({ page }) => {
  await page.goto('/datenschutz/');
  await expect(page.locator('main')).toContainText('Swizzonic AG');
  await expect(page.locator('main')).not.toContainText('GitHub');
});

test('robots.txt erlaubt Indexierung und nennt die Sitemap der Domain', async ({ request }) => {
  const text = await (await request.get('/robots.txt')).text();
  expect(text).toContain('Allow: /');
  expect(text).toContain(`Sitemap: ${DOMAIN}/sitemap-index.xml`);
  const sitemap = await (await request.get('/sitemap-0.xml')).text();
  expect(sitemap).toContain(`${DOMAIN}/profil/`);
  // Google soll in der Sitemap nur Seiten finden, die in den Suchergebnissen stehen dürfen
  const pfade = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, u]) => new URL(u).pathname);
  expect(pfade.length).toBeGreaterThan(20);
  for (const pfad of pfade) expect(await (await request.get(pfad)).text(), pfad).not.toContain('content="noindex');
  for (const pfad of ['/suche/', '/wissen/']) {
    expect(pfade).not.toContain(pfad);
    expect(await (await request.get(pfad)).text(), pfad).toContain('<meta name="robots" content="noindex');
  }
});

test('Zwischendatei der Suche liegt nicht auf dem Server', async ({ request }) => {
  expect((await request.get('/suchdaten.json')).status()).toBe(404);
  expect((await request.get('/pagefind/pagefind.js')).status()).toBe(200);
});

test('Serverregeln liegen im Build: https, www-Umleitung, Sicherheits-Header, 404', async () => {
  const regeln = await readFile('dist/.htaccess', 'utf8');
  for (const teil of ['DirectoryIndex index.html', 'RewriteCond %{HTTPS} !=on', 'Strict-Transport-Security', 'X-Frame-Options', "frame-ancestors 'none'", 'ErrorDocument 404 /404.html']) {
    expect(regeln).toContain(teil);
  }
  // Ein Jahr für Dateien mit Prüfsumme im Namen; ohne FilesMatch gewänne für Schriften die Regel aus dem Stammverzeichnis
  expect(await readFile('dist/_astro/.htaccess', 'utf8')).toMatch(/<FilesMatch "\."\>\s+Header set Cache-Control "public, max-age=31536000, immutable"/);
  // Unveränderte Seiten als «304» bestätigen statt neu übertragen (Apache hängt beim Komprimieren «-gzip» an die Kennung)
  expect(regeln).toContain('RequestHeader edit If-None-Match "-gzip\\"$" "\\""');
  await expect(readFile('dist/404.html', 'utf8')).resolves.toContain('Seite nicht gefunden');
});

test('Frühere Adresse /leistungen/ führt zu den Kompetenzen: Serverregel, Rückfall im HTML, nicht in der Sitemap', async ({ page }) => {
  expect(await readFile('dist/.htaccess', 'utf8')).toContain('RewriteRule ^leistungen(/|$) https://%{HTTP_HOST}/kompetenzen/ [R=301,L]');
  expect(await readFile('dist/sitemap-0.xml', 'utf8')).not.toContain('/leistungen/');
  await page.goto('/leistungen/#pruefung');
  await expect(page).toHaveURL(/\/kompetenzen\/$/);
});

test('Keine Seite enthält gesperrte Begriffe oder Links auf die frühere Adresse', async () => {
  const seiten = (await readdir('dist', { recursive: true })).filter((d) => d.endsWith('.html') && !d.startsWith('app'));
  expect(seiten.length).toBeGreaterThan(30);
  for (const datei of seiten) {
    const html = await readFile(`dist/${datei}`, 'utf8');
    expect(gesperrteBegriffe(html), datei).toEqual([]);
    expect(html, datei).not.toMatch(/href="[^"]*\/leistungen\//);
  }
});

test('Bestätigungsdatei der Google Search Console liegt unverändert im Stammverzeichnis', async ({ request }) => {
  // Google prüft sie immer wieder; fehlt sie, erlischt der Zugriff auf die Auswertung
  const antwort = await request.get('/google8bfb70b04c2b7a55.html');
  expect(antwort.status()).toBe(200);
  expect(await antwort.text()).toBe('google-site-verification: google8bfb70b04c2b7a55.html');
});

test('Suche funktioniert an der Wurzel', async ({ page }) => {
  await page.goto('/suche/?q=Glasfaser');
  await expect(page.locator('[data-status]')).toContainText('Treffer');
  const erster = page.locator('[data-ergebnisse] a').first();
  await expect(erster).toHaveAttribute('href', /^\/(?!Tiefbauleitung)/);
  await erster.click();
  await expect(page.locator('h1')).toBeVisible();
});
