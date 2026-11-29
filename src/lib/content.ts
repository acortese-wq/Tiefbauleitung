import { getCollection, type CollectionEntry } from 'astro:content';

/** Entwürfe nur zeigen, wenn SHOW_DRAFTS=true (Vorschau) oder im Entwicklungsmodus. */
export function zeigeEntwuerfe(): boolean {
  return import.meta.env.DEV || process.env.SHOW_DRAFTS === 'true';
}

export function istSichtbar(status: 'entwurf' | 'veroeffentlicht'): boolean {
  return status === 'veroeffentlicht' || zeigeEntwuerfe();
}

export async function sichtbareArtikel(): Promise<CollectionEntry<'artikel'>[]> {
  const alle = await getCollection('artikel', ({ data }) => istSichtbar(data.status));
  return alle.sort((a, b) => b.data.datum.getTime() - a.data.datum.getTime());
}

/** Navigation und Startseite verlinken den Wissensbereich nur, wenn sichtbare Beiträge existieren. */
export async function hatSichtbareArtikel(): Promise<boolean> {
  return (await sichtbareArtikel()).length > 0;
}

export async function sichtbareProjekte(): Promise<CollectionEntry<'projekte'>[]> {
  const alle = await getCollection('projekte', ({ data }) => istSichtbar(data.status));
  return alle.sort((a, b) => a.data.reihenfolge - b.data.reihenfolge);
}

/** Fallstudien und Projekte zu Tief- und Netzbau (ohne fachfremde KI-Demonstratoren) */
export async function referenzProjekte(): Promise<CollectionEntry<'projekte'>[]> {
  return (await sichtbareProjekte()).filter((p) => p.data.kapitel !== 'ki-demonstratoren');
}

/** Fachfremde KI-Demonstratoren (KI-Labor) */
export async function demonstratorProjekte(): Promise<CollectionEntry<'projekte'>[]> {
  return (await sichtbareProjekte()).filter((p) => p.data.kapitel === 'ki-demonstratoren');
}

export async function alleKompetenzen(): Promise<CollectionEntry<'kompetenzen'>[]> {
  const alle = await getCollection('kompetenzen');
  return alle.sort((a, b) => a.data.reihenfolge - b.data.reihenfolge);
}

export { slugify, lesezeit, formatDatum, projektArtLabel } from './hilfen';
