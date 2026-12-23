// Erzeugt public/vorschaubild.png (1200 × 630): das Bild, das LinkedIn, WhatsApp oder Teams beim Teilen der Seite zeigen.
// Aufruf: npm run vorschaubild      (nach jeder Änderung an Funktion, Ort oder Kernaussage)
// Name, Funktion und Ort kommen aus src/data/person.ts. Der Text steht zusätzlich als Beschreibung in der PNG-Datei;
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

/** @param {string} paket @param {string} datei */
const schrift = async (paket, datei) => `data:font/woff2;base64,${(await readFile(`node_modules/@fontsource/${paket}/files/${datei}.woff2`)).toString('base64')}`;
const logo = (await readFile('public/logo.svg', 'utf8')).replace(/<rect[^>]*\/>/, '');

const html = `<!doctype html><html lang="de-CH"><head><meta charset="utf-8"><style>
@font-face { font-family: D; font-weight: 600; src: url(${await schrift('barlow-condensed', 'barlow-condensed-latin-600-normal')}); }
@font-face { font-family: D; font-weight: 700; src: url(${await schrift('barlow-condensed', 'barlow-condensed-latin-700-normal')}); }
@font-face { font-family: T; src: url(${await schrift('source-sans-3', 'source-sans-3-latin-400-normal')}); }
@font-face { font-family: M; src: url(${await schrift('ibm-plex-mono', 'ibm-plex-mono-latin-400-normal')}); }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; padding: 70px 80px; background: #0a0f14; color: #e8eef3; display: flex; flex-direction: column;
  background-image: linear-gradient(#16202a 1px, transparent 1px), linear-gradient(90deg, #16202a 1px, transparent 1px); background-size: 40px 40px; }
.kopf { display: flex; align-items: center; gap: 24px; }
.kopf svg { width: 96px; height: 96px; }
.name { font: 600 44px/1 D; letter-spacing: .05em; text-transform: uppercase; }
.felder { margin-top: 12px; font: 22px/1 M; letter-spacing: .1em; color: #8fd3ff; }
h1 { margin-top: 46px; font: 700 86px/1.04 D; text-transform: uppercase; }
h1 span { display: block; color: #8fd3ff; }
.fuss { margin-top: auto; font: 29px/1.3 T; color: #a3b3c0; }
.fuss b { font-weight: 400; color: #f2a65a; }
</style></head><body>
<div class="kopf">${logo}<div><p class="name">${name}</p><p class="felder">TIEFBAU · NETZBAU · KI</p></div></div>
<h1>Zweitmeinung und Prüfung<br>im Tiefbau und Netzbau <span>aus Sicht der Bauherrschaft</span></h1>
<p class="fuss">${rolle} · ${ort} · <b>tiefbauleitung.com</b></p>
</body></html>`;

const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined });
const seite = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await seite.setContent(html);
await seite.evaluate(() => document.fonts.ready);
const ueberlauf = await seite.evaluate(() => document.documentElement.scrollHeight > 630 || document.documentElement.scrollWidth > 1200);
if (ueberlauf) throw new Error('Text passt nicht ins Bild: Schriftgrösse oder Text anpassen');
const roh = await seite.screenshot({ type: 'png' });
await browser.close();

await sharp(roh)
  .withExif({ IFD0: { ImageDescription: `${name} | ${rolle} | ${ort}` } })
  .png({ palette: true, colours: 64, compressionLevel: 9, effort: 10 })
  .toFile(ziel);
console.log(`✓ ${ziel}`);
