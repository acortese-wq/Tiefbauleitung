// Ergänzt für das erste Bild jedes Referenzobjekts die Zwischengrösse <name>-640.webp (aus <name>-960.webp).
// Aufruf: npm run referenzbilder      (nach neuen Bildern in src/data/referenzobjekte.ts)
// Kacheln und Schlüsselprojekte nutzen sie; tests/unit/bilder.test.ts prüft, dass keine Datei fehlt.
import { access, readFile, stat } from 'node:fs/promises';
import sharp from 'sharp';

const ordner = 'public/bilder/referenzobjekte';
const daten = await readFile('src/data/referenzobjekte.ts', 'utf8');
const erste = [...daten.matchAll(/bilder: \[\s*\{ datei: "([^"]+)"/g)].map((m) => m[1]);
let neu = 0, vorher = 0, nachher = 0;
for (const name of erste) {
  const ziel = `${ordner}/${name}-640.webp`;
  if (await access(ziel).then(() => true, () => false)) continue;
  await sharp(`${ordner}/${name}-960.webp`).resize({ width: 640, withoutEnlargement: true }).webp({ quality: 72, effort: 6 }).toFile(ziel);
  vorher += (await stat(`${ordner}/${name}-960.webp`)).size;
  nachher += (await stat(ziel)).size;
  neu++;
}
console.log(`${erste.length} Objekte mit Bild, ${neu} Zwischengrössen erzeugt${neu ? ` (${Math.round(vorher / 1024)} → ${Math.round(nachher / 1024)} KiB)` : ''}`);
