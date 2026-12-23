import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('Navigation führt zu allen Hauptseiten', async ({ page, isMobile }) => {
  await page.goto('/');
  // «Wissen» erscheint erst, wenn Fachbeiträge veröffentlicht sind (siehe Varianten-Tests)
  const ziele = ['Leistungen', 'Referenzen', 'Kompetenzen', 'KI-Labor', 'Profil'];
  // Ein einziges Menü für alle Bildschirmgrössen
  await expect(page.getByRole('navigation', { name: 'Hauptnavigation' })).toHaveCount(1);
  for (const ziel of ziele) {
    if (isMobile) await page.getByRole('button', { name: 'Menü' }).click();
    const nav = page.getByRole('navigation', { name: 'Hauptnavigation' });
    await nav.getByRole('link', { name: ziel, exact: true }).click();
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('.nav-liste a[aria-current="page"]')).toHaveText(ziel);
  }
  // Kontakt ist auf jeder Bildschirmgrösse ohne Menü in einem Klick erreichbar
  await page.locator('.kopf-kontakt').click();
  await expect(page).toHaveURL(/\/kontakt\/$/);
});

test('Startseite zeigt Angebot, Zielgruppen und zwei Handlungsoptionen ohne Scrollen', async ({ page }) => {
  await page.goto('/');
  const held = page.locator('section.held');
  await expect(page.locator('h1')).toContainText('Zweitmeinung und Prüfung im Tiefbau und Netzbau');
  await expect(held.getByRole('link', { name: /Anfrage stellen/ })).toHaveAttribute('href', '/kontakt/');
  await expect(held.getByRole('link', { name: 'Leistungen ansehen' })).toHaveAttribute('href', '#leistungen');
  // Kernbotschaft (Angebot, Zielgruppen, erste Handlung) im ersten Bildschirm, auch auf dem Handy
  const hoehe = page.viewportSize()!.height;
  for (const sel of ['h1', '.held-lead', '.held-zielgruppe', '.held .btn-reihe .btn >> nth=0', '.kopf-kontakt']) {
    const box = await page.locator(sel).boundingBox();
    expect(box && box.y + box.height, sel).toBeLessThanOrEqual(hoehe);
  }
});

test('Startseite hat höchstens sieben Hauptabschnitte und «So arbeiten wir zusammen»', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('main > section')).toHaveCount(7);
  await expect(page.locator('main .pos')).toHaveText([/Pos\. 100/, /Pos\. 200/, /Pos\. 300/, /Pos\. 400/, /Pos\. 500/, /Pos\. 600/]);
  const l = page.locator('#leistungen');
  await expect(l.getByRole('heading', { level: 2 })).toHaveText('So arbeiten wir zusammen');
  await expect(l.locator('.leistung')).toHaveCount(4);
  await expect(l.locator('.ablauf li')).toHaveCount(4);
  await expect(l.locator('.vereinbarkeit')).toContainText('mit dieser Anstellung vereinbar');
  // Keine erfundenen Preise
  expect(await l.innerText()).not.toMatch(/CHF|Fr\.|Stundensatz|pauschal/i);
  await l.getByRole('link', { name: 'Leistungen im Detail' }).click();
  await expect(page).toHaveURL(/\/leistungen\/$/);
  await expect(page.locator('.form')).toHaveCount(4);
  await expect(page.locator('main')).toContainText('Fragen, die ich kenne');
});

test('Kontakt ist von jeder Hauptseite mit einem Klick erreichbar', async ({ page }) => {
  for (const pfad of ['/', '/leistungen/', '/projekte/', '/kompetenzen/', '/ki-labor/', '/profil/', '/netzbau-quiz/']) {
    await page.goto(pfad);
    const k = page.locator('.kopf-kontakt');
    await expect(k, pfad).toBeVisible();
    await expect(k).toHaveAttribute('href', '/kontakt/');
  }
});

test('Einheitliche Funktionsbezeichnung, kein Titel «Bauingenieur»', async ({ page }) => {
  for (const pfad of ['/', '/profil/', '/leistungen/', '/kontakt/', '/projekte/', '/kompetenzen/netzinfrastruktur-leitungsbau/']) {
    await page.goto(pfad);
    const text = await page.locator('body').innerText();
    expect(text.replace(/Bauingenieurstudium|Bauingenieure\b/g, ''), pfad).not.toMatch(/Bauingenieur/);
  }
  await page.goto('/');
  await expect(page.locator('.held-name')).toContainText('Bauherrenvertreter Tiefbau und Netzbau');
  await expect(page.locator('#person')).toContainText('Bauingenieurstudium an der HTW Chur besucht');
  await expect(page).toHaveTitle('Alessandro Cortese | Bauherrenvertreter Tiefbau und Netzbau');
});

test('Alle internen Links der Startseite und Unterseiten funktionieren', async ({ page, request }) => {
  const besucht = new Set<string>();
  const offen = ['/'];
  const kaputt: string[] = [];
  while (offen.length) {
    const pfad = offen.shift()!;
    if (besucht.has(pfad)) continue;
    besucht.add(pfad);
    const r = await request.get(pfad);
    if (r.status() >= 400) { kaputt.push(`${pfad} → ${r.status()}`); continue; }
    if (!(r.headers()['content-type'] ?? '').includes('text/html')) continue;
    // Links genügen: nicht auf Bilder und Videos warten
    await page.goto(pfad, { waitUntil: 'domcontentloaded' });
    const hrefs = await page.$$eval('a[href^="/"]', (as) => as.map((a) => a.getAttribute('href')!));
    for (const h of hrefs) {
      const sauber = h.split('#')[0];
      if (sauber && !besucht.has(sauber)) offen.push(sauber);
    }
  }
  expect(kaputt).toEqual([]);
  expect(besucht.size).toBeGreaterThan(15);
});

test('Referenzprojekte lassen sich filtern', async ({ page }) => {
  await page.goto('/projekte/');
  const zaehler = page.locator('[data-zaehler]');
  await expect(zaehler).toContainText('88');
  await page.locator('[data-referenzen]').getByRole('button', { name: /Bahn/ }).click();
  await expect(zaehler).toContainText('1 von 88');
  await page.locator('[data-referenzen]').getByRole('button', { name: /^Alle/ }).click();
  await expect(zaehler).toContainText('88 von 88');
});

test('Kontaktseite verweist auf LinkedIn, solange das Formular deaktiviert ist', async ({ page }) => {
  await page.goto('/kontakt/');
  await expect(page.getByRole('link', { name: /Nachricht auf LinkedIn/ })).toHaveAttribute('href', /linkedin\.com\/in\//);
  await expect(page.locator('form.formular')).toHaveCount(0);
  await expect(page.getByText('Anfrage über LinkedIn')).toBeVisible();
});

test('Bei deaktiviertem Formular ist die Kontaktseite statisch und verarbeitet keine Eingaben', async ({ request, baseURL }) => {
  const r = await request.post('/kontakt/', {
    form: { name: 'Test', email: 'test@example.ch', anliegen: 'Anderes', nachricht: 'x'.repeat(30), einwilligung: 'ja' },
    headers: { origin: baseURL! },
  });
  const html = await r.text();
  expect(html).not.toContain('Vielen Dank');
  expect(html).not.toContain('name="token"');
});

test('Suche findet Inhalte', async ({ page }) => {
  await page.goto('/suche/');
  await page.getByLabel('Suchbegriff').fill('Abrechnung');
  await page.getByRole('button', { name: 'Suchen' }).click();
  await expect(page.locator('[data-status]')).toContainText('Treffer');
  await expect(page.locator('[data-ergebnisse] li').first()).toBeVisible();
});

test('Suche meldet leere Ergebnisse verständlich', async ({ page }) => {
  await page.goto('/suche/?q=Xylophonorchester');
  await expect(page.locator('[data-status]')).toContainText('Keine Treffer');
  await expect(page.locator('[data-status]').getByRole('link', { name: 'Seitenübersicht' })).toHaveAttribute('href', /\/seitenuebersicht\/$/);
});

test('Suche findet auch Referenzobjekte, Referenzprojekte, Werkzeuge, Leistungen, KI-Labor und Quiz', async ({ page }) => {
  await page.goto('/suche/');
  const treffer = page.locator('[data-ergebnisse] li');
  const suche = async (begriff: string) => {
    await page.getByLabel('Suchbegriff').fill(begriff);
    await page.getByRole('button', { name: 'Suchen' }).click();
    await expect(page.locator('[data-status]')).toContainText(`Treffer für «${begriff}»`);
  };
  for (const [begriff, art, ziel] of [
    ['Sagatobel', 'Referenzobjekt', '/projekte/#ref-sagatobel'],
    ['Quellschutzmassnahmen', 'Referenzprojekt', '/projekte/#rp-quellschutz-heimberg'],
    ['Schachtassistent', 'Werkzeug', '/projekte/#werkzeug-schachtassistent'],
    ['Gesetzesprüfung', 'KI-Labor', '/ki-labor/gesetzespruefung/'],
    ['Trennungskompass', 'Fallstudie', '/projekte/trennungskompass/'],
    ['Impressum', 'Rechtliches', '/impressum/'],
    ['Quiz', 'Quiz', '/netzbau-quiz/'],
  ]) {
    await suche(begriff);
    await expect(treffer.first().getByRole('link')).toHaveAttribute('href', ziel);
    await expect(treffer.first().locator('.such-art')).toHaveText(art);
  }
  // Kernbegriff der Startseite führt zu den Leistungen
  await suche('Zweitmeinung');
  await expect(page.locator('[data-ergebnisse] a[href="/leistungen/"]')).toHaveCount(1);
  // Mehr Treffer als angezeigt: ehrliche Zahl
  await suche('Strasse');
  await expect(page.locator('[data-status]')).toHaveText(/^\d{2,} Treffer für «Strasse», die 20 besten davon$/);
  await expect(treffer).toHaveCount(20);
});

test('Treffer der Suche führen genau ans Ziel: Dialog, Listeneintrag, Werkzeugkarte', async ({ page }) => {
  await page.goto('/suche/?q=Sagatobel');
  await page.locator('[data-ergebnisse] a').first().click();
  await expect(page.locator('dialog[open]')).toContainText('Sagatobel');
  // Eintrag ohne eigenes Objekt: Liste klappt auf und zeigt ihn
  await page.goto('/suche/?q=Quellschutzmassnahmen');
  await page.locator('[data-ergebnisse] a').first().click();
  await expect(page.locator('#rp-quellschutz-heimberg')).toBeInViewport();
  await page.goto('/suche/?q=Schachtassistent');
  await page.locator('[data-ergebnisse] a').first().click();
  await expect(page.locator('#werkzeug-schachtassistent')).toBeInViewport();
});

test('Skip-Link springt zum Inhalt', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Tastaturbedienung nur auf Desktop geprüft');
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Zum Inhalt springen' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#inhalt$/);
});

test('Ohne veröffentlichte Beiträge verlinkt die Startseite keinen leeren Wissensbereich', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('a[href="/wissen/"]')).toHaveCount(0);
  await expect(page.getByText('Die ersten Beiträge sind in Arbeit')).toHaveCount(0);
});

test('Startseite nennt Zielgruppen und zeigt die Schlüsselprojekte mit Fotos', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.held-zielgruppe')).toContainText('Bauherren');
  // Startseite: acht Schlüsselprojekte mit Foto, Fotonachweis; Links öffnen die Details auf der Referenzseite
  const ref = page.locator('#referenzen');
  await expect(ref.locator('.ro-sk')).toHaveCount(8);
  await expect(ref.locator('.ro-sk img').first()).toHaveAttribute('src', /referenzobjekte/);
  await expect(ref.locator('.foto-nachweis')).toHaveText('Fotos: Alessandro Cortese');
  await expect(ref).toContainText('56 Referenzobjekten');
  await expect(ref).toContainText('88 belegten Referenzprojekten 2000–2025');
  await ref.getByRole('link', { name: /Sagatobel/ }).click();
  await expect(page).toHaveURL(/\/projekte\/#ref-sagatobel$/);
  await expect(page.locator('[data-ro-dialog]')).toBeVisible();
  await expect(page.locator('[data-ro-dialog]')).toContainText('Sagatobel');
  await page.goto('/projekte/');
  expect(await page.locator('.bildband figure').count()).toBeGreaterThan(4);
});

test('Referenzliste ist chronologisch, neueste zuerst', async ({ page }) => {
  await page.goto('/projekte/');
  const zeitraeume = (await page.locator('.ref-liste .ref-zeit').allTextContents()).map((t) => Number(t.slice(0, 4)));
  expect(zeitraeume.length).toBeGreaterThan(10);
  expect([...zeitraeume].sort((a, b) => b - a)).toEqual(zeitraeume);
});

test('Mobiles Menü schliesst mit Escape und Klick ausserhalb', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'nur mobil');
  await page.goto('/');
  const knopf = page.getByRole('button', { name: 'Menü' });
  const liste = page.locator('#nav-liste');
  await knopf.click();
  await expect(knopf).toHaveAttribute('aria-expanded', 'true');
  await expect(liste).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(knopf).toHaveAttribute('aria-expanded', 'false');
  await expect(liste).toBeHidden();
  await knopf.click();
  // Freie Fläche unten links, ausserhalb des aufgeklappten Menüs
  const ansicht = page.viewportSize()!;
  await page.mouse.click(8, ansicht.height - 8);
  await expect(liste).toBeHidden();
});

test('Jede Kompetenzseite zeigt eine beschriebene Planzeichnung im Seitenkopf', async ({ page }) => {
  for (const id of ['tiefbau-infrastruktur', 'netzinfrastruktur-leitungsbau', 'digitalisierung-prozesse', 'ki-agenten']) {
    await page.goto(`/kompetenzen/${id}/`);
    const zeichnung = page.locator('.seitenkopf .kopf-illustration svg[role="img"]');
    await expect(zeichnung).toBeVisible();
    await expect(zeichnung.locator('title')).not.toBeEmpty();
    await expect(zeichnung.locator('desc')).not.toBeEmpty();
    // Text bleibt vor der Zeichnung lesbar (h1 nicht verdeckt)
    await expect(page.locator('h1')).toBeVisible();
  }
});

test('Kompetenznetz: Knoten wählen zeigt das Fachgebiet, Tastatur und Bezüge funktionieren', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Netz auf Desktop; mobil eigener Test mit Chips');
  for (const pfad of ['/', '/kompetenzen/']) {
    await page.goto(pfad);
    const netz = page.locator('[data-kompetenznetz]');
    await expect(netz.locator('.n-node')).toHaveCount(8);
    // Vorauswahl Kunstbauten, nur ein Fachgebiet sichtbar
    await expect(netz.locator('.panel:visible')).toHaveCount(1);
    await expect(netz.locator('.panel:visible h3')).toHaveText('Kunstbauten & Betoninstandsetzung');
    await netz.getByRole('button', { name: 'Netzbau & FTTH' }).click();
    await expect(netz.locator('.panel:visible h3')).toHaveText('Netzbau & FTTH');
    await expect(netz.locator('[data-node="netz"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(netz.locator('[data-flow="netz"]')).toHaveClass(/on/);
    await expect(netz.locator('[data-node="strasse"]')).toHaveClass(/rel/);
    // Tastatur
    await netz.locator('[data-node="vergabe"]').focus();
    await page.keyboard.press('Enter');
    await expect(netz.locator('.panel:visible h3')).toHaveText('Vergabe & Verträge');
    // «Bezug zu» wechselt das Fachgebiet
    await netz.locator('.panel:visible').getByRole('button', { name: /Kosten & Abrechnung/ }).click();
    await expect(netz.locator('.panel:visible h3')).toHaveText('Kosten & Abrechnung');
  }
  // Projektbelege führen zur gefilterten Referenzliste
  await page.goto('/');
  await page.locator('[data-kompetenznetz] [data-node="beton"]').click();
  await page.locator('[data-kompetenznetz] .panel:visible').getByRole('link', { name: /^Alle \d+ Projekte ansehen/ }).click();
  await expect(page).toHaveURL(/fachgebiet=kunstbauten#referenzliste$/);
  await expect(page.locator('[data-zaehler]')).toContainText(/^\d+ von 88 Referenzprojekten$/);
});

test('Kompetenznetz auf 375 px: Chips statt Netz, kein seitliches Scrollen', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto('/');
  const netz = page.locator('[data-kompetenznetz]');
  await expect(netz.locator('.net')).toBeHidden();
  await expect(netz.locator('.n-chips button')).toHaveCount(8);
  await netz.locator('.n-chips').getByRole('button', { name: 'KI & Digitalisierung' }).click();
  await expect(netz.locator('.panel:visible h3')).toHaveText('KI & Digitalisierung');
  await expect(netz.locator('.n-chips button[aria-pressed="true"]')).toHaveText('KI & Digitalisierung');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

test('KI × Tiefbau: kompakt auf der Startseite, vollständig im KI-Labor', async ({ page }) => {
  await page.goto('/#ki');
  const start = page.locator('#ki');
  await expect(start.locator('h2')).toHaveText('KI × Tiefbau');
  await expect(start.locator('.abschnitt-kopf')).toContainText('Die KI liefert das Tempo');
  await expect(start.locator('.term.res')).toContainText('Werkzeuge mit Fachverstand');
  await expect(start.locator('.flow-steps li')).toHaveCount(4);
  await expect(start.locator('.uses li')).toHaveCount(0);
  await expect(start.getByRole('link', { name: /Zum KI-Labor/ })).toHaveAttribute('href', '/ki-labor/');
  await expect(start.getByRole('link', { name: /KI-Demonstratoren/ })).toHaveAttribute('href', '/ki-labor/#demonstratoren');
  await page.goto('/ki-labor/#ki-tiefbau');
  const ki = page.locator('#ki-tiefbau');
  await expect(ki.locator('.power')).toContainText('Tiefbau');
  await expect(ki.locator('.flow-steps li')).toHaveCount(4);
  await expect(ki.locator('.uses li')).toHaveCount(13);
  await expect(ki.locator('.uses')).not.toContainText('Füllrate');
  await expect(ki.locator('.ki-card')).toHaveCount(9);
  const canvas = ki.locator('canvas[data-ki-canvas]');
  await expect(canvas).toHaveAttribute('role', 'img');
  // Die Zeichnung ist gemalt (nicht leer)
  await canvas.scrollIntoViewIfNeeded();
  await expect.poll(() => canvas.evaluate((c: HTMLCanvasElement) => {
    const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
    let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++;
    return n;
  })).toBeGreaterThan(1000);
});

test('Kompetenznetz und KI-Abschnitt bewegen sich nicht bei reduzierter Bewegung', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const animation = (sel: string) => page.locator(sel).first().evaluate((e) => getComputedStyle(e).animationName);
  expect(await animation('[data-kompetenznetz] .n-flow')).toBe('none');
  expect(await animation('[data-kompetenznetz] .n-core .pulse')).toBe('none');
  expect(await animation('#ki .term.res')).toBe('none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.reload();
  expect(await animation('[data-kompetenznetz] .n-flow')).not.toBe('none');
  expect(await animation('#ki .term.res')).not.toBe('none');
});

test('Kompetenz Netzbau zeigt das Video «Vom Rechenzentrum bis ins Wohnzimmer» mit Beschreibung', async ({ page }) => {
  await page.goto('/kompetenzen/netzinfrastruktur-leitungsbau/');
  const band = page.locator('[data-weg-video]');
  await expect(band.locator('video')).toHaveAttribute('aria-describedby', 'weg-video-text');
  await expect(band.locator('#weg-video-text')).toContainText('Hausanschluss');
  await expect(band.locator('img')).toHaveCount(0);
});

test('Werkzeugkasten zeigt freigegebene Werkzeuge mit Urheberangabe', async ({ page }) => {
  await page.goto('/projekte/#werkzeugkasten');
  const karten = page.locator('#werkzeugkasten .wk-karte');
  await expect(karten).toHaveCount(9);
  await expect(page.locator('#wk-titel')).toHaveText('9 eigene Fachwerkzeuge aus der Praxis');
  await expect(page.locator('#werkzeugkasten')).toContainText('Juristischer Chatbot');
  await expect(page.locator('#werkzeugkasten')).toContainText('Urheber: Alessandro Cortese');
  // Fachfremde Arbeiten stehen als KI-Demonstratoren im KI-Labor
  expect(await page.locator('#werkzeugkasten .werkzeugkasten').innerText()).not.toContain('Trennungskompass');
  await expect(page.locator('main .projekt-karte', { hasText: /Trennungskompass|Pokémon|BM-Trainer/ })).toHaveCount(0);
  await expect(page.locator('#werkzeugkasten')).toContainText('Tiefbaukooperations-Agent');
  await expect(page.locator('#werkzeugkasten')).toContainText('Offertkontrolle für Team und Partner');
  await expect(page.locator('#werkzeugkasten')).not.toContainText(/Füllrate|DLV|EBBE|Altlasten/);
  await page.goto('/kompetenzen/ki-agenten/');
  await expect(page.locator('.werkzeugkasten')).toContainText('Schachtassistent');
});

test('Nicht freigegebene Werkzeug- und Markennamen erscheinen nirgends', async ({ page }) => {
  for (const pfad of ['/', '/profil/', '/projekte/', '/kompetenzen/ki-agenten/', '/kompetenzen/digitalisierung-prozesse/', '/kompetenzen/netzinfrastruktur-leitungsbau/', '/kompetenzen/tiefbau-infrastruktur/']) {
    await page.goto(pfad);
    const text = ((await page.locator('body').evaluate((b) => { const c = b.cloneNode(true) as HTMLElement; c.querySelectorAll('script, style, template').forEach((x) => x.remove()); return c.textContent; })) ?? '').toLowerCase();
    for (const verboten of ['preisanalyse', 'swisscomgpt', 'cablex', 'job band', 'becher', 'c2 internal']) expect(text, `${verboten} auf ${pfad}`).not.toContain(verboten);
  }
});

test('Fallstudie Trennungskompass nennt Gruppenarbeit, Bewertung und Grenzen, ohne Kanzleizahlen', async ({ page }) => {
  await page.goto('/projekte/trennungskompass/');
  const inhalt = page.locator('main');
  await expect(inhalt).toContainText('Gruppenarbeit');
  await expect(inhalt).toContainText('91 von 100');
  await expect(inhalt).toContainText('Grenzen und offene Risiken');
  const text = await inhalt.innerText();
  for (const vertraulich of ['7\'725', '7’725', 'Bexio', '54 Erstkontakte', 'intoChat']) expect(text).not.toContain(vertraulich);
});

test('Startseite zeigt Netzbau aus beiden Perspektiven und den Nutzen für Auftraggeber', async ({ page, isMobile }) => {
  await page.goto('/');
  const netzbau = page.locator('section.netzbau');
  await expect(netzbau.locator('.perspektive')).toHaveCount(4);
  const bauleiter = netzbau.locator('.perspektive', { hasText: '2013–2021' });
  // Handy: Aufgaben eingeklappt, Titel und Zeitraum sichtbar; Desktop: alles offen, kein Knopf
  const klapp = bauleiter.locator('.klapp-knopf');
  if (isMobile) {
    await expect(bauleiter.locator('ul').first()).toBeHidden();
    await expect(klapp).toHaveAttribute('aria-expanded', 'false');
    await klapp.click();
    await expect(klapp).toHaveAttribute('aria-expanded', 'true');
  } else await expect(klapp).toBeHidden();
  await expect(bauleiter.locator('ul').first()).toBeVisible();
  await expect(bauleiter).toContainText('Werkeigentümer');
  await expect(netzbau.locator('.perspektive', { hasText: '2013–2021' }).getByRole('link', { name: 'Sassal' })).toHaveAttribute('href', '/projekte/plessurbruecke-sassal/');
  await expect(netzbau).toContainText('Netzbetreiber');
  await expect(netzbau).toContainText('Strasseneigentümer');
  // Zahl bezieht sich auf 2006–2013 (Ingenieurbüros), nicht auf alle Wasser- und Werkleitungsprojekte
  await expect(netzbau.locator('.perspektive', { hasText: '2006–2013' })).toContainText('7 belegte Referenzprojekte im Werkleitungs- und Wasserbau aus diesen Jahren');
  await expect(netzbau.getByRole('link', { name: /im Detail/ })).toHaveAttribute('href', '/kompetenzen/netzinfrastruktur-leitungsbau/');
  await expect(netzbau.getByRole('link', { name: /Netzbau-Quiz/ })).toHaveAttribute('href', '/netzbau-quiz/');
  // Der Nutzen für Auftraggeber steht auf der Seite Leistungen
  await page.goto('/leistungen/');
  await expect(page.locator('main')).toContainText('Was die doppelte Perspektive im Netzbau bringt');
});

test('Kompetenzseite Netzbau trennt Vorhandenes, Konzept und Ideen', async ({ page }) => {
  await page.goto('/kompetenzen/netzinfrastruktur-leitungsbau/');
  const prosa = page.locator('article.prosa');
  for (const t of ['Eigenentwicklungen, vorhanden', 'Konzept', 'Ideen, noch nicht umgesetzt']) await expect(prosa).toContainText(t);
});

test('Hero nennt Name und Rolle, KI-Demonstratoren im KI-Labor zeigen Beitrag und belegtes Ergebnis', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.held-name')).toContainText('Alessandro Cortese');
  await expect(page.locator('.held-name')).toContainText('Bauherrenvertreter Tiefbau und Netzbau');
  await page.goto('/ki-labor/#demonstratoren');
  const demo = page.locator('#demonstratoren');
  await expect(demo.getByRole('heading', { level: 2 })).toHaveText('KI-Demonstratoren');
  await expect(demo).toContainText('Fachfremde Arbeiten');
  await expect(demo).not.toContainText('Juristischer Chatbot');
  const karte = demo.locator('.projekt-karte', { hasText: 'Trennungskompass' });
  await expect(karte.locator('.projekt-fakten')).toContainText('Mein Beitrag');
  await expect(karte.locator('.projekt-fakten')).toContainText('91 von 100');
  // Ohne belegtes Ergebnis keine Ergebniszeile
  await page.goto('/projekte/');
  await expect(page.locator('.projekt-karte', { hasText: 'Prüf-Agent' }).locator('.projekt-fakten')).not.toContainText('Ergebnis');
});

test('Scroll-Animation verändert nie die Deckkraft und entfällt bei reduzierter Bewegung', async ({ browser }) => {
  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    const kontext = await browser.newContext({ reducedMotion });
    const seite = await kontext.newPage();
    await seite.goto('/projekte/');
    const karte = seite.locator('.projekt-karte').first();
    const zustand = await karte.evaluate((e) => ({
      animationen: e.getAnimations().map((a) => (a as CSSAnimation).animationName),
      deckkraft: getComputedStyle(e).opacity,
    }));
    expect(zustand.deckkraft).toBe('1');
    if (reducedMotion === 'reduce') expect(zustand.animationen).not.toContain('auftauchen');
    await kontext.close();
  }
});

test('Profil zeigt berufliches Profil mit Schwerpunkten und Arbeitsweise', async ({ page }) => {
  await page.goto('/profil/');
  const bp = page.locator('#berufsprofil');
  await expect(bp.getByRole('heading', { name: 'Berufliches Profil' })).toBeVisible();
  await expect(bp.locator('.bp-schwerpunkte li')).toHaveCount(13);
  // Jeder Schwerpunkt ist ein Link mit Nutzen für Auftraggeber
  await expect(bp.locator('.bp-schwerpunkte a')).toHaveCount(13);
  await expect(bp.locator('.bp-arbeitsweise li')).toHaveCount(6);
  await expect(bp).toContainText('Netzinfrastruktur, FTTH-Ausbau');
  await bp.getByRole('link', { name: /Ausmass-, Offert- und Rechnungsprüfung/ }).click();
  await expect(page).toHaveURL(/ki-labor\/werkbank\/#lv-plausibilitaet$/);
});

test('Referenz Jenins zeigt Ort, Kurzbeschrieb, Netzbau-Filter und Link zur Fallstudie', async ({ page }) => {
  await page.goto('/projekte/');
  await page.locator('#referenzliste [data-ref-mehr]').click();
  const eintrag = page.locator('.ref-liste li', { hasText: 'Ortsdurchfahrt Jenins' });
  await expect(eintrag).toContainText('2018');
  await expect(eintrag.locator('.ref-kurz')).toContainText('Kabelschutzrohren');
  await eintrag.getByRole('link', { name: /^Infos/ }).click();
  await expect(page.locator('h1')).toContainText('Ortsdurchfahrt Jenins');
  // Keine Namen von Beteiligten, Kosten oder Grundstücke
  const text = await page.locator('main').innerText();
  for (const intern of ['Swisscom', 'Franken', 'Parzelle']) expect(text).not.toContain(intern);
});

test('Referenz Plessurbrücke Sassal zeigt Jahre, Bild und Fallstudie ohne Namen von Beteiligten', async ({ page }) => {
  await page.goto('/projekte/');
  await page.locator('#referenzliste [data-ref-mehr]').click();
  const eintrag = page.locator('.ref-liste li', { hasText: 'Plessurbrücke Sassal (Neubau)' });
  await expect(eintrag).toContainText('2020–2021');
  await eintrag.getByRole('link', { name: /^Infos/ }).click();
  await expect(page.locator('h1')).toContainText('Plessurbrücke Sassal');
  await expect(page.locator('main img[src*="sassal-werkleitungen"]')).toHaveCount(1);
  const text = await page.locator('main').innerText();
  for (const intern of ['Swisscom', 'Parzelle']) expect(text).not.toContain(intern);
});

test('Referenz Fläscherstrasse nennt die Kleintiermauer und führt über «Infos» zur Fallstudie', async ({ page }) => {
  await page.goto('/projekte/');
  await page.locator('#referenzliste [data-ref-mehr]').click();
  const eintrag = page.locator('.ref-liste li', { hasText: 'Fläscherstrasse' });
  await expect(eintrag.locator('.ref-kurz')).toContainText('Kleintiermauer');
  await eintrag.getByRole('link', { name: /^Infos zu Fläscherstrasse/ }).click();
  await expect(page.locator('h1')).toContainText('Kleintiermauer');
  await expect(page.locator('main')).toContainText('Amphibien');
});

test('Fusszeile führt zur lesbaren Seitenübersicht mit allen Fallstudien', async ({ page }) => {
  await page.goto('/');
  await page.locator('footer').getByRole('link', { name: 'Seitenübersicht' }).click();
  await expect(page.locator('h1')).toContainText('Seitenübersicht');
  await expect(page.locator('main')).toContainText('Plessurbrücke Sassal');
  await expect(page.locator('main').getByRole('link', { name: 'XML-Sitemap' })).toHaveAttribute('href', /sitemap-index\.xml$/);
});

test('KI-Labor: Werkbank füllt den Prompt live und markiert fehlende Angaben, ohne externe Anfragen', async ({ page }) => {
  const anfragen: string[] = [];
  page.on('request', (r) => anfragen.push(r.url()));
  await page.goto('/ki-labor/werkbank/#nachtrag');
  const wb = page.locator('#nachtrag');
  await expect(wb).toBeVisible();
  await expect(page.locator('#lv-plausibilitaet')).toBeHidden();
  await expect(wb.locator('[data-prompt]')).toContainText('[FEHLT: Nachgetragene Leistung]');
  await wb.getByLabel('Nachgetragene Leistung').fill('Felsabtrag im Graben');
  await expect(wb.locator('[data-prompt]')).toContainText('Nachtrag: Felsabtrag im Graben');
  await expect(wb.locator('[data-prompt]')).not.toContainText('{{');
  const extern = anfragen.filter((u) => !u.startsWith(new URL(page.url()).origin));
  expect(extern).toEqual([]);
});

test('KI-Labor: Schnellprüfung rechnet ein LV im Browser nach', async ({ page }) => {
  await page.goto('/ki-labor/werkbank/#lv-plausibilitaet');
  const wb = page.locator('#lv-plausibilitaet');
  await wb.getByRole('button', { name: 'Beispiel einsetzen' }).click();
  const res = wb.locator('[data-pruefung]');
  await expect(res).toContainText('Rechenfehler');
  await expect(res).toContainText('Summenzeile stimmt nicht');
  await expect(res).toContainText('Doppelposition');
  await expect(wb.locator('.wb-fortschritt')).toContainText('vollständig');
  await expect(wb.locator('[data-prompt]')).toContainText('UNTERLAGE [DOK]');
});

test('KI-Labor: Offertvergleich erkennt Anbieter und Spekulationsverdacht', async ({ page }) => {
  await page.goto('/ki-labor/werkbank/');
  await page.getByRole('navigation', { name: 'Vorlagen' }).getByRole('link', { name: /Offerten vergleichen/ }).click();
  const wb = page.locator('#offertvergleich');
  await wb.getByRole('button', { name: 'Beispiel einsetzen' }).click();
  await expect(wb.locator('[data-pruefung]')).toContainText('Rangliste nach Total');
  await expect(wb.locator('[data-pruefung]')).toContainText('unter 50 %');
});

test('KI-Labor: Übersicht führt zu Werkbank, Nutzenrechner und Radar', async ({ page }) => {
  await page.goto('/ki-labor/');
  await expect(page.locator('.felder > li')).toHaveCount(10);
  await page.locator('.feld-link', { hasText: 'Zur Werkbank' }).first().click();
  await expect(page).toHaveURL(/\/ki-labor\/werkbank\/#lv-plausibilitaet$/);
  await expect(page.locator('#lv-plausibilitaet')).toBeVisible();
  await page.goto('/ki-labor/radar/');
  // Ohne frische Daten (lokal oder bei Ausfall der Quelle) erscheint ein Hinweis statt veralteter Zahlen
  const radar = page.locator('[data-radar], [data-radar-leer]');
  await expect(radar).toHaveCount(1);
  await expect(page.getByRole('link', { name: /OpenRouter Rankings/ })).toHaveAttribute('href', 'https://openrouter.ai/rankings');
});

test('Nutzenrechner rechnet in Franken und bietet Druck an', async ({ page }) => {
  await page.goto('/ki-labor/nutzenrechner/');
  const r = page.locator('[data-rechner]');
  await r.getByLabel('Teamgrösse').fill('12');
  await r.getByLabel('Stunden pro Woche und Person').fill('10');
  await r.getByLabel('Stundensatz', { exact: true }).fill('65');
  await expect(r.locator('[data-wert="kostenMonat"]')).toHaveText(/^CHF 33.800$/);
  await expect(r.locator('[data-wert="paybackMonate"]')).not.toHaveText('');
  await expect(r.locator('[data-wert="paybackRechnung"]')).toContainText('Monate');
  await expect(r.locator('.rk-erklaerung')).toContainText('Was ist der Simple Payback?');
  await expect(r.getByRole('button', { name: /Drucken/ })).toBeVisible();
  await expect(r).not.toContainText('Erstgespräch');
});

test('Kompetenz Netzbau zeigt die Übersichtsgrafik mit Legende und KI-Kennzeichnung', async ({ page }) => {
  await page.goto('/');
  await page.locator('section.netzbau').getByRole('link', { name: /Netzbau, Glasfaser und Leitungsbau im Detail/ }).click();
  await expect(page).toHaveURL(/netzinfrastruktur-leitungsbau\/$/);
  const fig = page.locator('#netz-uebersicht');
  await expect(fig.locator('img')).toHaveAttribute('alt', /acht Schritten/);
  await expect(fig).toContainText('Hier arbeite ich');
  await expect(fig).toContainText('KI-generierte Illustration');
});

test('Kompetenz Netzbau zeigt das Kompetenzprofil mit Swisscom-Bezug und Hinweis, ohne interne Namen', async ({ page }) => {
  await page.goto('/kompetenzen/netzinfrastruktur-leitungsbau/');
  await expect(page.locator('.kp-karte')).toHaveCount(8);
  const main = page.locator('main');
  await expect(main).toContainText('Interessen der Swisscom als Bauherrin vertreten');
  await expect(main).toContainText('geben nicht die Haltung der Swisscom wieder');
  const text = (await main.innerText()).toLowerCase();
  for (const intern of ['cablex', 'swisscomgpt', 'c2 internal']) expect(text).not.toContain(intern);
});

test('Profil zeigt die Werdegang-Grafik vor den beruflichen Stationen', async ({ page }) => {
  await page.goto('/profil/');
  const fig = page.locator('#werdegang-grafik');
  await expect(fig.locator('img')).toHaveAttribute('alt', /^Infografik zum Werdegang/);
  await expect(fig).toContainText('KI-generierte Illustration');
});

test('Kernaussage erscheint als Zitat im KI-Labor und als Einleitung von KI × Tiefbau auf der Startseite', async ({ page }) => {
  await page.goto('/ki-labor/');
  const k = page.locator('.kernaussage');
  await expect(k).toContainText('Die KI liefert das Tempo');
  await expect(k.locator('figcaption')).toContainText('Alessandro Cortese');
  await expect(k.locator('figcaption')).toContainText('Bauherrenvertreter Tiefbau und Netzbau');
  await page.goto('/');
  await expect(page.locator('#ki .abschnitt-kopf')).toContainText('Die KI liefert das Tempo');
});

test('Kennzahlen zählen hoch und enden beim Wert aus dem HTML', async ({ page }) => {
  await page.goto('/');
  const werte = page.locator('[data-zaehlen]');
  await page.locator('.kennzahlen').evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(werte).toHaveText(['30+', '23.5', '17', '2'], { timeout: 5000 });
  // Beim Drucken stehen die Endwerte sofort da
  await page.goto('/');
  await page.evaluate(() => dispatchEvent(new Event('beforeprint')));
  expect(await werte.allTextContents()).toEqual(['30+', '23.5', '17', '2']);
});

test('Mit reduzierter Bewegung: Kennzahlen sofort, keine Seitenübergänge, kein Lesefortschritt', async ({ browser }) => {
  const kontext = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await kontext.newPage();
  await page.goto('/');
  expect(await page.locator('[data-zaehlen]').allTextContents()).toEqual(['30+', '23.5', '17', '2']);
  expect(await page.locator('.kopf').evaluate((e) => getComputedStyle(e).viewTransitionName)).toBe('none');
  await page.goto('/projekte/plessurbruecke-sassal/');
  expect(await page.locator('.kopf').evaluate((e) => getComputedStyle(e, '::after').content)).toBe('none');
  await kontext.close();
});

test('Fallstudie zeigt den Lesefortschritt unter der Kopfzeile', async ({ page }) => {
  await page.goto('/projekte/plessurbruecke-sassal/');
  await expect(page.locator('[data-lesefortschritt]')).toHaveCount(1);
  const fortschritt = () => page.locator('.kopf').evaluate((e) => getComputedStyle(e, '::after').scale);
  expect(await fortschritt()).toMatch(/^0( 1)?$/);
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await expect.poll(fortschritt).toMatch(/^1( 1)?$/);
});

test('Werdegang: Stationen leuchten auf, sobald die Trasse sie erreicht', async ({ page }) => {
  await page.goto('/profil/');
  const erste = page.locator('.zeitachse > li').first();
  await erste.evaluate((e) => e.scrollIntoView({ block: 'start', behavior: 'instant' }));
  await page.evaluate(() => window.scrollBy({ top: -innerHeight / 3, behavior: 'instant' }));
  await expect.poll(() => erste.evaluate((e) => getComputedStyle(e, '::before').backgroundColor)).toBe('rgb(143, 211, 255)');
  const letzte = page.locator('.zeitachse > li').last();
  expect(await letzte.evaluate((e) => getComputedStyle(e, '::before').backgroundColor)).toBe('rgb(10, 15, 20)');
});

test('Fallstudien und Referenzen nennen keine Protokolle oder Sitzungen', async ({ page }) => {
  await page.goto('/projekte/');
  const pfade = await page.locator('main a[href^="/projekte/"]').evaluateAll((links) =>
    [...new Set(links.map((a) => a.getAttribute('href') ?? '').filter((h) => /^\/projekte\/[^#]+\/$/.test(h)))],
  );
  expect(pfade.length).toBeGreaterThan(8);
  for (const pfad of ['/projekte/', ...pfade]) {
    await page.goto(pfad);
    const text = ((await page.locator('main').evaluate((m) => { const c = m.cloneNode(true) as HTMLElement; c.querySelectorAll('script, style, template').forEach((x) => x.remove()); return c.textContent; })) ?? '').toLowerCase();
    for (const wort of ['protokoll', 'sitzung', 'rapport', 'jour fixe', 'pendenz']) expect(text, `«${wort}» auf ${pfad}`).not.toContain(wort);
  }
});

// Netzbau-Quiz: beantwortet eine Runde; mit «richtig» anhand des Fragenpools (Rechenaufgaben stehen nicht im Pool)
async function spieleRunde(page: Page, richtig: boolean, hooks: { vorPruefen?: (i: number) => Promise<void>; nachPruefen?: (i: number) => Promise<void> } = {}) {
  const pool: { frage: string; antworten: { text: string; richtig: boolean }[] }[] = JSON.parse((await page.locator('[data-quiz-pool]').textContent()) ?? '[]');
  for (let i = 0; i < 10; i++) {
    await expect(page.locator('[data-stand]')).toHaveText(`Frage ${i + 1} von 10`);
    const fragetext = await page.locator('[data-fragetext]').textContent();
    const f = pool.find((x) => x.frage === fragetext);
    const antworten = page.locator('.qz-antwort');
    if (richtig && f) {
      for (const a of await antworten.all()) {
        const text = await a.locator('.qz-text').textContent();
        if (f.antworten.find((x) => x.text === text)?.richtig) await a.click();
      }
    } else await antworten.first().click();
    await hooks.vorPruefen?.(i);
    await page.getByRole('button', { name: 'Antwort prüfen' }).click();
    await expect(page.locator('[data-rueckmeldung]')).toBeVisible();
    await hooks.nachPruefen?.(i);
    await page.locator('[data-weiter]').click();
  }
}

test('Netzbau-Quiz: Runde mit Fortschritt, Erklärung, KI-Potenzial, Ergebnis, Bestwert und Zertifikat', async ({ page }) => {
  await page.goto('/netzbau-quiz/');
  await page.locator('.qz-karte', { hasText: 'BHV' }).click();
  await page.getByRole('button', { name: /Quiz starten/ }).click();
  await expect(page.locator('[data-stufe-anzeige]')).toContainText('BHV');
  const axeFrage = await new AxeBuilder({ page }).include('[data-quiz]').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(axeFrage.violations.map((v) => v.id)).toEqual([]);
  await spieleRunde(page, true, {
    nachPruefen: async (i) => {
      if (i !== 0) return;
      await expect(page.locator('.qz-ki')).toContainText('KI-Potenzial');
      await expect(page.locator('[data-rm-erklaerung]')).not.toBeEmpty();
      await expect(page.locator('[data-pruefen]')).toBeHidden();
      expect(await page.locator('[data-fortschritt]').evaluate((e) => (e as HTMLProgressElement).value)).toBe(1);
    },
  });
  await expect(page.locator('[data-erg-titel]')).toContainText('von 10 richtig');
  await expect(page.locator('[data-kategorien] li').first()).toBeVisible();
  const axeErgebnis = await new AxeBuilder({ page }).include('[data-quiz]').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(axeErgebnis.violations.map((v) => v.id)).toEqual([]);

  // Bestwert lokal gespeichert und nach dem Neuladen sichtbar
  expect(JSON.parse((await page.evaluate(() => localStorage.getItem('netzbau-quiz-bestwerte'))) ?? '[]')).toHaveLength(1);
  // Zertifikat: alle Fachfragen richtig, höchstens die eine Rechenaufgabe falsch, also mindestens 90 %
  await expect(page.locator('[data-zert-ok]')).toBeVisible();
  await page.evaluate(() => { window.print = () => document.body.setAttribute('data-gedruckt', 'ja'); });
  await page.fill('[data-zert-name]', 'Test Person');
  await page.getByRole('button', { name: 'Zertifikat als PDF' }).click();
  await expect(page.locator('body')).toHaveAttribute('data-gedruckt', 'ja');
  await expect(page.locator('body')).toHaveClass(/druck-zertifikat/);
  await expect(page.locator('[data-zt-name]')).toHaveText('Test Person');
  await expect(page.locator('[data-zt-text]')).toContainText('bestanden');
  await expect(page.locator('.qz-zertifikat')).toContainText('Keine offizielle Qualifikation');
  await page.reload();
  await expect(page.locator('[data-bestwerte] tbody tr')).toHaveCount(1);
});

test('Netzbau-Quiz: Zeitmodus zählt herunter und wertet abgelaufene Fragen als falsch', async ({ page }) => {
  await page.clock.install();
  await page.goto('/netzbau-quiz/');
  await page.locator('.qz-karte', { hasText: 'Zeitmodus' }).click();
  await page.getByRole('button', { name: /Quiz starten/ }).click();
  await expect(page.locator('[data-timer]')).toBeVisible();
  const start = Number((await page.locator('[data-timer-text]').textContent())?.replace(/\D/g, ''));
  expect(start).toBeGreaterThanOrEqual(45);
  await page.clock.runFor(10_000);
  expect(Number((await page.locator('[data-timer-text]').textContent())?.replace(/\D/g, ''))).toBeLessThan(start);
  await page.clock.runFor(120_000);
  await expect(page.locator('[data-rm-titel]')).toHaveText('Die Zeit ist abgelaufen.');
  await expect(page.locator('[data-punkte]')).toHaveText('0');
});

test('Netzbau-Quiz: Spezialbereich stellt Kosten-, Ausmass- und Regieaufgaben mit Rechengenerator', async ({ page }) => {
  await page.goto('/netzbau-quiz/');
  await page.locator('.qz-karte', { hasText: 'Spezialbereich Kosten' }).click();
  await page.getByRole('button', { name: /Quiz starten/ }).click();
  let rechenaufgaben = 0;
  await spieleRunde(page, false, {
    vorPruefen: async () => {
      const meta = (await page.locator('[data-meta]').textContent()) ?? '';
      expect(meta).toContain('Kosten, Ausmass und Regie');
      if (meta.includes('Rechenaufgabe')) rechenaufgaben++;
    },
  });
  expect(rechenaufgaben).toBeGreaterThanOrEqual(4);
});

test('Probierfrage aus dem Netzbau-Quiz auf der Kompetenz Netzbau, Link von der Startseite', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-quiz-teaser]')).toHaveCount(0);
  await expect(page.locator('section.netzbau a[href="/netzbau-quiz/"]')).toHaveCount(1);
  for (const pfad of ['/kompetenzen/netzinfrastruktur-leitungsbau/']) {
    await page.goto(pfad);
    const block = page.locator('[data-quiz-teaser]');
    await expect(block.locator('.qt-antwort').first()).toBeVisible();
    await block.locator('.qt-antwort').first().click();
    await expect(block.locator('[data-qt-urteil]')).toHaveText(/^(Richtig\.|Nicht ganz\.)/);
    await expect(block.getByRole('link', { name: /Quiz/ })).toHaveAttribute('href', /netzbau-quiz/);
  }
  // Auf der Kompetenzseite steht die Probierfrage direkt nach der Netz-Übersicht
  expect(await page.evaluate(() => {
    const grafik = document.querySelector('#netz-uebersicht');
    const block = document.querySelector('[data-quiz-teaser]');
    return !!grafik && !!block && !!(grafik.compareDocumentPosition(block) & Node.DOCUMENT_POSITION_FOLLOWING) && !!block.closest('.prosa');
  })).toBe(true);
});

test('Grafiken öffnen sich vergrössert und lassen sich mit ×, Esc und Klick daneben wieder schliessen', async ({ page }) => {
  for (const [pfad, grafik] of [['/profil/', '#werdegang-grafik'], ['/kompetenzen/netzinfrastruktur-leitungsbau/', '#netz-uebersicht']]) {
    await page.goto(pfad);
    const dialog = page.locator('[data-bildzoom]');
    const vorschau = page.locator(`${grafik} picture`);
    await vorschau.scrollIntoViewIfNeeded();
    // Öffnen und mit × schliessen; die Seite bleibt dieselbe
    await vorschau.click();
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('img')).toHaveJSProperty('complete', true);
    expect(await dialog.locator('img').evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(1000);
    await expect(page).toHaveURL(new RegExp(`${pfad}$`));
    await page.getByRole('button', { name: 'Vergrösserung schliessen' }).click();
    await expect(dialog).toBeHidden();
    // Esc
    await vorschau.click();
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    // Klick neben das Bild
    await page.locator(`${grafik} figcaption a`).click();
    await expect(dialog).toBeVisible();
    await page.mouse.click(5, (page.viewportSize()?.height ?? 600) - 5);
    await expect(dialog).toBeHidden();
  }
});

test('Profil zeigt Zitate aus dem Schlusszeugnis 2025, ohne Geburtsdatum und ohne Namen der Unterzeichnenden', async ({ page }) => {
  await page.goto('/profil/');
  const zeugnisse = page.locator('section[aria-labelledby="zeugnis-titel"]');
  await expect(zeugnisse.locator('.zeugnis-gross')).toContainText('umfassend, sicher und vollkommen');
  await expect(zeugnisse.locator('.zeugnis-gross')).toContainText('Schlusszeugnis 2025');
  await expect(zeugnisse).toContainText('Wir bedauern seinen Austritt sehr');
  await expect(zeugnisse).toContainText('zum Leiter Projektierung/Bau');
  await expect(page.locator('.zeitachse')).toContainText('Aufgrund guter Leistungen aus der Bauleitung befördert');
  for (const pfad of ['/', '/profil/', '/kompetenzen/netzinfrastruktur-leitungsbau/']) {
    await page.goto(pfad);
    const text = await page.locator('body').innerText();
    for (const privat of ['1977', 'Hartmann', 'Kaufmann']) expect(text, `${privat} auf ${pfad}`).not.toContain(privat);
  }
});

test('Video bei Netzbau: Standbild, Kennzeichnung, startet sichtbar und lässt sich anhalten', async ({ page }) => {
  await page.goto('/kompetenzen/netzinfrastruktur-leitungsbau/');
  const figur = page.locator('[data-weg-video]');
  const video = figur.locator('video');
  await expect(video).toHaveAttribute('poster', /rechenzentrum-wohnzimmer-v2-poster\.webp$/);
  await expect(video.locator('source[type="video/webm"]')).toHaveCount(1);
  await expect(figur.locator('figcaption')).toContainText('KI-generiertes Video');
  expect(await video.evaluate((v: HTMLVideoElement) => v.muted && v.loop && !v.controls)).toBe(true);
  await video.scrollIntoViewIfNeeded();
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => !v.paused), { timeout: 10_000 }).toBe(true);
  const knopf = figur.getByRole('button', { name: 'Video anhalten' });
  await knopf.click();
  await expect(figur.getByRole('button', { name: 'Video abspielen' })).toBeVisible();
  expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
});

test('Video bei Netzbau startet bei «Bewegung reduzieren» nicht von selbst', async ({ browser }) => {
  const kontext = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await kontext.newPage();
  await page.goto('/kompetenzen/netzinfrastruktur-leitungsbau/');
  const video = page.locator('[data-weg-video] video');
  await video.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  await page.locator('[data-weg-video]').getByRole('button', { name: 'Video abspielen' }).click();
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => !v.paused), { timeout: 10_000 }).toBe(true);
  await kontext.close();
});

test('Gesetzesprüfung: Beispiel liefert Fundstellen nach Ebene, Fristen, Quellen und Prompt', async ({ page }) => {
  await page.goto('/ki-labor/');
  await page.locator('main').getByRole('link', { name: /Gesetzesprüfung/ }).click();
  await expect(page).toHaveURL(/\/ki-labor\/gesetzespruefung\/$/);
  const gp = page.locator('[data-gesetz]');
  await expect(gp.locator('[data-kanton]')).toHaveValue('GR');
  await gp.getByRole('button', { name: 'Beispiel einsetzen' }).click();
  await expect(gp.locator('.gp-dok')).toHaveCount(1);
  await expect(gp.locator('.gp-dok select')).toHaveValue('gemeinde');

  const gemeinde = gp.locator('.gp-ebene[data-ebene="gemeinde"]');
  await expect(gemeinde.locator('.gp-fund header strong', { hasText: 'Art. 3 Bewilligungspflicht' })).toHaveCount(1);
  await expect(gemeinde.locator('.gp-fund mark').first()).toBeVisible();
  await expect(gp.locator('.gp-ebene[data-ebene="bund"]')).toContainText('Kein Bundesrecht eingefügt');
  await expect(gp.locator('.gp-ebene[data-ebene="bund"] a')).toHaveAttribute('href', /fedlex\.admin\.ch/);
  await expect(gp.locator('.gp-ebene[data-ebene="kanton"] a').first()).toHaveAttribute('href', 'https://www.gr-lex.gr.ch');
  await expect(gp.locator('.gp-fristen')).toContainText('während fünf Jahren');

  const prompt = gp.locator('[data-prompt]');
  await expect(prompt).toContainText('Gemeinde Musterdorf, Kanton Graubünden, Schweiz');
  await expect(prompt).toContainText('Art. 3 Bewilligungspflicht');
  await expect(prompt.locator('mark')).toHaveCount(0);
  const axe = await new AxeBuilder({ page }).include('[data-gesetz]').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(axe.violations.map((v) => v.id)).toEqual([]);

  await gp.getByRole('button', { name: /neuer Belag/ }).click();
  await expect(gemeinde.locator('.gp-fund header strong').first()).toHaveText('Art. 6 Aufbruchsperre');
  await gp.locator('.gp-dok select').selectOption('kanton');
  await expect(gp.locator('.gp-ebene[data-ebene="kanton"] .gp-fund').first()).toBeVisible();
  await gp.getByRole('button', { name: 'Entfernen: Beispielreglement (fiktiv)' }).click();
  await expect(gp.locator('.gp-dok')).toHaveCount(0);
  await expect(gp.locator('[data-leer]')).toBeVisible();
});

test('Gesetzesprüfung liest eine PDF im Browser und ordnet sie dem Bund zu', async ({ page, context }) => {
  const druck = await context.newPage();
  await druck.setContent(`<!doctype html><html lang="de"><body style="font-family: sans-serif">
    <p>Bundesgesetz über Musterleitungen (Musterleitungsgesetz, MLG)</p>
    <p>vom 1. Juni 2020 (Stand am 1. Januar 2026)</p>
    <p>Die Bundesversammlung der Schweizerischen Eidgenossenschaft beschliesst:</p>
    <p>Art. 1 Zweck</p><p>1 Dieses Gesetz regelt fiktive Musterleitungen.</p>
    <p>Art. 2 Benützung von Boden im Gemeingebrauch</p>
    <p>1 Die Eigentümer von Strassen müssen Leitungen dulden.</p>
    <p>2 Die Bewilligung ist innert 60 Tagen zu erteilen.</p>
  </body></html>`);
  const pdf = await druck.pdf({ format: 'A4' });
  await druck.close();

  await page.goto('/ki-labor/gesetzespruefung/');
  const gp = page.locator('[data-gesetz]');
  await gp.locator('[data-frage]').fill('Muss die Gemeinde Leitungen in der Strasse bewilligen, und innert welcher Frist?');
  await gp.locator('[data-datei]').setInputFiles({ name: 'musterleitungsgesetz.pdf', mimeType: 'application/pdf', buffer: pdf });
  await expect(gp.locator('[data-status]')).toContainText('erkannt als Bundesrecht', { timeout: 20_000 });
  await expect(gp.locator('.gp-dok')).toContainText('2 Artikel');
  await expect(gp.locator('.gp-dok')).toContainText('Stand 1. Januar 2026');
  const bund = gp.locator('.gp-ebene[data-ebene="bund"]');
  await expect(bund.locator('.gp-fund header strong').first()).toHaveText('Art. 2 Benützung von Boden im Gemeingebrauch');
  await expect(gp.locator('.gp-fristen')).toContainText('innert 60 Tagen');
  await expect(gp.locator('[data-prompt]')).toContainText('Bundesrecht: Bundesgesetz über Musterleitungen');
});

test('Jahreswerte 2021–2025 mit Link zum Strassenbauprogramm auf Profil und Startseite', async ({ page }) => {
  for (const pfad of ['/profil/', '/']) {
    await page.goto(pfad);
    const knopf = page.locator('.perspektive', { hasText: '2021–2025' }).locator('.klapp-knopf');
    if (pfad === '/' && await knopf.isVisible()) await knopf.click();
    await expect(page.getByText(/rund 23\.5 Mio\. CHF pro Jahr: rund 10\.5 Mio\. baulicher Unterhalt/).first()).toBeVisible();
    const link = page.getByRole('link', { name: /Strassenbauprogramm 2021–2024/ }).first();
    await expect(link).toHaveAttribute('href', /^https:\/\/www\.gr\.ch\/.*bericht_strassenbauprogramm_2021-2024\.pdf$/);
    await expect(link).toHaveAttribute('target', '_blank');
  }
});

test('Profil: Station Leiter Projektierung / Bau mit Bauherrenvertretung, Führung und Pikett als Einsatzleiter', async ({ page }) => {
  await page.goto('/profil/');
  const station = page.locator('.zeitachse > li', { has: page.getByRole('heading', { name: 'Leiter Projektierung / Bau' }) });
  await expect(station.locator('ul > li')).toHaveCount(11);
  for (const text of ['vier Bauleitern', 'Fach-, Kosten-, Qualitäts-, Termin- und Sicherheitsvorgaben', 'Neu- und Ausbauprojekten auf Verbindungsstrassen', 'Unterstützung des Bezirkschefs', 'Pikettdienst als Einsatzleiter']) {
    await expect(station).toContainText(text);
  }
});

test('UI-Prüfung: Gesetzesprüfung sagt eine kurze Zusammenfassung an und fragt vor dem Leeren nach', async ({ page }) => {
  await page.goto('/ki-labor/gesetzespruefung/');
  const gp = page.locator('[data-gesetz]');
  await expect(gp.locator('[data-ergebnis]')).not.toHaveAttribute('aria-live', /.+/);
  await expect(gp.locator('.gp-beispielfragen')).toBeVisible();
  await gp.getByRole('button', { name: 'Beispiel einsetzen' }).click();
  await expect(gp.locator('[data-ansage]')).toHaveText(/^\d+ Fundstellen: \d+ Gemeinde$/);
  page.once('dialog', (d) => d.dismiss());
  await gp.getByRole('button', { name: 'Leeren' }).click();
  await expect(gp.locator('.gp-dok')).toHaveCount(1);
  page.once('dialog', (d) => { expect(d.message()).toContain('eingefügten Erlass'); d.accept(); });
  await gp.getByRole('button', { name: 'Leeren' }).click();
  await expect(gp.locator('.gp-dok')).toHaveCount(0);
  await expect(gp.locator('[data-ansage]')).toHaveText('');
});

test('UI-Prüfung: Werkbank sagt das Prüfergebnis kurz an statt den ganzen Bereich', async ({ page }) => {
  await page.goto('/ki-labor/werkbank/#lv-plausibilitaet');
  const wb = page.locator('#lv-plausibilitaet');
  await expect(wb.locator('[data-pruefung]')).not.toHaveAttribute('aria-live', /.+/);
  await wb.getByRole('button', { name: 'Beispiel einsetzen' }).click();
  await expect(wb.locator('[data-pruef-ansage]')).toHaveText(/^Prüfung: .*\d+ Fehler.*\.$/);
});

test('UI-Prüfung: Klickflächen der Textlinks mindestens 44 px hoch', async ({ page }) => {
  for (const [pfad, auswahl] of [['/projekte/', '.ref-fallstudie'], ['/projekte/', '.bildband figcaption a:not(small a)'], ['/ki-labor/', '.feld-link']] as const) {
    await page.goto(pfad);
    const link = page.locator(auswahl).first();
    await link.scrollIntoViewIfNeeded();
    // Die Klickfläche reicht unsichtbar 11 px über und unter den Text hinaus (::after)
    const treffer = await link.evaluate((e) => {
      const r = e.getBoundingClientRect();
      const x = r.left + r.width / 2;
      return [r.top - 10, r.bottom + 10].map((y) => document.elementFromPoint(x, y)?.closest('a') === e);
    });
    expect(treffer, pfad).toEqual([true, true]);
  }
});

test('UI-Prüfung: Schriften vorgeladen, kein Layoutsprung beim Laden der Werkzeugseiten', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Messung auf Desktop-Breite');
  const warnungen: string[] = [];
  page.on('console', (m) => { if (/preloaded using link preload but not used/.test(m.text())) warnungen.push(m.text()); });
  await page.addInitScript(() => {
    (window as unknown as { cls: number }).cls = 0;
    new PerformanceObserver((l) => {
      for (const e of l.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!e.hadRecentInput) (window as unknown as { cls: number }).cls += e.value;
    }).observe({ type: 'layout-shift', buffered: true });
  });
  for (const pfad of ['/ki-labor/gesetzespruefung/', '/ki-labor/werkbank/', '/ki-labor/nutzenrechner/', '/']) {
    await page.goto(pfad, { waitUntil: 'networkidle' });
    await expect(page.locator('link[rel="preload"][as="font"]')).toHaveCount(2);
    expect(await page.evaluate(() => (window as unknown as { cls: number }).cls), pfad).toBeLessThan(0.1);
  }
  expect(warnungen).toEqual([]);
});

test('UI-Prüfung: Beschriftung im Leitmotiv erscheint mindestens 12 px gross', async ({ browser }) => {
  for (const width of [1440, 1024, 768]) {
    const kontext = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await kontext.newPage();
    await page.goto('/');
    const groessen = await page.locator('.leitmotiv svg').evaluate((s: SVGSVGElement) => {
      const k = s.getBoundingClientRect().width / s.viewBox.baseVal.width;
      return [...s.querySelectorAll('text')].filter((t) => getComputedStyle(t).display !== 'none').map((t) => parseFloat(getComputedStyle(t).fontSize) * k);
    });
    expect(groessen.length, `${width}`).toBeGreaterThan(0);
    expect(Math.min(...groessen), `${width}`).toBeGreaterThanOrEqual(11.95);
    await kontext.close();
  }
});

test('Redesign: Kontakt als Schaltfläche in der Kopfzeile, Fusszeile mit drei beschrifteten Spalten', async ({ page, isMobile }) => {
  await page.goto('/');
  const cta = page.locator('.kopf-kontakt');
  await expect(cta).toHaveText('Kontakt');
  await expect(cta).toBeVisible();
  if (isMobile) await expect(page.locator('.nav-knopf svg.menue-symbol')).toHaveCount(1);
  await cta.click();
  await expect(page).toHaveURL(/\/kontakt\/$/);
  await expect(page.locator('.kopf-kontakt')).toHaveAttribute('aria-current', 'page');
  const fuss = page.locator('footer nav[aria-label="Fusszeile"]');
  await expect(fuss.locator('.fuss-titel')).toHaveText(['Seiten', 'Ausprobieren', 'Rechtliches']);
  await expect(fuss.getByRole('link', { name: 'Netzbau-Quiz' })).toHaveAttribute('href', '/netzbau-quiz/');
});

test('Redesign: kein seitliches Scrollen auf 320 px und iPad', async ({ browser }) => {
  for (const viewport of [{ width: 320, height: 640 }, { width: 834, height: 1112 }]) {
    const kontext = await browser.newContext({ viewport });
    const page = await kontext.newPage();
    for (const pfad of ['/', '/profil/', '/projekte/', '/kompetenzen/netzinfrastruktur-leitungsbau/', '/ki-labor/gesetzespruefung/', '/kontakt/']) {
      await page.goto(pfad);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${viewport.width} ${pfad}`).toBeLessThanOrEqual(0);
    }
    await kontext.close();
  }
});

test('Redesign: Meta-Beschreibung höchstens 160 Zeichen und Brotkrumen als strukturierte Daten', async ({ page }) => {
  for (const pfad of ['/projekte/lehnenbruecke-ricaldei/', '/netzbau-quiz/', '/ki-labor/gesetzespruefung/']) {
    await page.goto(pfad);
    const beschreibung = await page.locator('meta[name="description"]').getAttribute('content');
    expect(beschreibung!.length, pfad).toBeLessThanOrEqual(160);
    const daten = await page.locator('script[type="application/ld+json"]').allTextContents();
    const krumen = daten.map((d) => JSON.parse(d)).filter((d) => d['@type'] === 'BreadcrumbList');
    expect(krumen, pfad).toHaveLength(1);
    expect(krumen[0].itemListElement[0].name).toBe('Start');
  }
});

test('Redesign: PDF-Ablage zeigt während des Lesens «lädt» und ist gesperrt', async ({ page, context }) => {
  const druck = await context.newPage();
  await druck.setContent('<p>Reglement der Gemeinde Testdorf</p><p>Die Gemeindeversammlung beschliesst:</p><p>Art. 1 Bewilligung</p><p>Grabarbeiten brauchen eine Bewilligung.</p>');
  const pdf = await druck.pdf({ format: 'A4' });
  await druck.close();
  await page.goto('/ki-labor/gesetzespruefung/');
  const ablage = page.locator('[data-ablage]');
  // Zustand während des Lesens festhalten (das Lesen ist lokal sehr schnell)
  await page.evaluate(() => {
    const a = document.querySelector('[data-ablage]')!;
    (window as unknown as { zustaende: string[] }).zustaende = [];
    new MutationObserver(() => (window as unknown as { zustaende: string[] }).zustaende.push(`${a.getAttribute('aria-busy')}|${(a.querySelector('input') as HTMLInputElement).disabled}`))
      .observe(a, { attributes: true, subtree: true, attributeFilter: ['aria-busy', 'disabled'] });
  });
  await page.locator('[data-datei]').setInputFiles({ name: 'reglement.pdf', mimeType: 'application/pdf', buffer: pdf });
  await expect(page.locator('[data-status]')).toContainText('erkannt als', { timeout: 20_000 });
  const zustaende = await page.evaluate(() => (window as unknown as { zustaende: string[] }).zustaende);
  expect(zustaende).toContain('true|true');
  await expect(ablage).toHaveAttribute('aria-busy', 'false');
  await expect(page.locator('[data-datei]')).toBeEnabled();
});

test('Referenzobjekte: 56 Objekte, Details im Dialog mit Blättern und Bildzoom, ohne Namen von Personen', async ({ page, isMobile }) => {
  await page.goto('/projekte/');
  const ro = page.locator('#referenzobjekte');
  await expect(ro.locator('article')).toHaveCount(56);
  // Zuerst gekürzt (Desktop 12, Handy 6), «Alle 56 anzeigen» zeigt den Rest und setzt den Fokus dorthin
  await expect(ro.locator('article:visible')).toHaveCount(isMobile ? 6 : 12);
  const mehr = ro.getByRole('button', { name: 'Alle 56 Referenzobjekte anzeigen' });
  await mehr.click();
  await expect(ro.locator('article:visible')).toHaveCount(56);
  await expect(mehr).toBeHidden();
  await expect(ro.locator('article:visible').nth(isMobile ? 6 : 12).locator('[data-ro-oeffnen]')).toBeFocused();
  await expect(ro.locator('.ro-nachweis')).toHaveText('Fotos: Alessandro Cortese · Luftbilder Kreisel Felsenau: © swisstopo (SWISSIMAGE)');
  // Kachel öffnet den Dialog mit vollem Text, Adresse zeigt das Objekt
  const dialog = page.locator('[data-ro-dialog]');
  await page.locator('#ref-seegrube [data-ro-oeffnen]').click();
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('h3')).toHaveText('Lehnenbrücke Seegrube, Arosa – Ersatz durch Stützmauer');
  await expect(dialog.locator('.ro-rolle')).toContainText('Auftragsbegleiter Bauherrschaft');
  await expect(page).toHaveURL(/#ref-seegrube$/);
  // Bilder im Dialog: Zoom mit Bildtext und Blättern, Escape schliesst zuerst den Zoom
  const zoom = page.locator('[data-bildzoom]');
  await dialog.locator('.ro-vorschau a').first().click();
  await expect(zoom).toBeVisible();
  await expect(zoom.locator('[data-bildzoom-text]')).toHaveText('Vorher: Lehnenbrücke von 1930 auf Einzelstützen');
  await expect(zoom.locator('[data-bildzoom-zaehler]')).toHaveText('2 / 6');
  await expect(zoom.locator('img')).toHaveJSProperty('complete', true);
  expect(await zoom.locator('img').evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(700);
  await page.getByRole('button', { name: 'Nächstes Bild' }).click();
  await expect(zoom.locator('[data-bildzoom-zaehler]')).toHaveText('3 / 6');
  await page.keyboard.press('Escape');
  await expect(zoom).toBeHidden();
  await expect(dialog).toBeVisible();
  // Blättern zwischen Objekten mit Knopf und Pfeiltaste
  const posAnfang = await dialog.locator('[data-ro-pos]').textContent();
  await dialog.getByRole('button', { name: 'Nächstes Objekt' }).click();
  await expect(dialog.locator('[data-ro-pos]')).not.toHaveText(posAnfang ?? '');
  await page.keyboard.press('ArrowLeft');
  await expect(dialog.locator('[data-ro-pos]')).toHaveText(posAnfang ?? '');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.locator('#ref-seegrube [data-ro-oeffnen]')).toBeFocused();
  // Keine Namen von Personen (auch nicht im verborgenen Volltext); Rollen nicht aufgewertet
  const text = (await ro.evaluate((e) => e.textContent)) ?? '';
  for (const name of ['R. Hartmann', 'C. Ernst', 'W. Marti', 'J. Kurath', 'Brüllmann', 'Rüttimann', 'Caminada', 'Bürgin', 'Koller', 'Caluori', 'Lerch', 'R. Brot', 'Hagmann', 'Jörger', 'Krummenacher', 'Somaini', 'Tgetgel', 'J. Wolf', 'Ryffel', 'Amacher', 'Riedlechner', 'Dosch', 'Deflorin', 'R. Bühler', 'M. Zwicky', 'R. Wyrsch', 'Chitvanni', 'Züger', 'Bauführung', 'Vertreter Unternehmung', 'Angebote']) expect(text, name).not.toContain(name);
  await expect(page.locator('#ref-sassal .ro-rolle')).toContainText('Die Projektleitung lag nicht bei mir.');
  await expect(page.locator('#ref-jenins-io .ro-rolle')).toContainText('Örtliche Bauleitung Bauherrschaft');
  await expect(page.locator('#ref-ricaldei')).toContainText('07/2022');
  await expect(page.locator('#ref-says .ro-beteiligte')).toHaveText('Ingenieur: Liesch Ingenieure AG · Unternehmer: Zindel + Co. AG');
  await expect(page.locator('#ref-sagatobel .ro-rolle-titel')).toHaveText('Meine Rolle · Leiter Projektierung / Bau, Bezirk 1');
  await expect(page.locator('#ref-trimmis .ro-rolle-titel')).toHaveText('Meine Rolle · Casutt Wyrsch Zwicky AG');
  // Felsenau: Luftbilder vorher/nachher von swisstopo mit Quellenangabe; Felssicherung Sassal weiterhin ohne Bild
  const felsenau = page.locator('#ref-felsenau a[data-bildtext]');
  await expect(felsenau).toHaveCount(2);
  await expect(felsenau.nth(0)).toHaveAttribute('data-bildtext', /^Nachher: .*Luftbild 2011 · © swisstopo \(SWISSIMAGE\)$/);
  await expect(felsenau.nth(1)).toHaveAttribute('data-bildtext', /^Vorher: .*Luftbild 2008 · © swisstopo \(SWISSIMAGE\)$/);
  await expect(page.locator('#ref-felssicherung-sassal .ro-bild-leer')).toHaveCount(1);
  await expect(page.locator('#ref-calfreisen-sm')).toHaveCount(0);
  // «Bilder» in der Referenzliste öffnet das Objekt
  const mehrListe = page.locator('#referenzliste [data-ref-mehr]');
  if (await mehrListe.isVisible()) await mehrListe.click();
  await page.locator('.ref-liste li', { hasText: 'Lehnenbrücke Sagatobel' }).getByRole('link', { name: /^Bilder/ }).click();
  await expect(page).toHaveURL(/#ref-sagatobel$/);
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('h3')).toContainText('Lehnenbrücke Sagatobel');
});

test('Referenzobjekte: Filter, Suche, Sortierung und Ansicht', async ({ page, isMobile }) => {
  await page.goto('/projekte/');
  const ro = page.locator('#referenzobjekte');
  const zaehler = ro.locator('[data-ro-zaehler]');
  const sichtbar = ro.locator('article:visible');
  await ro.locator('.ro-fach').getByRole('button', { name: /^Kunstbauten/ }).click();
  await expect(zaehler).toHaveText(/^\d+ von 56 Referenzobjekten$/);
  const kunstbauten = await sichtbar.count();
  expect(kunstbauten).toBeGreaterThan(10);
  expect(kunstbauten).toBeLessThan(56);
  // Fachgebiet steht in der Adresse und bleibt nach dem Neuladen
  await expect(page).toHaveURL(/ro-fach=kunstbauten/);
  await page.reload();
  await expect(ro.locator('article:visible')).toHaveCount(kunstbauten);
  // Suche
  await ro.getByLabel('Suchen').fill('Seegrube');
  await expect(sichtbar).toHaveCount(1);
  await expect(zaehler).toHaveText('1 von 56 Referenzobjekten');
  await ro.getByLabel('Suchen').fill('Zzzz');
  await expect(ro.locator('[data-ro-leer]')).toBeVisible();
  await ro.locator('[data-ro-leer]').getByRole('button', { name: 'Filter zurücksetzen' }).click();
  // Ohne Filter wieder gekürzt
  await expect(sichtbar).toHaveCount(isMobile ? 6 : 12);
  await expect(ro.locator('[data-ro-mehr]')).toBeVisible();
  // Sortierung nach Summe: erste Kachel hat die grösste Summe
  await ro.getByLabel('Sortierung').selectOption('summe');
  const summen = await ro.locator('article').evaluateAll((a) => a.map((x) => Number((x as HTMLElement).dataset.summe)));
  expect(summen[0]).toBe(Math.max(...summen));
  // Rolle und Arbeitgeber
  await ro.getByLabel('Arbeitgeber').selectOption('cwz');
  await ro.getByLabel('Rolle').selectOption('projektierung');
  for (const t of await sichtbar.locator('.ro-ag').allTextContents()) expect(t).toContain('Casutt Wyrsch Zwicky AG');
  // Listenansicht
  await ro.getByRole('button', { name: 'Liste' }).click();
  await expect(ro.locator('[data-ro-raster]')).toHaveAttribute('data-ansicht', 'liste');
  await expect(ro.getByRole('button', { name: 'Liste' })).toHaveAttribute('aria-pressed', 'true');
});

test('Referenzobjekte auf 375 px: kompakte Kacheln, Dialog bildschirmfüllend, Foto ganz sichtbar', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto('/projekte/#referenzobjekte');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  const karte = page.locator('#ref-aspen .ro-karte');
  await karte.scrollIntoViewIfNeeded();
  const [bild, titel] = await Promise.all([karte.locator('.ro-bild').boundingBox(), karte.locator('.ro-titel').boundingBox()]);
  expect(titel!.x).toBeGreaterThan(bild!.x + bild!.width - 1);
  await karte.locator('[data-ro-oeffnen]').click();
  const dialog = page.locator('[data-ro-dialog]');
  await expect(dialog).toBeVisible();
  const d = await dialog.boundingBox();
  expect(d!.width).toBeGreaterThanOrEqual(374);
  await dialog.locator('.ro-haupt').click();
  const zoombild = page.locator('[data-bildzoom] img');
  await expect(zoombild).toHaveJSProperty('complete', true);
  const box = await zoombild.boundingBox();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(375);
});

test('Referenzobjekte: Karte läuft am Desktop neben den Kacheln mit, «Alle anzeigen» steht darunter', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Auf dem Handy steht die Karte auf Wunsch über den Kacheln');
  await page.goto('/projekte/');
  const ro = page.locator('#referenzobjekte');
  const karte = ro.locator('[data-ro-kartenfeld]');
  for (const n of [0, 6, 10]) {
    const kachel = ro.locator('article:visible').nth(n);
    await kachel.scrollIntoViewIfNeeded();
    await expect(karte.locator('img')).toBeInViewport({ ratio: 0.5 });
    const [k, m] = [await kachel.boundingBox(), await karte.boundingBox()];
    expect(m!.x).toBeGreaterThan(k!.x + k!.width);
  }
  const [raster, knopf] = [await ro.locator('[data-ro-raster]').boundingBox(), await ro.locator('[data-ro-mehr]').boundingBox()];
  expect(knopf!.y).toBeGreaterThanOrEqual(raster!.y + raster!.height);
  expect(knopf!.x).toBe(raster!.x);
});

test('Referenzobjekte: in der Listenansicht überlappt nichts, mit und ohne Karte', async ({ page }) => {
  await page.goto('/projekte/');
  const ro = page.locator('#referenzobjekte');
  await ro.getByRole('button', { name: 'Liste', exact: true }).click();
  await ro.locator('[data-ro-mehr]').click();
  const ueberlappt = () => ro.locator('.ro-karte').evaluateAll((karten) => karten.flatMap((k) => {
    const teile = Array.from(k.querySelectorAll('.ro-zeit, .ro-sk-marke, .ro-titel, .ro-lage, .ro-rolle-kurz, .ro-fakt, .ro-ag')).map((e) => ({ e, r: e.getBoundingClientRect() }));
    return teile.flatMap((a, i) => teile.slice(i + 1)
      .filter((b) => !a.e.contains(b.e) && a.r.right > b.r.left + 1 && a.r.left < b.r.right - 1 && a.r.bottom > b.r.top + 1 && a.r.top < b.r.bottom - 1)
      .map((b) => `${k.querySelector('.ro-titel')?.textContent?.trim()}: ${a.e.className} / ${b.e.className}`));
  }));
  await expect(ro.locator('.ro-karte:visible')).toHaveCount(56);
  expect(await ueberlappt()).toEqual([]);
  await ro.getByRole('button', { name: 'Karte', exact: true }).click();
  expect(await ueberlappt()).toEqual([]);
});

test('Referenzobjekte: Projektkarte mit Punkten, Filter wirkt auf die Karte, Klick öffnet die Details', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/projekte/');
  const ro = page.locator('#referenzobjekte');
  const karte = ro.locator('[data-ro-map]');
  await expect(karte).toBeVisible();
  await expect(ro.locator('.ro-map-legende')).toContainText('Kartengrundlage © swisstopo');
  await expect(karte.locator('[data-punkt]')).toHaveCount(56);
  // Filter blendet Punkte aus
  await ro.locator('.ro-fach').getByRole('button', { name: /^Werkleitungsbau/ }).click();
  const sichtbar = await ro.locator('article:visible').count();
  await expect(karte.locator('[data-punkt]:not(.aus)')).toHaveCount(sichtbar);
  await ro.locator('.ro-fach').getByRole('button', { name: /^Alle/ }).click();
  // Punkt per Tastatur: Name erscheint, Enter öffnet die Details
  await karte.locator('[data-punkt="flaesch"]').focus();
  await expect(karte.locator('[data-ro-label]')).toContainText('Rheinbrücke Fläsch');
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-ro-dialog]')).toBeVisible();
  await expect(page.locator('[data-ro-dialog] h3')).toContainText('Rheinbrücke Fläsch');
  await page.keyboard.press('Escape');
  // Karte lässt sich ausblenden
  await ro.getByRole('button', { name: 'Karte' }).click();
  await expect(karte).toBeHidden();
});

test('Referenzobjekte: acht Schlüsselprojekte vorne, Filter und Öffnen der Details', async ({ page, isMobile }) => {
  await page.goto('/projekte/');
  const ro = page.locator('#referenzobjekte');
  const sk = ro.locator('.ro-schluessel li');
  await expect(sk).toHaveCount(8);
  await expect(sk.first()).toContainText('Lehnenbrücke Sagatobel');
  await expect(ro.locator('#ref-carrerabach .ro-sk-marke')).toHaveText('Schlüsselprojekt');
  // Filter «Nur Schlüsselprojekte»
  await ro.locator('[data-ro-schluessel]').click();
  await expect(ro.locator('article:visible')).toHaveCount(8);
  await expect(ro.locator('[data-ro-zaehler]')).toHaveText('8 von 56 Referenzobjekten');
  await expect(page).toHaveURL(/ro-schluessel=1/);
  await ro.locator('[data-ro-schluessel]').click();
  await expect(ro.locator('article:visible')).toHaveCount(isMobile ? 6 : 12);
  // Klick auf ein Schlüsselprojekt öffnet die Details
  await ro.locator('[data-ro-schluessel-link="chur-sued"]').click();
  await expect(page.locator('[data-ro-dialog]')).toBeVisible();
  await expect(page.locator('[data-ro-dialog] h3')).toContainText('N13 Anschluss Chur Süd');
});

test('Kompetenznetz ohne JavaScript: alle Fachgebiete als Karten, kein totes Netz', async ({ browser }) => {
  const kontext = await browser.newContext({ javaScriptEnabled: false });
  const page = await kontext.newPage();
  await page.goto('/');
  const netz = page.locator('[data-kompetenznetz]');
  await expect(netz.locator('.net')).toBeHidden();
  await expect(netz.locator('.panel:visible')).toHaveCount(8);
  await expect(netz.locator('.bezug').first()).toBeHidden();
  await kontext.close();
});

test('Hinweis «seitlich wischen» steht nicht im HTML und erscheint nur beim Öffnen auf schmalen Bildschirmen', async ({ page, isMobile }) => {
  await page.goto('/profil/');
  expect(await page.content()).not.toContain('seitlich wischen');
  await page.locator('#werdegang-grafik picture').click();
  const tipp = page.locator('[data-bildzoom] .bildzoom-tipp');
  if (isMobile) {
    await expect(tipp).toBeVisible();
    // Bei Fotos (ganz sichtbar, kein seitliches Wischen) bleibt der Hinweis verborgen
    await page.locator('[data-bildzoom]').evaluate((d) => d.classList.add('bildzoom-foto'));
    await expect(tipp).toBeHidden();
  } else await expect(tipp).toHaveCount(0);
});

test('Referenzseite: Sprungleiste, gekürzte Referenzliste und Fallstudien mit «Alle anzeigen»', async ({ page, isMobile }) => {
  await page.goto('/projekte/');
  const sprung = page.getByRole('navigation', { name: 'Auf dieser Seite' });
  await expect(sprung.getByRole('link')).toHaveCount(4);
  for (const ziel of ['#referenzobjekte', '#referenzliste', '#fallstudien', '#werkzeugkasten']) {
    await expect(sprung.locator(`a[href="${ziel}"]`)).toHaveCount(1);
    await expect(page.locator(ziel)).toHaveCount(1);
  }
  // Referenzliste: zuerst gekürzt, ein Fachgebiet zeigt alle Treffer, «Alle» kürzt wieder
  const liste = page.locator('#referenzliste');
  await expect(liste.locator('.ref-liste li:visible')).toHaveCount(isMobile ? 8 : 15);
  await liste.locator('[data-referenzen]').getByRole('button', { name: /^Kunstbauten/ }).click();
  const n = Number((await liste.locator('[data-zaehler]').textContent())?.match(/^\d+/)?.[0]);
  await expect(liste.locator('.ref-liste li:visible')).toHaveCount(n);
  await liste.locator('[data-referenzen]').getByRole('button', { name: /^Alle/ }).click();
  await liste.getByRole('button', { name: 'Alle 88 Referenzprojekte anzeigen' }).click();
  await expect(liste.locator('.ref-liste li:visible')).toHaveCount(88);
  // Fallstudien
  const fs = page.locator('#fallstudien');
  const alle = await fs.locator('.projekt-karte').count();
  await expect(fs.locator('.projekt-karte:visible')).toHaveCount(isMobile ? 3 : 6);
  await fs.getByRole('button', { name: `Alle ${alle} Fallstudien anzeigen` }).click();
  await expect(fs.locator('.projekt-karte:visible')).toHaveCount(alle);
});

test('Ohne JavaScript sind alle Referenzen und Fallstudien sichtbar', async ({ browser }) => {
  const kontext = await browser.newContext({ javaScriptEnabled: false });
  const page = await kontext.newPage();
  await page.goto('/projekte/');
  await expect(page.locator('#referenzliste .ref-liste li:visible')).toHaveCount(88);
  await expect(page.locator('#fallstudien .projekt-karte:visible')).toHaveCount(await page.locator('#fallstudien .projekt-karte').count());
  await expect(page.locator('#referenzobjekte article:visible')).toHaveCount(56);
  // Keine Knöpfe, die nichts tun
  await expect(page.locator('main button:visible')).toHaveCount(0);
  await kontext.close();
});

test('Ohne JavaScript: Startseite, Menü und Kontakt vollständig und ohne tote Knöpfe', async ({ browser }) => {
  const kontext = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await kontext.newPage();
  await page.goto('/');
  await expect(page.locator('.nav-liste a:visible')).toHaveCount(await page.locator('.nav-liste a').count());
  await expect(page.locator('button:visible')).toHaveCount(0);
  await expect(page.locator('#leistungen .leistung-ergebnis:visible')).toHaveCount(await page.locator('#leistungen .leistung').count());
  await expect(page.locator('.perspektive ul:visible')).toHaveCount(await page.locator('.perspektive').count());
  await page.goto('/kontakt/');
  await expect(page.locator('.anfrage-liste')).toBeVisible();
  await expect(page.getByRole('group', { name: 'Nachricht vorbereiten' })).toBeHidden();
  await kontext.close();
});

test('Weitere Fallstudien bleiben im Kapitel: Bauprojekte bei den Referenzen, Demonstratoren im KI-Labor', async ({ page }) => {
  const demos = ['/projekte/trennungskompass/', '/projekte/bm-trainer/', '/projekte/rechnen-mit-pokemon/'];
  const links = () => page.locator('section[aria-labelledby="weitere-titel"] a[href^="/projekte/"]').evaluateAll((a) => [...new Set(a.map((x) => x.getAttribute('href')!))]);
  await page.goto('/projekte/jenins-ortsdurchfahrt/');
  await expect(page.getByRole('heading', { name: 'Weitere Fallstudien' })).toBeVisible();
  const zuJenins = await links();
  expect(zuJenins).toHaveLength(3);
  for (const l of zuJenins) expect(demos).not.toContain(l);
  await page.goto(demos[0]);
  await expect(page.getByRole('heading', { name: 'Weitere KI-Demonstratoren' })).toBeVisible();
  expect((await links()).sort()).toEqual(demos.slice(1).sort());
  await expect(page.getByRole('navigation', { name: 'Brotkrumen' }).getByRole('link', { name: 'KI-Labor' })).toHaveAttribute('href', '/ki-labor/');
});

test('Kontakt: Anfrage-Assistent setzt die Nachricht zusammen und kopiert sie, ohne etwas zu senden', async ({ page, context, browserName }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const anfragen: string[] = [];
  page.on('request', (r) => { if (r.method() !== 'GET') anfragen.push(`${r.method()} ${r.url()}`); });
  await page.goto('/kontakt/');
  await expect(page.locator('form')).toHaveCount(0);
  const a = page.getByRole('group', { name: 'Nachricht vorbereiten' });
  await a.getByLabel('Gewünschte Leistung').selectOption('Fachliche Zweitmeinung');
  await a.getByLabel('Projekt oder Bauwerk, Ort').fill('Stützmauer, Musterdorf');
  await a.getByLabel('Ihre Frage').fill('Ist die Variante im Rutschhang plausibel?');
  await a.getByLabel('Pläne').check();
  const text = a.getByLabel('Ihr Nachrichtentext');
  await expect(text).toHaveValue(/Anliegen: Fachliche Zweitmeinung\nProjekt\/Bauwerk: Stützmauer, Musterdorf\nFrage: Ist die Variante im Rutschhang plausibel\?\nVorhandene Unterlagen: Pläne/);
  await expect(text).not.toHaveValue(/Gewünschter Termin/);
  await a.getByRole('button', { name: 'Text kopieren' }).click();
  await expect(a.locator('[data-a-status]')).toContainText(/kopiert|markiert/);
  if (browserName === 'chromium') expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Stützmauer, Musterdorf');
  await expect(a.getByRole('link', { name: /LinkedIn öffnen/ })).toHaveAttribute('href', /linkedin\.com\/in\//);
  expect(anfragen).toEqual([]);
});

test('«Nach oben» erscheint auf langen Seiten nach dem Scrollen und führt an den Anfang', async ({ page }) => {
  await page.goto('/');
  const knopf = page.getByRole('link', { name: 'Nach oben' });
  await expect(knopf).toBeHidden();
  await page.evaluate(() => scrollTo(0, innerHeight * 3));
  await expect(knopf).toBeVisible();
  await knopf.click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(5);
  // Kurze Seite (höchstens drei Bildschirmhöhen): kein Knopf
  await page.goto('/suche/');
  expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight * 3)).toBe(true);
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await expect(page.getByRole('link', { name: 'Nach oben' })).toBeHidden();
});

test('Handy: Leistungen, Kompetenznetz-Details und Schlüsselprojekte sind kompakt bedienbar', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Nur auf dem Handy eingeklappt');
  await page.goto('/');
  // Leistungen: erste offen, übrige eingeklappt
  const karten = page.locator('#leistungen .leistung');
  await expect(karten.nth(0).locator('.leistung-ergebnis')).toBeVisible();
  await expect(karten.nth(1).locator('.leistung-ergebnis')).toBeHidden();
  await karten.nth(1).getByRole('button', { name: /Beschreibung anzeigen/ }).click();
  await expect(karten.nth(1).locator('.leistung-ergebnis')).toBeVisible();
  // Kompetenznetz: Details eingeklappt
  const panel = page.locator('[data-kompetenznetz] .panel:visible');
  await expect(panel.getByRole('heading', { name: 'Kernleistungen' })).toBeHidden();
  await panel.getByRole('button', { name: /Normen, Leistungen und Belege anzeigen/ }).click();
  await expect(panel.getByRole('heading', { name: 'Kernleistungen' })).toBeVisible();
  // Schlüsselprojekte: Zähler und Pfeile
  const sk = page.locator('#referenzen');
  await expect(sk.locator('[data-sk-pos]')).toHaveText('1 / 8');
  await sk.getByRole('button', { name: 'Nächstes Schlüsselprojekt' }).click();
  await expect(sk.locator('[data-sk-pos]')).toHaveText('2 / 8');
});

test('Sichtbarer Text im Inhalt ist mindestens 12 px gross', async ({ page }) => {
  for (const pfad of ['/', '/projekte/', '/leistungen/', '/kontakt/', '/ki-labor/']) {
    await page.goto(pfad);
    const klein = await page.evaluate(() => [...document.querySelectorAll('main *')].filter((e) => {
      if (e.closest('svg')) return false;
      const r = e.getBoundingClientRect();
      if (!r.width || !r.height || getComputedStyle(e).visibility === 'hidden') return false;
      if (e.closest('.visually-hidden')) return false;
      const eigenerText = [...e.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? '').trim().length > 1);
      return eigenerText && parseFloat(getComputedStyle(e).fontSize) < 11.95;
    }).map((e) => `${e.tagName}.${e.className} ${getComputedStyle(e).fontSize}`));
    expect(klein, pfad).toEqual([]);
  }
});

test('Seitensymbol /favicon.ico ist vorhanden (Browser und Suchdienste fragen es direkt an)', async ({ request }) => {
  const r = await request.get('/favicon.ico');
  expect(r.status()).toBe(200);
  expect(r.headers()['content-type'] ?? '').toMatch(/image\//);
});

test('Zahlongus und Infoseite: ohne Konsolenfehler, Zoomen erlaubt, WCAG-2.2-AA', async ({ page }) => {
  for (const pfad of ['/app/zahlongus/info.html', '/app/zahlongus/']) {
    const fehler: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') fehler.push(`${pfad}: ${m.text()}`); });
    page.on('pageerror', (e) => fehler.push(`${pfad}: ${e.message}`));
    await page.goto(pfad, { waitUntil: 'networkidle' });
    await expect(page.locator('meta[name="viewport"]')).not.toHaveAttribute('content', /user-scalable=no|maximum-scale=1\b/);
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(axe.violations.map((v) => `${pfad} ${v.id}`)).toEqual([]);
    expect(fehler).toEqual([]);
    page.removeAllListeners('console');
    page.removeAllListeners('pageerror');
  }
});
