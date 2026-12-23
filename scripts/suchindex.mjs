// Baut den Suchindex nach dem Astro-Build. Aufruf: node scripts/suchindex.mjs <ausgabeordner>
// Durchsucht werden alle Seiten mit data-pagefind-body und zusätzlich die Einträge aus suchdaten.json
// (Referenzobjekte, Referenzprojekte, Werkzeuge): jeder ein eigener Treffer mit Direktlink auf die Referenzseite.
import { readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import * as pagefind from 'pagefind';

const ordner = process.argv[2];
if (!ordner) throw new Error('Ausgabeordner fehlt, z. B. node scripts/suchindex.mjs dist');

/** @param {string[]} fehler */
const pruefe = (fehler) => { if (fehler.length) throw new Error(`Suchindex: ${fehler.join('; ')}`); };

const { index, errors } = await pagefind.createIndex();
pruefe(errors);
if (!index) throw new Error('Suchindex konnte nicht erstellt werden');

const seiten = await index.addDirectory({ path: ordner });
pruefe(seiten.errors);

// Gleiche Sprachangabe wie im HTML (lang="de-CH"), sonst entstünde ein zweiter, getrennter Index
const datei = join(ordner, 'suchdaten.json');
/** @type {{ url: string, titel: string, art: string, text: string }[]} */
const eintraege = JSON.parse(await readFile(datei, 'utf8'));
// Pagefind behält pro Adresse nur einen Eintrag: Jeder braucht seine eigene Sprungmarke
const doppelt = eintraege.map((e) => e.url).filter((u, i, alle) => alle.indexOf(u) !== i);
if (doppelt.length) throw new Error(`Suchindex: Adresse mehrfach vergeben: ${[...new Set(doppelt)].join(', ')}`);
// Jeder Treffer muss auf der Seite ankommen, auf die er zeigt
/** @type {Map<string, string>} */
const zielseiten = new Map();
for (const { url } of eintraege) {
  const [pfad, anker] = url.split('#');
  if (!zielseiten.has(pfad)) zielseiten.set(pfad, await readFile(join(ordner, pfad, 'index.html'), 'utf8'));
  if (!zielseiten.get(pfad)?.includes(` id="${anker}"`)) throw new Error(`Suchindex: Sprungmarke fehlt: ${url}`);
}
for (const e of eintraege) {
  const r = await index.addCustomRecord({ url: e.url, content: e.text, language: 'de-ch', meta: { title: e.titel, art: e.art } });
  pruefe(r.errors);
}
pruefe((await index.writeFiles({ outputPath: join(ordner, 'pagefind') })).errors);
await rm(datei);
await pagefind.close();
console.log(`✓ Suchindex: ${seiten.page_count} HTML-Dateien geprüft, ${eintraege.length} Einträge ergänzt`);
