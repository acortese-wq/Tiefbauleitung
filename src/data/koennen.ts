// Was ich kann: vier Aufgaben aus der eigenen Praxis. Die Startseite zeigt die Titel, /kompetenzen/ dazu typische Fragen,
// das Vorgehen und die Erfahrung dahinter. Grundlage sind belegte Tätigkeiten aus Werdegang, Referenzen und eigenen
// Werkzeugen. Nichts erfinden.

export interface Koennen {
  /** Sprungmarke auf /kompetenzen/ */
  id: string;
  titel: string;
  /** Ein Satz: worum es geht */
  kurz: string;
  /** Typische Fragen aus dem Projektalltag */
  fragen: string[];
  /** So gehe ich vor */
  vorgehen: string;
  /** Belegte Erfahrung dahinter */
  erfahrung: string;
  link: { href: string; label: string };
}

export const koennen: Koennen[] = [
  {
    id: 'bauherrschaft',
    titel: 'Bauprojekte für die Bauherrschaft führen',
    kurz: 'Kunstbauten, Strassen und Netzbau von der Variantenwahl über Submission und Ausführung bis zur Abnahme, mit Blick auf Kosten, Termine und Qualität.',
    fragen: [
      'Ist die gewählte Variante für Kunstbau oder Strasse plausibel, auch im Steil- und Rutschhang?',
      'Lässt sich unter Verkehr bauen, und was bedeutet das für Etappen und Bauprogramm?',
      'Ist ein Nachtrag dem Grund nach berechtigt, und welche Unterlagen fehlen?',
    ],
    vorgehen: 'Konflikte mit bestehenden Werkleitungen, Auflagen und Bauabläufen klären, bevor gegraben wird. Kosten, Termine und Qualität gemeinsam steuern, mit Zwischen- und Endkontrollen.',
    erfahrung: 'Auf Seite der Bauherrschaft beim Tiefbauamt Graubünden (2013–2025) und beim Netzbetreiber (seit 2025); Projekt- und Bauleitung von Lehnenbrücken, Stützmauern und Strassenkorrektionen.',
    link: { href: '/projekte/#referenzobjekte', label: 'Referenzobjekte ansehen' },
  },
  {
    id: 'pruefung',
    titel: 'Kosten, Offerten und Abrechnungen prüfen',
    kurz: 'Mengen, Einheitspreise, Nachträge, Regie und Ausmass gegen Leistungsverzeichnis, Vertrag, NPK und SIA 118 prüfen.',
    fragen: [
      'Gibt es Rechenfehler, Ausreisser oder spekulative Einheitspreise in den Offerten?',
      'Passt die Abrechnung zum Ausmass und zum Vertrag?',
      'Sind Nachtragspreise und Teuerung nachvollziehbar hergeleitet?',
    ],
    vorgehen: 'Positionen nebeneinanderstellen, Ausreisser markieren und jede Abweichung mit ihrer Fundstelle in Vertrag oder Leistungsverzeichnis belegen.',
    erfahrung: 'Prüfung von Schlussabrechnungen und gesamtes Submissionswesen im Bezirk 1 Chur (2021–2025); heute Prüfung und Freigabe von Offerten, Nachträgen, Ausmassen und Schlussabrechnungen.',
    link: { href: '/projekte/konzept-pruefagent-abrechnung/', label: 'Fallstudie Prüf-Agent' },
  },
  {
    id: 'schnittstellen',
    titel: 'Strasse und Leitungsbau koordinieren',
    kurz: 'Leitungsgesuche, Kostenteiler und Koordination der Werkeigentümer, aus Sicht von Strasseneigentümer und Netzbetreiber.',
    fragen: [
      'Worauf achtet der Strasseneigentümer bei einem Leitungsgesuch?',
      'Wer trägt welche Kosten, wenn mehrere Werke im selben Graben bauen?',
      'Wie werden Leitungen in Brücken und bei Bauen unter Verkehr sauber koordiniert?',
    ],
    vorgehen: 'Kostenteiler und Zuständigkeiten zwischen Netzbetreiber, Generalunternehmer und Werkeigentümern vor Baubeginn klären.',
    erfahrung: 'Leitungsgesuche beim Tiefbauamt Graubünden bearbeitet und beurteilt (2021–2025); Bauherrenvertretung im Netzbau und bei Tiefbau-Kooperationen seit 2025.',
    link: { href: '/kompetenzen/netzinfrastruktur-leitungsbau/', label: 'Netzbau und Leitungsbau im Detail' },
  },
  {
    id: 'ki',
    titel: 'KI-Werkzeuge für den Tiefbau entwickeln',
    kurz: 'Prüflogiken, KI-Agenten und Vorlagen für wiederkehrende Prüfaufgaben im Tief- und Netzbau. Der Fachentscheid bleibt beim Menschen.',
    fragen: [
      'Welche Prüfaufgabe lässt sich mit KI vorbereiten, und wo bleibt die Fachperson zwingend?',
      'Wie sieht eine nachvollziehbare Prüflogik für LV, Offerte oder Abrechnung aus?',
      'Wie lernt ein Team, solche Werkzeuge sicher einzusetzen?',
    ],
    vorgehen: 'Normen- und Vertragswissen in Werkzeuge und Wissensbasen übertragen, die das ganze Team nutzen kann.',
    erfahrung: 'Zertifikat KI-Professional (KI-Agent) der HSO; eigene Werkzeuge für Offerte, Kosten und Abrechnung; Einführung digitaler und KI-gestützter Prüflogiken beim heutigen Arbeitgeber.',
    link: { href: '/ki-labor/', label: 'Zum KI-Labor' },
  },
];
