// Kontrolle nach dem Hochladen: Läuft die Webseite, und steht dort genau der Stand aus dem Ausgabeordner?
// Aufruf: node scripts/live-pruefen.mjs [adresse] [ordner]
// Fehler brechen ab: Serverfehler (z. B. Tippfehler in .htaccess), fehlende Dateien, alter oder fremder Inhalt.
// Nur ein Hinweis, wenn der Server von hier aus nicht erreichbar ist oder den Prüfer abweist: Das sagt nichts über die Seite.
import { readdir, readFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';

const adresse = (process.argv[2] ?? 'https://tiefbauleitung.com').replace(/\/$/, '');
const ordner = process.argv[3] ?? 'dist';
const DURCHGAENGE = 3;
const PAUSE = 8000;

/** @typedef {{ pfad: string, optionen?: RequestInit, mangel: (r: Response, text: string) => string | undefined, status?: number, grund?: string }} Pruefung */
/** @type {string[]} */ const fehler = [];
/** @type {string[]} */ const hinweise = [];

/** Alle Prüfungen mit höchstens vier gleichzeitigen Anfragen; gibt zurück, was nicht bestanden hat
 * @param {Pruefung[]} liste */
async function durchgang(liste) {
  const offen = [...liste];
  /** @type {Pruefung[]} */ const mangelhaft = [];
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let p = offen.shift(); p; p = offen.shift()) {
      try {
        const r = await fetch(adresse + p.pfad, { redirect: 'manual', signal: AbortSignal.timeout(20_000), ...p.optionen });
        p.status = r.status;
        p.grund = p.mangel(r, await r.text());
      } catch (e) {
        p.status = 0;
        p.grund = `nicht erreichbar (${e instanceof Error ? e.message : e})`;
      }
      if (p.grund) mangelhaft.push(p);
    }
  }));
  return mangelhaft;
}

/** Wiederholt nach einer Pause nur, was nicht bestanden hat: Kurze Störungen sollen keinen Alarm auslösen
 * @param {Pruefung[]} liste */
async function pruefe(liste) {
  let offen = await durchgang(liste);
  for (let i = 2; offen.length && i <= DURCHGAENGE; i++) {
    await new Promise((weiter) => setTimeout(weiter, PAUSE));
    offen = await durchgang(offen);
  }
  for (const p of offen) ([0, 403, 429].includes(p.status ?? 0) ? hinweise : fehler).push(`${p.pfad}: ${p.grund}`);
  return offen.length === 0;
}

const dateien = (await readdir(ordner, { recursive: true, withFileTypes: true }))
  .filter((d) => d.isFile()).map((d) => relative(ordner, join(d.parentPath, d.name)).split(sep).join('/'));
const seiten = dateien.filter((d) => d.endsWith('.html'));
const bausteine = dateien.filter((d) => d.startsWith('_astro/') && !d.endsWith('.htaccess'));
if (!seiten.includes('index.html')) throw new Error(`Kein Build in «${ordner}»`);

/** @param {Response} r */
const erreichbar = (r) => (r.status === 200 ? undefined : `Status ${r.status}`);

// Zuerst die Startseite: Läuft sie nicht, lohnt sich der Rest nicht
let kopf = new Headers();
const laeuft = await pruefe([{ pfad: '/', mangel: (r) => { kopf = r.headers; return erreichbar(r); } }]);
if (laeuft) {
  await pruefe([
    ...await Promise.all(seiten.map(async (d) => {
      const soll = await readFile(join(ordner, d), 'utf8');
      const pfad = `/${d.replace(/(^|\/)index\.html$/, '$1')}`;
      // Frühere Adressen leitet der Server dauerhaft um (.htaccess), statt die Weiterleitungsseite zu senden
      const ziel = soll.match(/<meta http-equiv="refresh" content="0;url=([^"]+)"/)?.[1];
      if (ziel) {
        return {
          pfad,
          mangel: (/** @type {Response} */ r) => {
            const nach = r.headers.get('location');
            return r.status === 301 && nach && new URL(nach, adresse).pathname === ziel ? undefined : `leitet nicht dauerhaft auf ${ziel} um (Status ${r.status}, ${nach ?? 'ohne Ziel'})`;
          },
        };
      }
      return {
        pfad,
        mangel: (/** @type {Response} */ r, /** @type {string} */ text) => erreichbar(r) ?? (text === soll ? undefined : 'Inhalt stimmt nicht mit dem Build überein'),
      };
    })),
    ...bausteine.map((d) => ({ pfad: `/${d}`, optionen: { method: 'HEAD' }, mangel: erreichbar })),
    { pfad: '/gibt-es-nicht/', mangel: (r, text) => (r.status === 404 && text.includes('Seite nicht gefunden') ? undefined : `eigene 404-Seite fehlt (Status ${r.status})`) },
  ]);

  // Wirken die Serverregeln? Die Seite läuft auch ohne, deshalb nur Hinweise
  for (const k of ['strict-transport-security', 'x-frame-options']) if (!kopf.has(k)) hinweise.push(`Kopfzeile fehlt: ${k}`);
  const kennung = kopf.get('etag');
  if (kennung) {
    const [neu] = await durchgang([{ pfad: '/', optionen: { headers: { 'If-None-Match': kennung } }, mangel: (r) => (r.status === 304 ? undefined : `Status ${r.status} statt 304`) }]);
    if (neu) hinweise.push(`Unveränderte Seiten werden ganz neu übertragen (${neu.grund})`);
  }
}

const melden = (/** @type {string} */ art, /** @type {string} */ text) => console.log(process.env.GITHUB_ACTIONS ? `::${art}::${text}` : `${art === 'error' ? '✗' : '!'} ${text}`);
for (const h of hinweise) melden('warning', h);
for (const f of fehler) melden('error', f);
if (fehler.length) process.exit(1);
console.log(laeuft ? `✓ ${adresse}: ${seiten.length} Seiten und ${bausteine.length} Bausteine geprüft` : `${adresse} konnte nicht geprüft werden`);
