# Zahlongus unter /app/zahlongus/

Mathe-Lernspiel (1. bis 6. Klasse, Lehrplan 21), öffentlich unter https://tiefbauleitung.com/app/zahlongus/.
Es liegt im Ordner `public/app/zahlongus/` und wird beim Build unverändert nach `dist/app/zahlongus/` kopiert
und mit dem Workflow `swizzonic.yml` per FTPS hochgeladen.

## Quelle und Aktualisierung

Das Spiel wird im Repository `acortese-wq/Pokemon_LP21` entwickelt (`zahlongus/index.html`). Neue Version übernehmen:

```bash
python3 ../Pokemon_LP21/tools/homepage_app.py public/app/zahlongus
```

Das Skript schreibt den Ordner neu: Spiel, Symbole, Vorschaubild, lokale Schriften (SIL OFL) und eine eigene
Infoseite mit Verweis auf Impressum und Datenschutz der Homepage. Es gibt keine Verbindungen zu fremden Servern.

## Welten

Neben dem Raumschiff gibt es acht eigene Welten (Sporia, Frostova, Lianaria, Neonburg, Kokosia, Möwenbucht, Dünaria,
Murmelhorn). Karten, Namen und Grafiken sind eigene Entwürfe. Der Test «jede Welt lässt sich wählen» startet jede einmal.

## Spielstände

- Spielstände liegen nur im Browser der Kinder (localStorage und IndexedDB) und sind an die Adresse
  `tiefbauleitung.com` gebunden. Darum darf der Pfad `/app/zahlongus/` nicht mehr wechseln.
- Der Test `tests/e2e-swizzonic/zahlongus.spec.ts` legt vor jedem Upload in der Version, die gerade online ist,
  einen Spielstand an, spielt die neue Version ein und verlangt, dass alle Werte erhalten bleiben. Schlägt er fehl,
  wird nicht hochgeladen.
- Neue Versionen erkennt das Spiel beim Öffnen selbst und lädt sie nach (HTML wird mit `no-cache` ausgeliefert).

## Nicht verwechseln

`/app/niucost/` ist von Hand hochgeladen und passwortgeschützt (siehe `KOSTENRECHNER-SCHUTZ.md`).
Der automatische Upload lässt diesen Ordner in Ruhe.
