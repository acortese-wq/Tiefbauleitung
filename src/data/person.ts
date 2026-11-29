// Belegte Angaben aus Lebenslauf (2024), Arbeitszeugnissen und LinkedIn-Profil.
// Stelle seit 2025: allgemeine Aufgaben zusätzlich aus der Rollenbeschreibung des Arbeitgebers (intern, nicht
// veröffentlicht; keine internen Bezeichnungen, Stufen oder Namen übernehmen).
// Neue Angaben nur mit Quelle ergänzen. Nichts erfinden.

export const person = {
  name: 'Alessandro Cortese',
  vorname: 'Alessandro',
  // Einheitliche Funktionsbezeichnung nach aussen (Entscheid 29.11.2026). «Access Project Manager» nur im Werdegang
  // als offizieller Stellentitel. Kein «Bauingenieur»: Das Studium an der HTW Chur wurde besucht, nicht abgeschlossen.
  rolle: 'Bauherrenvertreter Tiefbau und Netzbau',
  // Grundausbildung (EFZ) für Angaben zur Person
  grundberuf: 'Tiefbauzeichner',
  arbeitgeber: 'Swisscom AG',
  ort: 'Chur',
  region: 'Graubünden',
  linkedin: 'https://www.linkedin.com/in/alessandro-cortese-1846b5bb',
  linkedinLabel: 'linkedin.com/in/alessandro-cortese-1846b5bb',
  portrait: '/bilder/portrait.jpg',
};

export const kennzahlen = [
  { wert: '30+', label: 'Jahre im Tiefbau', quelle: 'Lehre als Tiefbauzeichner ab 1994' },
  { wert: '23.5', label: 'Mio. CHF pro Jahr budgetiert und gesteuert', quelle: 'Bezirk 1 Chur 2021–2025: 10.5 Mio. Unterhalt, 13 Mio. Investitionen' },
  { wert: '17', label: 'Jahre beim Tiefbauamt Graubünden', quelle: '2000–2005 und 2013–2025' },
  { wert: '2', label: 'Seiten im Netzbau', quelle: 'Strasseneigentümer 2013–2025 · Netzbetreiber seit 2025' },
];

export type Station = {
  von: string;
  bis: string;
  titel: string;
  organisation: string;
  punkte: string[];
  /** Öffentliche Grundlage zu einer Angabe, z. B. Programm oder Bericht */
  quelle?: { label: string; href: string };
};

// Jahreswerte Bezirk 1 Chur (Angabe A. Cortese), Rahmen im öffentlichen Strassenbauprogramm des Kantons.
// Baulicher Unterhalt gemäss Anhang 8 des Programms 2021–2024: Bezirk 1 10.2–10.5 Mio. Fr./Jahr, daher «rund 10.5 Mio.».
// Investitionen (13 Mio.) weist das Programm nicht je Bezirk aus: Angabe A. Cortese. Link deshalb als «Rahmen».
// Finanz- und Verfügungsbefugnisse lagen gemäss Stellenbeschreibung 2022 beim Bezirk: deshalb «Budgetierung,
// Mehrjahresplanung und Kostensteuerung», nicht «Budgetverantwortung mit Finanzkompetenz».
export const strassenbauprogramm = {
  label: 'Strassenbauprogramm 2021–2024 des Kantons Graubünden (PDF)',
  href: 'https://www.gr.ch/DE/institutionen/verwaltung/diem/tba/dokumentation/DokumentationDokumente/bericht_strassenbauprogramm_2021-2024.pdf',
};

export const werdegang: Station[] = [
  {
    von: 'Apr. 2025',
    bis: 'heute',
    titel: 'Access Project Manager (Bauherrenvertreter Tiefbau und Netzbau)',
    organisation: 'Swisscom AG, Ostschweiz',
    // Aufgaben nach dem Zwischenzeugnis (Entwurf, November 2026), in eigenen Worten; keine Zitate, keine Bewertungen,
    // keine Namen, keine internen Firmen- oder Projektbezeichnungen
    punkte: [
      'Bauherrenvertretung für Swisscom in Tiefbau-, Netzbau- und Infrastrukturprojekten, regional und überregional, darunter der Glasfaserausbau (FTTH)',
      'Eigenverantwortliche Leitung eines grossen Portfolios von Tiefbau-Kooperationen über alle Projektphasen',
      'Kosten, Termine, Qualität und Vertragstreue über den ganzen Ablauf steuern, mit Zwischen- und Endkontrollen',
      'Koordination der internen und externen Beteiligten; Zusammenarbeit mit Behörden, Gemeinden, Kanton und Werkeigentümern, inklusive Kostenaufteilungen und Schnittstellen',
      'Ausschreibungen, Vergaben und Vertragsverhandlungen nach Vergaberecht (IVöB/BöB) vorbereiten und begleiten, Eskalationen klären',
      'Offerten, Bestellungen, Nachträge, Regiearbeiten, Ausmasse und Schlussabrechnungen nach NPK und SIA 118 prüfen und freigeben',
      'Kosten-, Plausibilitäts-, Risiko- und Wirtschaftlichkeitsprüfungen; Entscheidungsgrundlagen und Berichte für das Management',
      'Revisionssichere Projektdokumentation und Einhaltung von Gesetzen, Normen und Richtlinien',
      'Fachliche Unterstützung von Projektmanagement, Controlling, Einkauf, Qualitätsmanagement und Rechtsdienst, unter anderem bei der Prüfung von Bauabschlüssen',
      'Entwicklung und Einführung digitaler und KI-gestützter Anwendungen, Prüflogiken und Automatisierungen',
      'Weiterentwicklung von Prozessen und Standards, Schulungen und Wissensaustausch im Team',
    ],
  },
  {
    von: 'Okt. 2021',
    bis: 'Apr. 2025',
    titel: 'Leiter Projektierung / Bau',
    organisation: 'Tiefbauamt Graubünden, Bezirk 1 Chur',
    punkte: [
      'Aufgrund guter Leistungen aus der Bauleitung befördert',
      'Fachliche und personelle Führung des Teams Projektierung und Bau mit vier Bauleitern',
      'Bauherrenvertretung zur Sicherstellung der Einhaltung der Fach-, Kosten-, Qualitäts-, Termin- und Sicherheitsvorgaben',
      'Budgetierung, Mehrjahresplanung und Kostensteuerung für rund 23.5 Mio. CHF pro Jahr: rund 10.5 Mio. baulicher Unterhalt und 13 Mio. Investitionen im Rahmen des kantonalen Strassenbauprogramms',
      'Projektierung und Realisierung des baulichen Unterhalts der Kantonsstrassen im Bezirk, dazu kleiner baulicher Unterhalt an Nationalstrassen',
      'Projektierung und Realisierung von Neu- und Ausbauprojekten auf Verbindungsstrassen im Bezirk',
      'Verantwortung für das gesamte Submissionswesen und Auftragsmanagement im Bezirk',
      'Landerwerbsverhandlungen mit Grundeigentümern',
      'Prüfung der Schlussabrechnungen (Ausmass, Nachtragspreise, Teuerung)',
      'Unterstützung des Bezirkschefs in technischen, planerischen und administrativen Belangen',
      'Pikettdienst als Einsatzleiter sowie Lawinendienst',
    ],
    quelle: strassenbauprogramm,
  },
  {
    von: 'März 2013',
    bis: 'Sept. 2021',
    titel: 'Projektleiter / Bauleiter',
    organisation: 'Tiefbauamt Graubünden, Bezirk 1 Chur',
    punkte: [
      'Örtliche Bauleitung von Strassen-, Brücken- und Instandsetzungsprojekten',
      'Koordination der Werkeigentümer: Kabelschutzrohre, Kabelblöcke und Leitungen in Strassen und Brücken',
      'Qualitätssicherung, Materialprüfungen, Termine und Budget, Koordination aller Unternehmer',
      'Submissionsunterlagen, Offertprüfung, Kostenvoranschläge, Ausmass und Abrechnung',
    ],
  },
  {
    von: 'Jan. 2009',
    bis: 'Feb. 2013',
    titel: 'Konstrukteur / Bauleiter, Projektleiter Stv.',
    organisation: 'Casutt Wyrsch Zwicky AG, Chur',
    punkte: [
      'Sach- und Bauleitung im Verkehrswegebau (Strasse und Bahn) für Tiefbauamt GR, ASTRA und Rhätische Bahn',
      'Stellvertretende Projektleitung, Trassierung, Auflage- und Ausführungsprojekte',
    ],
  },
  {
    von: 'Jan. 2006',
    bis: 'Dez. 2008',
    titel: 'Projektleiter / Konstrukteur / Bauleiter',
    organisation: 'Straub AG, Chur / Ilanz',
    punkte: [
      'Projektierung, Submission und Bauleitung: Nationalstrassen, Haupt- und Verbindungsstrassen, Wasserversorgungen, Siedlungsentwässerungen',
      'Führung der Tiefbauabteilung am Standort Ilanz',
    ],
  },
  {
    von: 'Nov. 2000',
    bis: 'Dez. 2005',
    titel: 'Zeichner / Konstrukteur',
    organisation: 'Tiefbauamt Graubünden, Projektierung Hauptstrassen',
    punkte: [
      'Hauptstrassenprojekte mit AutoCAD von der Studie bis zum Auflageprojekt',
      'Planprüfung privater Ingenieurbüros, Bauwerksdokumentation, Unterstützung bei der Kostenüberwachung',
      'Betreuung und Ausbildung der Lernenden',
    ],
  },
];

export const ausbildung = [
  { zeit: '1994–1998', titel: 'Lehre als Tiefbauzeichner' },
  { zeit: '1998–1999', titel: 'Technische Berufsmatura' },
  { zeit: '2000–2001', titel: 'Grundlagen TS Informatik' },
  {
    zeit: '2002–2005',
    titel: 'Bauingenieurstudium HTW Chur, berufsbegleitend besucht',
    hinweis: 'Bau und Gestaltung, Vertiefung Ingenieurbau',
  },
];

export const weiterbildung = [
  { zeit: '2008', titel: 'Lehrmeisterkurs' },
  { zeit: '2010', titel: 'Devisierungskurse' },
  { zeit: 'seit 2013', titel: 'Bauleiterausbildungen und Kurse Projektabwicklung' },
  { zeit: '2014', titel: 'Öffentliches Beschaffungswesen' },
  { zeit: '2016', titel: 'Arbeitstechnik und Zeitmanagement' },
  { zeit: '2022', titel: 'Beschaffung nach IVöB' },
  { zeit: '2022–2023', titel: 'Mitarbeiterführung Basis und Aufbau' },
  { zeit: '2022–2024', titel: 'Führungscoaching' },
  {
    zeit: '2026',
    titel: 'Zertifikatslehrgang KI-Professional (KI-Agent), HSO Wirtschafts- und Informatikschule',
    hinweis: 'Zertifikat Juli 2026 · Abschlussarbeit «Trennungskompass» (Gruppenarbeit), 91/100, stärkste Arbeit im Kurs',
  },
];

export const sprachen = [
  { sprache: 'Deutsch', niveau: 'Muttersprache' },
  { sprache: 'Italienisch', niveau: 'Sehr gute Kenntnisse in Wort und Schrift' },
  { sprache: 'Englisch', niveau: 'Kenntnisse in Wort und Schrift (First Certificate)' },
];

export const nebenamt = {
  titel: 'Prüfungsexperte Bauzeichner/in EFZ Ingenieurbau',
  seit: 'Juni 2000',
};

// Wörtliche Auszüge aus Arbeitszeugnissen. Nur Organisation und Jahr, keine Namen, kein Geburtsdatum.
// Die Zeugnisse selbst werden nicht veröffentlicht («auf Anfrage»).
export interface Zeugnis {
  id: string;
  text: string;
  quelle: string;
  art: string;
}

export const zeugnisse: Zeugnis[] = [
  {
    id: 'vollkommen',
    text: 'Alessandro Cortese verfügt über grosse Berufserfahrung und beherrschte seinen Arbeitsbereich in jeder Weise umfassend, sicher und vollkommen.',
    quelle: 'Tiefbauamt Graubünden',
    art: 'Schlusszeugnis 2025',
  },
  {
    id: 'interessen',
    text: 'Er blieb auch in schwierigen Situationen sachlich und kooperativ. Darüber hinaus versuchte er Lösungen zu finden, welche möglichst die Interessen aller Beteiligten berücksichtigten.',
    quelle: 'Tiefbauamt Graubünden',
    art: 'Schlusszeugnis 2025',
  },
  {
    id: 'zufriedenheit',
    text: 'Zusammengefasst erbrachte Alessandro Cortese jederzeit gute Leistungen und erledigte seine Aufgaben stets zu unserer vollsten Zufriedenheit.',
    quelle: 'Tiefbauamt Graubünden',
    art: 'Schlusszeugnis 2025',
  },
  {
    id: 'befoerderung',
    text: 'Aufgrund seiner guten Leistungen wurde Alessandro Cortese am 1. Oktober 2021 zum Leiter Projektierung/Bau beim Tiefbauamt Graubünden, Bezirk 1 Chur, befördert.',
    quelle: 'Tiefbauamt Graubünden',
    art: 'Zwischenzeugnis 2022',
  },
  {
    id: 'vernetzen',
    text: 'Neues konnte er mit vorhandenem Wissen vernetzen, da er Aufgaben rasch erfasste.',
    quelle: 'Tiefbauamt Graubünden',
    art: 'Schlusszeugnis 2025',
  },
  {
    id: 'wissen',
    text: 'Mit grossem Engagement gab er sein Wissen und Informationen gut verständlich an sein Team und seine Vorgesetzten weiter.',
    quelle: 'Tiefbauamt Graubünden',
    art: 'Schlusszeugnis 2025',
  },
  {
    id: 'austritt',
    text: 'Alessandro Cortese verlässt uns heute auf eigenen Wunsch. Wir bedauern seinen Austritt sehr.',
    quelle: 'Tiefbauamt Graubünden',
    art: 'Schlusszeugnis 2025',
  },
  {
    id: 'cwz',
    text: 'Wir würden Alessandro Cortese jederzeit wieder bei der CWZ AG herzlich willkommen heissen!',
    quelle: 'Casutt Wyrsch Zwicky AG',
    art: 'Arbeitszeugnis 2013',
  },
  {
    id: 'straub',
    text: 'Seine Arbeitsweise ist sehr gewissenhaft, pflichtbewusst, genau und führte zu sehr guten Leistungen.',
    quelle: 'Straub AG',
    art: 'Arbeitszeugnis 2008',
  },
];

/** Zitat nach ID, damit Seiten nicht von der Reihenfolge abhängen */
export function zeugnis(id: string): Zeugnis {
  const z = zeugnisse.find((x) => x.id === id);
  if (!z) throw new Error(`Zeugnis «${id}» fehlt`);
  return z;
}

export const fachgebietLabels: Record<string, string> = {
  kunstbauten: 'Kunstbauten',
  strasse: 'Strasse',
  bahn: 'Bahn',
  wasserbau: 'Wasserbau',
  werkleitungsbau: 'Werkleitungsbau',
  netz: 'Netzbau',
};

// Berufliches Profil: Selbstbeschreibung von Alessandro Cortese (17./23.10.2026), bewusst neutral und ohne Zielrolle.
export const berufsprofil = {
  absaetze: [
    'Erfahrener Bauherrenvertreter und Projektmanager mit langjähriger Erfahrung in den Bereichen Netzinfrastruktur, FTTH-Ausbau, Tiefbau, Projektsteuerung sowie Kosten- und Qualitätsmanagement.',
    'Fundierte Kenntnisse in der Planung, Umsetzung und Begleitung von Infrastrukturprojekten entlang des gesamten Projektlebenszyklus. Schwerpunkte liegen in der Kostenkontrolle, Ausmass- und Rechnungsprüfung, Nachtragsmanagement, Risikobewertung, Qualitätssicherung sowie der Steuerung interner und externer Anspruchsgruppen.',
    'Ausgeprägte analytische Fähigkeiten kombiniert mit einem hohen Qualitäts- und Wirtschaftlichkeitsbewusstsein. Routiniert in der Zusammenarbeit mit Bauunternehmen, Ingenieurbüros, Behörden, Partnerunternehmen und internen Fachbereichen.',
    'Interesse und Erfahrung im Einsatz von digitalen Lösungen, Datenanalysen, künstlicher Intelligenz und Automatisierung zur Unterstützung von Projekten, Prozessen und Entscheidungsgrundlagen.',
  ],
  // Jeder Schwerpunkt führt zu einer Stelle, die ihn belegt, mit dem Nutzen für Auftraggeber in einem Satz
  schwerpunkte: [
    { titel: 'Bauherrenvertretung', nutzen: 'Ihre Interessen als Bauherr sind auf der Baustelle vertreten.', href: '/kompetenzen/netzinfrastruktur-leitungsbau/#kompetenzprofil-netzbau' },
    { titel: 'Netzinfrastruktur und FTTH', nutzen: 'Glasfaser im Strassenraum, aus Sicht von Netz und Strasse.', href: '/kompetenzen/netzinfrastruktur-leitungsbau/' },
    { titel: 'Projekt- und Programmmanagement', nutzen: 'Kosten, Termine und Qualität bleiben gemeinsam im Blick.', href: '/projekte/plessurbruecke-sassal/' },
    { titel: 'Tiefbau und Werkleitungsbau', nutzen: 'Lösungen, die auf der Baustelle funktionieren.', href: '/kompetenzen/tiefbau-infrastruktur/' },
    { titel: 'Kosten- und Budgetmanagement', nutzen: 'Früh wissen, ob das Budget reicht und was eine Massnahme bringt.', href: '/ki-labor/nutzenrechner/' },
    { titel: 'Ausmass-, Offert- und Rechnungsprüfung', nutzen: 'Rechenfehler und Ausreisser finden, bevor bezahlt wird.', href: '/ki-labor/werkbank/#lv-plausibilitaet' },
    { titel: 'Nachtrags- und Vertragsmanagement', nutzen: 'Nachträge sachlich prüfen, nach SIA 118 und Vertrag.', href: '/ki-labor/werkbank/#nachtrag' },
    { titel: 'Qualitäts- und Risikomanagement', nutzen: 'Risiken erkennen, bevor sie Geld oder Termine kosten.', href: '/projekte/lehnenbruecke-ricaldei/' },
    { titel: 'Stakeholder- und Partnermanagement', nutzen: 'Werke, Behörden und Unternehmer an einem Tisch.', href: '/projekte/maienfeld-staedtli-pflaesterung/' },
    { titel: 'Governance und Revisionssicherheit', nutzen: 'Entscheide, die auch Jahre später nachvollziehbar sind.', href: '/kompetenzen/digitalisierung-prozesse/' },
    { titel: 'Datenanalyse und Reporting', nutzen: 'Zahlen aufbereitet, damit Sie entscheiden können.', href: '/kompetenzen/digitalisierung-prozesse/' },
    { titel: 'Künstliche Intelligenz und Automatisierung', nutzen: 'KI mit Leitplanken, wo sie wirklich Zeit spart.', href: '/kompetenzen/ki-agenten/' },
    { titel: 'Prozessoptimierung und Wissensmanagement', nutzen: 'Erfahrung in Werkzeugen und Vorlagen, die das Team nutzt.', href: '/projekte/#werkzeugkasten' },
  ],

  arbeitsweise: [
    'Analytisch und strukturiert',
    'Qualitäts- und kostenbewusst',
    'Lösungs- und umsetzungsorientiert',
    'Verlässlich und verantwortungsbewusst',
    'Kommunikations- und kooperationsstark',
    'Hoher Fokus auf Transparenz und Nachvollziehbarkeit',
  ],
};
