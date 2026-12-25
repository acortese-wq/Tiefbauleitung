# Optimierung Dezember 2026

Ausgangsstand: Commit `93ef2e5`. Gemessen mit Lighthouse 13.9.1 (Profil «Handy») am lokalen Produktions-Build
mit gzip-Auslieferung. Barrierefreiheit, Best Practices und SEO stehen vorher und nachher auf 100.

## Messwerte

| Seite | Leistung | Layoutsprung (CLS) | Datenmenge |
|---|---|---|---|
| Start | 89 → 99 (Median aus 4 Läufen) | 0.228 → 0.006 | 162 → 163 KB |
| Referenzen | 83 → 100 | 0.229 → 0 | 1806 → 764 KB |
| Kontakt | 89 → 100 | 0.228 → 0 | 99 → 100 KB |
| Profil | 87 → 100 | 0.228 → 0 | 141 → 143 KB |
| KI-Labor, Netzbau, Quiz | 100 → 99 bis 100 | 0 → 0 | unverändert |

Zehn weitere Seiten (Kompetenzen, Werkbank, Gesetzesprüfung, Nutzenrechner, Radar, zwei Fallstudien, Impressum,
Seitenübersicht, Quiz) nur nachher gemessen: 99 bis 100.

## Behobene Fehler

| Fehler | Ursache | Lösung | Test |
|---|---|---|---|
| Seite springt beim Laden auf dem Handy | Menü, Filter und Kürzungen wurden erst vom Skript eingeklappt | Das HTML steht im fertigen Zustand | `tests/e2e/tempo.spec.ts` |
| Karte stand am Desktop unter statt neben den Kacheln | Knopf «Alle anzeigen» belegte die Spalte der Karte | Rasterplätze fest vergeben | `ablaeufe.spec.ts` |
| Listenansicht: Kennzeichen überdeckte den Titel | zu schmale Spalte | Spaltenbreiten, Umbruch | `ablaeufe.spec.ts` |
| Suche fand Referenzobjekte, Werkzeuge, Profil, KI-Labor und Quiz nicht | nur Artikel, Fallstudien und Kompetenzen waren im Suchindex | eigener Indexbau mit Direktlinks | `ablaeufe.spec.ts` |
| GitHub-Kopie: Werkzeug-Link im Quiz führte ins Leere | im Skript gesetzte Adresse ohne Unterordner | `BASE_URL` davor | `tests/e2e-pages` |
| Formular-Variante wies Absendungen ohne `Sec-Fetch-Site` ab | seit dem Astro-Update im Dezember; ohne Wirkung, weil kein Formular online ist | `security.allowedDomains` | `test:varianten` |
| tiefbauleitung.com übertrug unveränderte Seiten bei jedem Aufruf ganz neu (Referenzen 71 KB) statt nur zu bestätigen | Apache hängt beim Komprimieren «-gzip» an die Kennung und erkennt sie danach selbst nicht mehr | Regel in `deploy/swizzonic/.htaccess`, vorher mit Apache 2.4.58 getestet | `live-pruefen.mjs` |
| Schriften wurden 30 Tage statt ein Jahr gespeichert | allgemeine Regel gewann gegen die Regel für `_astro/` | `FilesMatch` in `_astro/.htaccess` | `tests/e2e-swizzonic` |
| «Weitere Fallstudien» zeigte bei Bauprojekten fachfremde KI-Demonstratoren | Auswahl ohne Rücksicht auf das Kapitel | gleiches Kapitel, fachlich nächste zuerst | `ablaeufe.spec.ts` |

## Neu

- Sprungleisten auf Kompetenzen, Referenzen, Profil und KI-Labor (`Sprungleiste.astro`).
- Zielseiten laden schon, wenn jemand mit Maus oder Tastatur auf einen Link geht (`prefetch` in `astro.config.mjs`).
- Bildgrösse 640 px für das erste Bild jedes Referenzobjekts; verborgene Bilder werden nicht geladen.
- Kontrolle nach dem Hochladen: `scripts/live-pruefen.mjs` vergleicht jede Seite auf tiefbauleitung.com mit dem Build.
- Strukturierte Daten «ProfilePage»; Suche und leerer Wissensbereich stehen nicht mehr in der Sitemap.

## Startseite als persönliches Profil (25. Dezember)

- Einstieg: Name, Funktion und Ort, darunter «Was ich kann» mit vier Punkten. Der Name füllt die Spalte und steht auf jeder
  Bildschirmbreite in einer Zeile (`cqi`, bezogen auf die Spaltenbreite).
- Die vier Punkte stehen in `src/data/koennen.ts`; Startseite, `/kompetenzen/` und das Vorschaubild lesen sie dort.
- `/kompetenzen/` zeigt je Punkt typische Fragen, Vorgehen und belegte Erfahrung, dann Kompetenznetz und Kompetenzfelder.
- Frühere Adresse `/leistungen/`: Auf tiefbauleitung.com leitet der Server dauerhaft um (`.htaccess`), auf GitHub Pages
  eine kleine Weiterleitungsseite. `live-pruefen.mjs` kontrolliert die Umleitung nach jedem Hochladen.
- Kontakt: kurze Seite für den fachlichen Austausch über LinkedIn.

## Regeln für spätere Änderungen

1. **Fertiger Zustand im HTML.** Was das Skript beim Start ein- oder ausblenden würde, gehört schon ins HTML. Die
   Fassung ohne JavaScript steht im CSS unter `@media (scripting: none)`. Sonst springt die Seite wieder.
2. **Suche.** Seiten kommen über `suchart` in `Basis.astro` in den Index, Einträge ohne eigene Seite über
   `src/pages/suchdaten.json.ts`. `scripts/suchindex.mjs` bricht den Build ab, wenn eine Adresse doppelt vorkommt oder
   eine Sprungmarke fehlt.
3. **Links aus Skripten** brauchen `import.meta.env.BASE_URL` davor. Links im HTML ergänzt der Build selbst.
4. **Neue Referenzbilder:** danach `npm run referenzbilder` (erzeugt die Grösse 640 px).
5. **Serverregeln** (`deploy/swizzonic/.htaccess`): Ein Tippfehler legt die ganze Webseite lahm (Fehler 500). Änderungen
   zuerst mit einem lokalen Apache testen.
6. **Vor dem Veröffentlichen** auch `npm run test:e2e` und `npm run test:varianten` lokal laufen lassen. Die Workflows
   prüfen nur die beiden statischen Builds.
