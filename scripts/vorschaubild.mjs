// Erzeugt public/vorschaubild.png (1200 × 630): das Bild, das LinkedIn, WhatsApp oder Teams beim Teilen der Seite zeigen.
// Aufruf: npm run vorschaubild      (nach jeder Änderung an Funktion, Ort oder Kernaussage)
// Name, Funktion und Ort kommen aus src/data/person.ts, die vier Punkte aus src/data/koennen.ts. Der Text steht zusätzlich als Beschreibung in der PNG-Datei;
// tests/unit/vorschaubild.test.ts vergleicht ihn mit den aktuellen Angaben, damit das Bild nicht unbemerkt veraltet.
import { readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const ziel = 'public/vorschaubild.png';
const personTs = await readFile('src/data/person.ts', 'utf8');
/** @param {string} feld */
const angabe = (feld) => {
  const wert = personTs.match(new RegExp(`^\\s+(?:.*\\s)?${feld}: '([^']+)'`, 'm'))?.[1];
  if (!wert) throw new Error(`«${feld}» in src/data/person.ts nicht gefunden`);
  return wert;
};
const name = angabe('name');
const rolle = angabe('rolle');
const ort = angabe('ort');
const punkte = [...(await readFile('src/data/koennen.ts', 'utf8')).matchAll(/^    titel: '([^']+)'/gm)].map((m) => m[1]);
if (punkte.length !== 4) throw new Error(`4 Punkte in src/data/koennen.ts erwartet, ${punkte.length} gefunden`);

/** @param {string} paket @param {string} datei */
const schrift = async (paket, datei) => `data:font/woff2;base64,${(await readFile(`node_modules/@fontsource/${paket}/files/${datei}.woff2`)).toString('base64')}`;
const logo = (await readFile('public/logo.svg', 'utf8')).replace(/<rect[^>]*\/>/, '');

const html = `<!doctype html><html lang="de-CH"><head><meta charset="utf-8"><style>
@font-face { font-family: D; font-weight: 600; src: url(${await schrift('barlow-condensed', 'barlow-condensed-latin-600-normal')}); }
@font-face { font-family: D; font-weight: 700; src: url(${await schrift('barlow-condensed', 'barlow-condensed-latin-700-normal')}); }
@font-face { font-family: T; src: url(${await schrift('source-sans-3', 'source-sans-3-latin-400-normal')}); }
@font-face { font-family: M; src: url(${await schrift('ibm-plex-mono', 'ibm-plex-mono-latin-400-normal')}); }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; padding: 62px 80px; background: #0a0f14; color: #e8eef3; display: flex; flex-direction: column;
  background-image: linear-gradient(#16202a 1px, transparent 1px), linear-gradient(90deg, #16202a 1px, transparent 1px); background-size: 40px 40px; }
.kopf { display: flex; align-items: center; justify-content: space-between; }
h1 { font: 700 112px/1 D; text-transform: uppercase; }
.kopf svg { width: 104px; height: 104px; }
.rolle { margin-top: 10px; font: 600 48px/1.1 D; text-transform: uppercase; color: #8fd3ff; }
ul { margin-top: 42px; padding: 0; list-style: none; display: grid; gap: 16px; }
li { display: flex; align-items: center; gap: 22px; font: 38px/1.15 T; }
li::before { content: ''; width: 14px; height: 14px; background: #f2a65a; }
.fuss { margin-top: auto; font: 24px/1 M; color: #a3b3c0; }
</style></head><body>
<div class="kopf"><h1>${name}</h1>${logo}</div>
<p class="rolle">${rolle} · ${ort}</p>
<ul>${punkte.map((p) => `<li>${p}</li>`).join('')}</ul>
<p class="fuss">tiefbauleitung.com</p>
</body></html>`;

const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined });
const seite = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await seite.setContent(html);
await seite.evaluate(() => document.fonts.ready);
const ueberlauf = await seite.evaluate(() => document.documentElement.scrollHeight > 630 || document.documentElement.scrollWidth > 1200);
if (ueberlauf) throw new Error('Text passt nicht ins Bild: Schriftgrösse oder Text anpassen');
const roh = await seite.screenshot({ type: 'png' });
await browser.close();

// Das Beschreibungsfeld kennt keine Umlaute: ü wird u, ö wird o
const beschreibung = [name, rolle, ort, ...punkte].join(' | ').normalize('NFD').replace(/\p{M}/gu, '');
await sharp(roh)
  .withExif({ IFD0: { ImageDescription: beschreibung } })
  .png({ palette: true, colours: 64, compressionLevel: 9, effort: 10 })
  .toFile(ziel);
console.log(`✓ ${ziel}`);
