// Leistungsformen und Ablauf der Zusammenarbeit (Startseite, /leistungen/, Kontakt).
// Grundlage sind belegte Tätigkeiten aus Werdegang, Referenzen und eigenen Werkzeugen. Keine Preise,
// keine Kunden, keine erfundenen Ergebnisse. Die Nebentätigkeit ist mit dem Arbeitgeber nicht geregelt:
// deshalb der Hinweis zur Vereinbarkeit und keine Zusagen zu Verfügbarkeit oder Konditionen.

export interface Leistung {
  id: string;
  titel: string;
  /** Ein Satz: worum es geht */
  kurz: string;
  /** Typische Fragestellungen */
  fragen: string[];
  /** Form des Ergebnisses (keine Zusage zu Wirkung oder Einsparung) */
  ergebnis: string;
  /** Belegte Erfahrung, auf der die Leistung beruht */
  grundlage: string;
  link?: { href: string; label: string };
}

export const leistungen: Leistung[] = [
  {
    id: 'zweitmeinung',
    titel: 'Fachliche Zweitmeinung',
    kurz: 'Eine unabhängige Einschätzung aus Sicht der Bauherrschaft zu Projekt, Variante, Vertrag oder Nachtrag.',
    fragen: [
      'Ist die gewählte Variante für Kunstbau oder Strasse plausibel, auch im Steil- und Rutschhang?',
      'Lässt sich unter Verkehr bauen, und was bedeutet das für Etappen und Bauprogramm?',
      'Ist ein Nachtrag dem Grund nach berechtigt, und welche Unterlagen fehlen?',
    ],
    ergebnis: 'Schriftliche Einschätzung mit Begründung und offenen Punkten oder Besprechung der Unterlagen.',
    grundlage: 'Auf Seite der Bauherrschaft beim Tiefbauamt Graubünden (2013–2025) und beim Netzbetreiber (seit 2025); Projekt- und Bauleitung von Lehnenbrücken, Stützmauern und Strassenkorrektionen.',
    link: { href: '/projekte/#referenzobjekte', label: 'Referenzobjekte ansehen' },
  },
  {
    id: 'pruefung',
    titel: 'Offert-, Nachtrags- und Abrechnungsprüfung',
    kurz: 'Mengen, Einheitspreise, Nachträge, Regie und Ausmass gegen Leistungsverzeichnis, Vertrag, NPK und SIA 118 prüfen.',
    fragen: [
      'Gibt es Rechenfehler, Ausreisser oder spekulative Einheitspreise in den Offerten?',
      'Passt die Abrechnung zum Ausmass und zum Vertrag?',
      'Sind Nachtragspreise und Teuerung nachvollziehbar hergeleitet?',
    ],
    ergebnis: 'Prüfbericht mit jeder Abweichung, Fundstelle und Begründung; der Entscheid bleibt bei der Bauherrschaft.',
    grundlage: 'Prüfung von Schlussabrechnungen und gesamtes Submissionswesen im Bezirk 1 Chur (2021–2025); heute Prüfung und Freigabe von Offerten, Nachträgen, Ausmassen und Schlussabrechnungen.',
    link: { href: '/projekte/konzept-pruefagent-abrechnung/', label: 'Fallstudie Prüf-Agent' },
  },
  {
    id: 'schnittstellen',
    titel: 'Schnittstellen Strasse und Leitungsbau',
    kurz: 'Leitungsgesuche, Kostenteiler und Koordination der Werkeigentümer, aus Sicht von Strasseneigentümer und Netzbetreiber.',
    fragen: [
      'Worauf achtet der Strasseneigentümer bei einem Leitungsgesuch?',
      'Wer trägt welche Kosten, wenn mehrere Werke im selben Graben bauen?',
      'Wie werden Leitungen in Brücken und bei Bauen unter Verkehr sauber koordiniert?',
    ],
    ergebnis: 'Klärung von Zuständigkeiten und Kostenfragen, Liste der offenen Punkte vor Baubeginn.',
    grundlage: 'Leitungsgesuche beim Tiefbauamt Graubünden bearbeitet und beurteilt (2021–2025); Bauherrenvertretung im Netzbau und bei Tiefbau-Kooperationen seit 2025.',
    link: { href: '/kompetenzen/netzinfrastruktur-leitungsbau/', label: 'Netzbau und Leitungsbau im Detail' },
  },
  {
    id: 'ki',
    titel: 'KI-Werkzeuge und Einführung',
    kurz: 'Prüflogiken, KI-Agenten und Vorlagen für wiederkehrende Prüfaufgaben im Tief- und Netzbau, dazu Einführung im Team.',
    fragen: [
      'Welche Prüfaufgabe lässt sich mit KI vorbereiten, und wo bleibt die Fachperson zwingend?',
      'Wie sieht eine nachvollziehbare Prüflogik für LV, Offerte oder Abrechnung aus?',
      'Wie lernt ein Team, solche Werkzeuge sicher einzusetzen?',
    ],
    ergebnis: 'Lauffähiges Werkzeug oder Vorlage mit Anleitung; Schulung oder Workshop für das Team.',
    grundlage: 'Zertifikat KI-Professional (KI-Agent) der HSO; eigene Werkzeuge für Offerte, Kosten und Abrechnung; Einführung digitaler und KI-gestützter Prüflogiken beim heutigen Arbeitgeber.',
    link: { href: '/ki-labor/', label: 'Zum KI-Labor' },
  },
];

export const ablauf = [
  { titel: 'Anfrage', text: 'Kurz beschreiben: Projekt oder Bauwerk, Frage, gewünschte Leistung und Termin. Unterlagen erst nach Absprache senden.' },
  { titel: 'Abklärung', text: 'Ich prüfe, ob die Aufgabe fachlich passt und mit meiner Anstellung vereinbar ist, und melde mich mit Rückfragen.' },
  { titel: 'Vorgehen festlegen', text: 'Umfang, benötigte Unterlagen, Termin und Form des Ergebnisses halten wir schriftlich fest.' },
  { titel: 'Ergebnis', text: 'Bericht, Einschätzung oder Werkzeug; offene Punkte besprechen wir gemeinsam.' },
];

export const vereinbarkeit =
  'Ich arbeite hauptberuflich als Bauherrenvertreter Tiefbau und Netzbau bei der Swisscom AG. Anfragen prüfe ich einzeln und übernehme nur Aufgaben, die mit dieser Anstellung vereinbar sind. Konditionen und Termine nach Absprache.';

export const zielgruppen = ['Netzbetreiber', 'Bauherren', 'Ingenieurbüros', 'Öffentliche Verwaltungen'];
