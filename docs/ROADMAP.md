# Einschränkungen und nächste Schritte

## Bekannte Einschränkungen

1. **Kontakt nur über LinkedIn** (bewusst). Das Kontaktformular ist gebaut und getestet, aber ausgeschaltet.
2. **Rechtstexte:** Postanschrift, Log-Aufbewahrung und Stand fehlen. Juristische Prüfung ausstehend.
3. **Fachbeiträge sind Entwürfe.** Sie müssen inhaltlich geprüft und freigegeben werden; danach erscheint «Wissen» im Menü.
4. **Ratenbegrenzung nur im Arbeitsspeicher** (eine Instanz, nur mit Kontaktformular).
5. **Nur Deutsch.**
6. **Admin nur lokal.** Inhalte pflegen braucht Node.js auf dem eigenen Rechner. Alternative siehe unten.
7. **GitHub Pages:** Die Kopie wird nicht mehr aktualisiert. Solange Pages eingeschaltet ist, bleibt der letzte Stand online,
   und bei jedem Push scheitert der zusätzliche Jekyll-Lauf, ohne Folgen für tiefbauleitung.com. Beides endet mit dem
   Umstellen des Repositorys auf privat oder mit Settings → Pages → «Unpublish site».

## Offene Fragen

- Postanschrift für Impressum und Datenschutz?
- Stimmen die ergänzten Normenbezüge (SIA 205, 262, 269, 405, VSS)?
- App-Name «Rechnen mit Pokémon» beibehalten oder für die Webseite umbenennen?

Frühere Runden: [Oktober 2026](OPTIMIERUNG-2026-10.md), [November 2026](REDESIGN-2026-11.md),
[Dezember 2026](OPTIMIERUNG-2026-12.md).

## Nächste Schritte

| Prio | Schritt | Aufwand |
|---|---|---|
| 1 | Offene Rechtsangaben ergänzen, Datenschutzerklärung prüfen lassen | extern |
| 1 | Drei Fachbeiträge prüfen und freigeben | 1–2 h |
| 3 | Keystatic im GitHub-Modus mit Login, damit Inhalte im Browser gepflegt werden können | 2 h |
| 3 | Englisch und Italienisch (Astro i18n), zuerst Startseite und Profil | 1–2 Tage |
| 4 | Interaktiver Demonstrator «Prüf-Agent» mit fiktiven Beispieldaten | 2–3 Tage |
| 4 | KI-Wissensassistent auf Basis ausschliesslich freigegebener Seiteninhalte, mit Quellenangaben und klaren Grenzen | Konzept nötig |

Für einen KI-Assistenten gelten: keine vertraulichen Daten, Antworten nur aus freigegebenen Inhalten mit Quellenangabe,
klarer Hinweis auf Grenzen, Datenschutzprüfung des KI-Anbieters (Datenstandort, Auftragsbearbeitung).
