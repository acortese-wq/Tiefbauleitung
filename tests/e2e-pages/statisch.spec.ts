import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Relative Pfade, da die Seite im Unterordner /Tiefbauleitung/ liegt.
const SEITEN = [
  './', 'profil/', 'kompetenzen/', 'kompetenzen/tiefbau-infrastruktur/', 'kompetenzen/netzinfrastruktur-leitungsbau/',
  'kompetenzen/digitalisierung-prozesse/', 'kompetenzen/ki-agenten/', 'projekte/', 'projekte/bm-trainer/',
  'projekte/rechnen-mit-pokemon/', 'projekte/konzept-pruefagent-abrechnung/', 'projekte/trennungskompass/', 'projekte/jenins-ortsdurchfahrt/', 'projekte/nasstobel-lehnenbruecke/', 'projekte/plessurbruecke-litziruety/', 'projekte/rheinbruecke-flaesch-kolksicherung/', 'wissen/', 'suche/', 'kontakt/',
  'impressum/', 'datenschutz/', 'ki-labor/gesetzespruefung/',
];
const BASIS = '/Tiefbauleitung/';

for (const pfad of SEITEN) {
  test(`${pfad}: statisch, fehlerfrei, barrierefrei, ohne interne Platzhalter`, async ({ page }) => {
    const fehler: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
    page.on('pageerror', (e) => fehler.push(e.message));
    expect((await page.goto(pfad))?.status()).toBe(200);
    await page.waitForLoadState('networkidle');
    expect(fehler).toEqual([]);
    await expect(page.locator('.offen, .hinweis')).toHaveCount(0);
    // Platzhalter «ergänzen» suchen; die zufällige Probierfrage des Netzbau-Quiz ist echter Inhalt und zählt nicht
    const text = await page.locator('body').evaluate((b) => {
      const c = b.cloneNode(true) as HTMLElement;
      c.querySelectorAll('script, style, template, [data-quiz-teaser]').forEach((x) => x.remove());
      return c.textContent ?? '';
    });
    expect(text).not.toContain('ergänzen');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    const falscheLinks = await page.$$eval('a[href], img[src], link[href], script[src], source[srcset]', (els, basis) =>
      els
        // srcset kann mehrere Adressen enthalten: jede einzeln prüfen
        .flatMap((e) => (e.getAttribute('href') ?? e.getAttribute('src') ?? e.getAttribute('srcset') ?? '').split(','))
        .map((u) => u.trim())
        .filter((u) => u.startsWith('/') && !u.startsWith(basis)), BASIS);
    expect(falscheLinks).toEqual([]);
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(axe.violations.map((v) => v.id)).toEqual([]);
  });
}

test('Kopie auf GitHub Pages verweist kanonisch auf tiefbauleitung.com (keine Duplikate bei Google)', async ({ page }) => {
  await page.goto('profil/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://tiefbauleitung.com/profil/');
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', 'https://tiefbauleitung.com/profil/');
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://tiefbauleitung.com/vorschaubild.png');
  const daten = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(' ');
  expect(daten).not.toContain('github.io');
});

test('Datenschutz nennt GitHub als Hoster, kein Formular', async ({ page }) => {
  await page.goto('datenschutz/');
  await expect(page.locator('main')).toContainText('GitHub Pages');
  await expect(page.locator('main')).toContainText('kein Kontaktformular');
  await page.goto('kontakt/');
  await expect(page.locator('form')).toHaveCount(0);
});

test('Suche funktioniert statisch und verlinkt in den Unterordner', async ({ page }) => {
  await page.goto('suche/?q=Glasfaser');
  await expect(page.locator('[data-status]')).toContainText('Treffer');
  const erster = page.locator('[data-ergebnisse] a').first();
  await expect(erster).toHaveAttribute('href', /^\/Tiefbauleitung\//);
  await erster.click();
  await expect(page.locator('h1')).toBeVisible();
  // Referenzobjekt ohne eigene Seite: Treffer öffnet die Details im Unterordner
  await page.goto('suche/?q=Sagatobel');
  await expect(page.locator('[data-ergebnisse] a').first()).toHaveAttribute('href', `${BASIS}projekte/#ref-sagatobel`);
  await page.locator('[data-ergebnisse] a').first().click();
  await expect(page.locator('dialog[open]')).toContainText('Sagatobel');
});

test('Navigation bleibt im Unterordner', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('#referenzen .ro-sk-titel a').first()).toHaveAttribute('href', /^\/Tiefbauleitung\/projekte\/#ref-/);
  await page.locator('.held-koennen').getByRole('link', { name: /Abrechnungen prüfen/ }).click();
  await expect(page).toHaveURL(/\/Tiefbauleitung\/kompetenzen\/#pruefung$/);
  await expect(page.locator('h1')).toContainText('Kompetenzen');
  await page.locator('.kopf-kontakt').click();
  await expect(page).toHaveURL(/\/Tiefbauleitung\/kontakt\/$/);
});

test('Frühere Adresse /leistungen/ führt im Unterordner zu den Kompetenzen', async ({ page }) => {
  await page.goto('leistungen/');
  await expect(page).toHaveURL(/\/Tiefbauleitung\/kompetenzen\/$/);
});

test('Quiz: Link zum passenden Werkzeug bleibt im Unterordner', async ({ page }) => {
  await page.goto('netzbau-quiz/');
  // Im Spezialbereich Kosten verweist jede Frage auf die Fallstudie zum Prüf-Agenten
  await page.locator('.qz-karte', { hasText: 'Spezialbereich Kosten' }).click();
  await page.getByRole('button', { name: /Quiz starten/ }).click();
  await page.locator('.qz-antwort').first().click();
  await page.getByRole('button', { name: 'Antwort prüfen' }).click();
  await page.getByRole('link', { name: 'Passendes Werkzeug ansehen' }).click();
  await expect(page).toHaveURL(/\/Tiefbauleitung\/projekte\/konzept-pruefagent-abrechnung\/$/);
  await expect(page.locator('h1')).toContainText('Prüf-Agent');
});

test('robots.txt erlaubt Indexierung und nennt die Sitemap', async ({ request }) => {
  const t = await (await request.get('robots.txt')).text();
  expect(t).toContain('https://acortese-wq.github.io/Tiefbauleitung/sitemap-index.xml');
  const sitemap = await (await request.get('sitemap-0.xml')).text();
  expect(sitemap).toContain('https://acortese-wq.github.io/Tiefbauleitung/profil/');
  expect(sitemap).not.toMatch(/github\.io\/(?!Tiefbauleitung)/);
  expect((await request.get('.nojekyll')).status()).toBe(200);
});

test('Gesetzesprüfung lädt pdf.js aus dem Unterordner und liest eine PDF', async ({ page, context }) => {
  const druck = await context.newPage();
  await druck.setContent('<p>Reglement über Grabarbeiten der Gemeinde Testdorf</p><p>Die Gemeindeversammlung beschliesst:</p><p>Art. 1 Bewilligung</p><p>Grabarbeiten brauchen eine Bewilligung.</p>');
  const pdf = await druck.pdf({ format: 'A4' });
  await druck.close();
  const fehler: string[] = [];
  page.on('pageerror', (e) => fehler.push(e.message));
  await page.goto('ki-labor/gesetzespruefung/');
  await page.locator('[data-frage]').fill('Braucht es für Grabarbeiten eine Bewilligung?');
  await page.locator('[data-datei]').setInputFiles({ name: 'reglement.pdf', mimeType: 'application/pdf', buffer: pdf });
  await expect(page.locator('[data-status]')).toContainText('erkannt als Kommunales Recht', { timeout: 20_000 });
  await expect(page.locator('.gp-ebene[data-ebene="gemeinde"] .gp-fund header strong')).toHaveText('Art. 1 Bewilligung');
  expect(fehler).toEqual([]);
});
