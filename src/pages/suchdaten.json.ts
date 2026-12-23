// Einträge für die Suche, die keine eigene Seite haben: Referenzobjekte, übrige Referenzprojekte und Werkzeuge.
// Zwischendatei des Builds: scripts/suchindex.mjs nimmt sie in den Suchindex auf und löscht sie danach.
import { getCollection } from 'astro:content';
import { fachgebietLabels } from '../data/person';
import { referenzobjekte } from '../data/referenzobjekte';
import { werkzeugAnker, werkzeuge } from '../data/werkzeuge';
import { demonstratorProjekte } from '../lib/content';

export const prerender = true;

/** Der Titel wird mitdurchsucht und steht beim Treffer als Link; im Text muss er nicht noch einmal vorkommen */
export interface Sucheintrag { url: string; titel: string; art: string; text: string }

/** Teile zu Sätzen verbinden, ohne doppelte Schlusszeichen («CHF 5.4 Mio.») */
const saetze = (...teile: (string | undefined)[]) =>
  teile.map((t) => t?.trim()).filter((t): t is string => Boolean(t)).map((t) => (/[.!?…]$/.test(t) ? t : `${t}.`)).join(' ');

export async function GET() {
  const referenzen = (await getCollection('referenzen')).map((r) => r.data);
  const mitObjekt = new Set(referenzobjekte.map((o) => o.referenz));
  const labels = fachgebietLabels as Record<string, string>;
  const fachgebiete = (id: string) => (referenzen.find((r) => r.id === id)?.fachgebiete ?? []).map((g) => labels[g]).join(', ');
  // Demonstratoren mit eigener Projektseite sind über diese auffindbar
  const mitSeite = new Set((await demonstratorProjekte()).map((p) => p.data.title));

  const eintraege: Sucheintrag[] = [
    ...referenzobjekte.map((o) => ({
      url: `/projekte/#ref-${o.id}`,
      titel: o.titel,
      art: 'Referenzobjekt',
      text: saetze(o.kopf, o.fakten.map((f) => `${f.wert} ${f.label}`).join(' · '), o.ausgangslage, o.loesung, o.rolleTitel, o.rolle, o.beteiligte, fachgebiete(o.referenz)),
    })),
    ...referenzen.filter((r) => !mitObjekt.has(r.id)).map((r) => ({
      url: `/projekte/#rp-${r.id}`,
      titel: r.ort && !r.name.includes(r.ort) ? `${r.name}, ${r.ort}` : r.name,
      art: 'Referenzprojekt',
      text: saetze(r.ort, r.zeitraum, r.arbeitgeber, r.bauherr && `Bauherr: ${r.bauherr}`, r.kurz, r.rolle, fachgebiete(r.id)),
    })),
    ...werkzeuge.filter((w) => !mitSeite.has(w.name)).map((w) => ({
      url: `${w.demonstrator ? '/ki-labor/' : '/projekte/'}#${werkzeugAnker(w)}`,
      titel: w.name,
      art: w.demonstrator ? 'KI-Demonstrator' : 'Werkzeug',
      text: saetze(w.zweck, w.zusatz),
    })),
  ];
  return new Response(JSON.stringify(eintraege), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
