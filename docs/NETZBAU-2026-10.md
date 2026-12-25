# Oktober 2026: Netzbau sichtbar machen

> Stand dieser Runde. Der heutige Aufbau der Startseite steht in [KONZEPT.md](KONZEPT.md).

Stand 17. Oktober 2026. Grundlage: bestehende Webseite (Commit vor dieser Runde), Lebenslauf, Arbeitszeugnisse,
Referenzliste, HSO-Zertifikat und -Beurteilung. Live-Seite aus der Arbeitsumgebung nicht erreichbar; geprüft wurde
der identische lokale Build.

## 1. Befund

**Belegt im Netzbau**

| Zeitraum | Rolle | Quelle |
|---|---|---|
| seit April 2025 | Bauherrenvertreter Tiefbau / Access Project Manager im Glasfaserausbau (FTTH), Ostschweiz: Projektsteuerung, Bauüberwachung mit GU, Vergabe-, Vertrags- und Nachtragsmanagement, Kostencontrolling, Abrechnungsprüfung, Kostenaufteilung mit Werkeigentümern | Lebenslauf, LinkedIn |
| 2021–2025 | Leitungsgesuche zusammen mit dem Bezirkschef bearbeitet und beurteilt (Strasseneigentümer) | Lebenslauf |
| 2006–2013 | Projekt- und Bauleitung Wasserversorgungen, Siedlungsentwässerungen, Quartiererschliessungen (8 Referenzen) | Lebenslauf, Zeugnisse |
| eigene Werkzeuge | Tiefbaukooperations-Agent, Offertkontrolle für Team und Partner, Schachtassistent 4.6, NPK_WISP_TB-KoPa | Angabe A. Cortese |

**Schwächen vorher**

- Titel und Kennzahlen der Startseite nannten nur Tiefbau. Netzbau stand nur in der Kleinzeile.
- Die Karte «Infrastruktur» mischte Strassen, Brücken, Werkleitungen und Glasfaser.
- Die seltene Kombination, beide Seiten des Grabens zu kennen (Strasseneigentümer und Netzbetreiber), kam nicht vor.
- Bei KI im Netzbau fehlte die Trennung zwischen Vorhandenem, Konzept und Idee.

## 2. Hauptüberschrift: Varianten

| Variante | Beurteilung |
|---|---|
| **«Tiefbau und Netzbau verstehen. KI richtig einsetzen.»** | **Gewählt.** Behält den bewährten Zweiklang, nennt Netzbau an erster Stelle neben Tiefbau, KI bleibt Zusatzstärke. |
| «Infrastruktur bauen. Netze verstehen. KI gezielt einsetzen.» | Drei Takte, aber «Netze verstehen» bleibt vage. |
| «Vom Graben bis zum Glasfaseranschluss – mit KI als Werkzeug.» | Bildstark, aber Tiefbau ausserhalb des Netzbaus fehlt. |
| «Beide Seiten des Grabens kennen.» | Starkes Alleinstellungsmerkmal, ohne Kontext unverständlich; jetzt im Einleitungstext verwendet. |

## 3. Massnahmen

| Prio | Problem | Änderung | Nutzen | Aufwand | Status |
|---|---|---|---|---|---|
| 1 | Netzbau im Einstieg unsichtbar | Titel, Kleinzeile, Einleitung, Kennzahl «2 Seiten im Netzbau» | Profil in Sekunden erkennbar | klein | umgesetzt |
| 1 | Handlungsaufrufe rutschten unter den sichtbaren Bereich | Textspalte breiter, Titelgrösse angepasst, weniger Abstand auf niedrigen Bildschirmen | Kontakt ohne Scrollen erreichbar (1440 × 900, 1280 × 720, 390 × 844 geprüft) | klein | umgesetzt |
| 1 | Netzbau mit Strassenbau vermischt | Vier Karten: Tiefbau, Netzbau, Digitalisierung, KI | klare Felder | klein | umgesetzt |
| 1 | Beide Seiten des Netzbaus fehlen | Abschnitt «Netzbau aus beiden Perspektiven» mit belegten Aufgaben | Erfahrung auf einen Blick | mittel | umgesetzt |
| 1 | Kompetenzseite Netzbau knapp | Neu: zwei Perspektiven, «Was ich einbringe», «Netzbau und KI: Stand der Dinge» (vorhanden / Konzept / Ideen), Titel «Netzbau, Glasfaser und Leitungsbau», an erster Stelle | Tiefe für Fachleute | mittel | umgesetzt |
| 2 | Meta-Texte ohne Netzbau | Beschreibungen Startseite, Profil, Kompetenzen | Suchtreffer zu Glasfaser/Netzbau | klein | umgesetzt |
| 2 | Strukturierte Daten dünn | Person: knowsAbout, Zertifikat (hasCredential) | Suchmaschinen verstehen Profil | klein | umgesetzt |
| 2 | Kein anonymisiertes Netzbau-Beispiel | Fallstudie z. B. «Kostenteiler bei gemeinsamer Grabennutzung» ohne interne Daten | stärkster fehlender Beleg | mittel | offen, braucht Freigabe |

## 4. Technische Prüfung (lokal, Lighthouse 12.8.2, mobil simuliert)

| Seite | Leistung | Barrierefreiheit | Best Practices | SEO | LCP | CLS |
|---|---|---|---|---|---|---|
| Startseite (2 Läufe) | 99 / 99 | 100 | 100 | 100 | 2,0 / 1,6 s | ≤ 0,003 |
| Netzbau | 100 | 100 | 100 | 100 | 1,5 s | 0,033 |

Alle Tests grün: 28 Unit, 152 End-to-End (2 übersprungen, nur Desktop bzw. nur Mobil), 9 Varianten, 44 GitHub-Pages
inklusive axe WCAG 2.2 AA ohne Verstösse. Nicht überprüfbar: Live-Ladezeiten, Indexierung, Rankings.

## 5. Offene Punkte

- Anonymisiertes Netzbau-Beispiel und Kennzahlen aus dem Glasfaserausbau nur mit Freigabe des Arbeitgebers.
