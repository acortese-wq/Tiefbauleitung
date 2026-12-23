import { person } from '../data/person';

// Hauptadresse der Seite. Auch die Kopie auf GitHub Pages verweist mit canonical, og:url und strukturierten
// Daten hierher, damit Google nur tiefbauleitung.com führt und die Kopie nicht als Duplikat konkurriert.
export const hauptdomain = new URL('https://tiefbauleitung.com');

// Google Search Console: Die Bestätigung läuft über die Datei public/google8bfb70b04c2b7a55.html (nicht löschen).
// Hier nur etwas eintragen, wenn stattdessen das Meta-Tag «google-site-verification» verwendet wird.
export const googleVerifizierung = '';

/** Pfad ohne Unterordner der Kopie (GitHub Pages: /Tiefbauleitung) */
export function pfadOhneBasis(pfad: string): string {
  const basis = (import.meta.env.BASE_URL ?? '/').replace(/\/$/, '');
  return basis && pfad.startsWith(`${basis}/`) ? pfad.slice(basis.length) : pfad;
}

/** Absolute Adresse auf der Hauptdomain, z. B. hauptUrl('/profil/') → https://tiefbauleitung.com/profil/ */
export function hauptUrl(pfad: string): string {
  const p = pfadOhneBasis(pfad.startsWith('/') ? pfad : `/${pfad}`);
  return new URL(p, hauptdomain).href;
}

/** Strukturierte Daten «WebSite»: Name der Seite in den Suchergebnissen */
export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: person.name,
    alternateName: 'tiefbauleitung.com',
    url: hauptdomain.href,
    inLanguage: 'de-CH',
  };
}

// Strukturierte Daten nur mit belegten Angaben.
export function personJsonLd(site: URL) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: person.name,
    jobTitle: person.rolle,
    worksFor: { '@type': 'Organization', name: person.arbeitgeber },
    address: { '@type': 'PostalAddress', addressLocality: person.ort, addressRegion: 'GR', addressCountry: 'CH' },
    knowsLanguage: ['de', 'it', 'en'],
    knowsAbout: [
      'Tiefbau', 'Netzbau', 'Glasfaserausbau (FTTH)', 'Werkleitungen', 'Bauherrenvertretung', 'Bauleitung',
      'Vergabewesen (IVöB/BöB)', 'SIA 118', 'NPK', 'Abrechnungsprüfung', 'KI-Agenten',
    ],
    hasCredential: {
      '@type': 'EducationalOccupationalCredential',
      name: 'KI-Professional (KI-Agent)',
      credentialCategory: 'Zertifikat',
      recognizedBy: { '@type': 'EducationalOrganization', name: 'HSO Wirtschafts- und Informatikschule' },
    },
    sameAs: [person.linkedin],
    url: site.href,
    image: new URL(`${person.portrait}`, site).href,
  };
}

/** Strukturierte Daten «ProfilePage»: ordnet die Profilseite bei Google der Person zu */
export function profilseiteJsonLd(site: URL) {
  const { '@context': kontext, ...mainEntity } = personJsonLd(site);
  return { '@context': kontext, '@type': 'ProfilePage', url: hauptUrl('/profil/'), inLanguage: 'de-CH', mainEntity };
}

export function artikelJsonLd(opts: { title: string; description: string; datum: Date; aktualisiert?: Date; url: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: opts.title,
    description: opts.description,
    datePublished: opts.datum.toISOString(),
    dateModified: (opts.aktualisiert ?? opts.datum).toISOString(),
    author: { '@type': 'Person', name: person.name },
    inLanguage: 'de-CH',
    mainEntityOfPage: opts.url,
  };
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.url })),
  };
}

/** Absolute Adresse einer Seite, mit Unterordner (GitHub Pages: /Tiefbauleitung). */
export function seitenUrl(pfad: string, site: URL): string {
  const basis = (import.meta.env.BASE_URL ?? '/').replace(/\/$/, '');
  return new URL(`${basis}${pfad.startsWith('/') ? pfad : `/${pfad}`}`, site).href;
}

/**
 * Meta-Beschreibung für Suchmaschinen: höchstens 160 Zeichen, sonst kürzt Google mitten im Wort.
 * Gekürzt wird am letzten Satzende ab 60 % der Länge, sonst an einer Wortgrenze mit «…».
 */
export function metaBeschreibung(text: string, max = 160): string {
  const t = text.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const kopf = t.slice(0, max);
  const satz = Math.max(kopf.lastIndexOf('. '), kopf.lastIndexOf('! '), kopf.lastIndexOf('? '), kopf.endsWith('.') ? max - 1 : -1);
  if (satz >= max * 0.6) return t.slice(0, satz + 1);
  const wort = t.slice(0, max - 1).lastIndexOf(' ');
  return `${t.slice(0, wort > 0 ? wort : max - 2).replace(/[\s,;:–-]+$/, '')} …`;
}

/** JSON sicher in ein <script>-Element einbetten. */
export function jsonFuerScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
