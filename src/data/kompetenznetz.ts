// Kompetenznetz: acht Fachgebiete rund um die Bauherrenvertretung.
// Texte aus der Vorlage (Artifact «Persönliche Webseite», Fassung 25), unverändert ausser:
// «MSE» heisst «Mehrjahresplanung» (interne Bezeichnung des Kantons wird nicht verwendet).
// Projektbelege werden beim Bauen aus src/data/referenzen.json bestimmt.

export type FeldId = 'netz' | 'strasse' | 'beton' | 'wasser' | 'vergabe' | 'kosten' | 'fuehrung' | 'ki';
export interface Fachgebiet {
  id: FeldId;
  label: string;
  sub: string;
  since: string;
  lead: string;
  norms: string[];
  tasks: string[];
  rel: FeldId[];
  /** Belege aus der Referenzliste: Fachgebiet der Referenz, «wasser» (Wasserbau und Werkleitungsbau) oder «vergabe» (Rolle mit Submission/Vergabe) */
  belege: 'netz' | 'strasse' | 'kunstbauten' | 'wasser' | 'vergabe' | null;
  link?: { href: string; label: string };
}

export const fachgebiete: Fachgebiet[] = [
  {
    id: "netz",
    label: "Netzbau & FTTH",
    sub: "Glasfaser · Leitungen",
    since: "Swisscom seit 2025 · Leitungsgesuche TBA 2021–2025",
    lead: "Glasfaserausbau bis ins letzte Haus: Bauüberwachung des Generalunternehmers, Kostenteiler und Schnittstellen zu kantonalen und kommunalen Werkeigentümern. Aus der Zeit beim Kanton kenne ich auch die Gegenseite, die Bewertung von Leitungsgesuchen durch den Strasseneigentümer.",
    norms: ["SIA 205", "SIA 405", "SIA 118", "NPK"],
    tasks: ["Bauherrenvertretung FTTH von der Ausschreibung bis zur Bauabnahme", "Kostenaufteilungen zwischen Swisscom, GU und Werkeigentümern", "Leitungsgesuche aus Sicht des Strasseneigentümers beurteilen", "Grabenprofile, Rohrblöcke, Schächte und Füllraten prüfen"],
    rel: ["strasse", "vergabe", "kosten", "ki"],
    belege: "netz",
  },
  {
    id: "strasse",
    label: "Strassen- & Bahnbau",
    sub: "Kantons- & N-Strassen",
    since: "Erfahrung seit 2000",
    lead: "Kantons- und Nationalstrassen von der Studie bis zur Bauabnahme, dazu Bahnbau für die Rhätische Bahn. Trassierung, Auflageprojekte, Kreisel, Ortsdurchfahrten und Belagsinstandsetzungen.",
    norms: ["VSS-Normen", "SIA 118", "NPK", "Mehrjahresplanung"],
    tasks: ["Trassierung, Auflage- und Ausführungsprojekte", "Ausbau Verbindungsstrassen und Belagsinstandsetzungen", "Landerwerbsverhandlungen", "Gesamtbauleitung RhB-Gleisverlegung"],
    rel: ["beton", "netz", "wasser", "vergabe"],
    belege: "strasse",
  },
  {
    id: "beton",
    label: "Kunstbauten & Betoninstandsetzung",
    sub: "Brücken · Galerien",
    since: "Erfahrung seit 2009",
    lead: "Instandsetzung von Brücken, Galerien, Überführungen und Fahrbahnübergängen, dazu Kolkschutz an Flusspfeilern. Bauleitung mit Materialprüfungen und Qualitätssicherung, von der ASTRA-Sofortmassnahme bis zur kantonalen Brückensanierung.",
    norms: ["SIA 262", "SIA 269/2", "SN EN 1504", "SIA 118"],
    tasks: ["Instandsetzungsprojekte für Brücken und Galerien", "Fahrbahnübergänge und Sofortmassnahmen N13", "Materialprüfungen und Qualitätskontrolle auf der Baustelle", "Ingenieurausschreibungen für Kunstbauten"],
    rel: ["strasse", "wasser", "vergabe", "kosten"],
    belege: "kunstbauten",
  },
  {
    id: "wasser",
    label: "Wasserbau & Werkleitungsbau",
    sub: "Leitungen · Verbau",
    since: "Erfahrung seit 2006",
    lead: "Wasserversorgungen, Siedlungsentwässerung, Quellschutz und Quartiererschliessungen, dazu Wildbachverbauung, Kolkschutz und Melioration.",
    norms: ["SIA 190", "VSA-Richtlinien", "SVGW", "NPK"],
    tasks: ["Projekt- und Bauleitung von Werkleitungen", "Quellschutzmassnahmen und Trinkwasserversorgungen", "Wildbachverbauung Val da Cavegn", "Gesamtmelioration St. Martin"],
    rel: ["netz", "strasse", "beton"],
    belege: "wasser",
  },
  {
    id: "vergabe",
    label: "Vergabe & Verträge",
    sub: "IVöB · BöB · SIA 118",
    since: "Submissionswesen seit 2006",
    lead: "Submissionsunterlagen, Offertprüfung und Zuschläge nach öffentlichem Beschaffungsrecht. Von 2021 bis 2025 verantwortlich für das gesamte Submissionswesen im Bezirk 1 Chur.",
    norms: ["IVöB 2019", "BöB", "SIA 118", "SIA 103", "KBOB"],
    tasks: ["Unternehmer- und Ingenieurausschreibungen", "Offertprüfung und Preisvergleich", "Nachtragsmanagement nach SIA 118", "Planerverträge und Honorare nach SIA 103"],
    rel: ["kosten", "netz", "beton", "fuehrung"],
    belege: "vergabe",
  },
  {
    id: "kosten",
    label: "Kosten & Abrechnung",
    sub: "Ausmass · Teuerung",
    since: "Erfahrung seit 2000",
    lead: "Von der Kostenüberwachung als Zeichner bis zur Prüfung von Schlussabrechnungen mit Ausmass, Nachtragspreisen und Teuerung. Heute mit Prüfberichten im Glasfaserausbau.",
    norms: ["NPK", "SIA 118", "KBOB", "Mehrjahresplanung"],
    tasks: ["Ausmass und Abrechnungsprüfung", "Teuerung und Nachtragspreise", "Budget und Mehrjahresplanung eines Bezirks", "Baukostencontrolling FTTH"],
    rel: ["vergabe", "ki", "netz", "strasse"],
    belege: null,
  },
  {
    id: "fuehrung",
    label: "Führung & Ausbildung",
    sub: "Team · Lernende",
    since: "Prüfungsexperte seit 2000",
    lead: "Führung eines Teams von vier Bauleitern, Leitung der Tiefbauabteilung in Ilanz, Betreuung von Lernenden und 26 Jahre als Prüfungsexperte für Bauzeichner.",
    norms: ["Führungscoaching", "Lehrmeisterkurs", "QM", "Arbeitssicherheit"],
    tasks: ["Fachliche und personelle Führung", "Arbeitsplanung, AVOR, Bauprogramme", "Einführung neuer Mitarbeitender", "Qualifikationsverfahren Bauzeichner EFZ"],
    rel: ["vergabe", "ki"],
    belege: null,
  },
  {
    id: "ki",
    label: "KI & Digitalisierung",
    sub: "HSO KI-Professional",
    since: "Eigene Werkzeuge",
    lead: "Eigene KI-Agenten und Excel-Werkzeuge für Offertprüfung, Abrechnungskontrolle, Honorare und Kostenschätzung. So wird Fachwissen zum Werkzeug für das ganze Team.",
    norms: ["Copilot Studio", "Excel", "HTML"],
    tasks: ["Prüf-Agent für Bauabrechnungen", "OffertIQ für die Offertprüfung", "Schachtassistent v4.6", "SIA-103 Honorar-Assistent"],
    rel: ["kosten", "netz", "fuehrung"],
    belege: null,
    link: { href: '/#ki', label: 'Mehr zu KI × Tiefbau' },
  },
];

// Kleine Zeichnung je Fachgebiet (SVG-Inhalt, viewBox 0 0 240 110), Klassen il-* im Kompetenznetz
export const zeichnungen: Record<FeldId, string> = {
  netz: "<rect class=\"il-g\" x=\"0\" y=\"40\" width=\"240\" height=\"70\" opacity=\".45\"/><path class=\"il-s\" d=\"M0 40H80l8 62h64l8-62h80\"/><rect class=\"il-f\" x=\"100\" y=\"70\" width=\"40\" height=\"28\" rx=\"2\"/><circle class=\"il-a\" cx=\"110\" cy=\"78\" r=\"5\"/><circle class=\"il-a\" cx=\"130\" cy=\"78\" r=\"5\"/><circle class=\"il-a\" cx=\"110\" cy=\"91\" r=\"5\"/><circle class=\"il-a\" cx=\"130\" cy=\"91\" r=\"5\"/><path class=\"il-a il-flow\" d=\"M140 84C182 84 186 40 200 40V26\"/><path class=\"il-s\" d=\"M186 40V24l14-12 14 12v16\"/><path class=\"il-o\" d=\"M96 56h48\"/><text class=\"il-t\" x=\"6\" y=\"34\">Normprofil · Rohrblock · Hausanschluss</text>",
  strasse: "<path class=\"il-s\" d=\"M40 108L104 12M168 108L120 12\"/><path class=\"il-o il-flow\" d=\"M104 108L112 12\"/><path class=\"il-m\" d=\"M196 108L150 12M222 108L166 12\"/><path class=\"il-m\" d=\"M190 98h34M184 84h30M178 70h27M172 56h23M166 42h20M160 28h17\"/><path class=\"il-s\" d=\"M0 108h240\"/><text class=\"il-t\" x=\"6\" y=\"20\">Strasse</text><text class=\"il-t\" x=\"196\" y=\"20\">RhB</text>",
  beton: "<path class=\"il-m\" d=\"M0 100q10-5 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0\"/><path class=\"il-s\" d=\"M8 38H232M8 46H232\"/><path class=\"il-a\" d=\"M36 100Q120 18 204 100\"/><path class=\"il-s\" d=\"M76 46v54M164 46v54\"/><path class=\"il-o\" d=\"M70 100h12M158 100h12\"/><g class=\"il-d\"><circle cx=\"24\" cy=\"42\" r=\"1.8\"/><circle cx=\"44\" cy=\"42\" r=\"1.8\"/><circle cx=\"64\" cy=\"42\" r=\"1.8\"/><circle cx=\"84\" cy=\"42\" r=\"1.8\"/><circle cx=\"104\" cy=\"42\" r=\"1.8\"/><circle cx=\"124\" cy=\"42\" r=\"1.8\"/><circle cx=\"144\" cy=\"42\" r=\"1.8\"/><circle cx=\"164\" cy=\"42\" r=\"1.8\"/><circle cx=\"184\" cy=\"42\" r=\"1.8\"/><circle cx=\"204\" cy=\"42\" r=\"1.8\"/><circle cx=\"224\" cy=\"42\" r=\"1.8\"/></g><text class=\"il-t\" x=\"8\" y=\"28\">Instandsetzung · Bewehrung · Kolkschutz</text>",
  wasser: "<path class=\"il-s\" d=\"M0 56H240M0 76H240\"/><path class=\"il-a il-flow\" d=\"M0 66H240\"/><rect class=\"il-s\" x=\"104\" y=\"8\" width=\"32\" height=\"48\" rx=\"2\"/><path class=\"il-m\" d=\"M110 18h20M110 28h20M110 38h20M110 48h20\"/><path class=\"il-f\" d=\"M200 16q12 16 0 26q-12-10 0-26z\"/><path class=\"il-a\" d=\"M200 16q12 16 0 26q-12-10 0-26z\"/><path class=\"il-m\" d=\"M0 100q15-8 30 0t30 0 30 0 30 0\"/><text class=\"il-t\" x=\"6\" y=\"20\">Schacht · Leitung · Gewässer</text>",
  vergabe: "<path class=\"il-s\" d=\"M74 6h72l20 20v78H74z\"/><path class=\"il-s\" d=\"M146 6v20h20\"/><path class=\"il-m\" d=\"M86 40h50M86 54h64M86 68h58M86 82h40\"/><path class=\"il-a\" d=\"M152 52l5 5 9-11M152 80l5 5 9-11\"/><text x=\"34\" y=\"70\" class=\"il-par\">§</text><text class=\"il-t\" x=\"176\" y=\"100\">IVöB · SIA 118</text>",
  kosten: "<rect class=\"il-f\" x=\"40\" y=\"62\" width=\"22\" height=\"30\"/><rect class=\"il-f\" x=\"74\" y=\"46\" width=\"22\" height=\"46\"/><rect class=\"il-f\" x=\"108\" y=\"54\" width=\"22\" height=\"38\"/><rect class=\"il-f\" x=\"142\" y=\"30\" width=\"22\" height=\"62\"/><path class=\"il-o\" d=\"M44 58L84 40 118 48 152 22 196 14\"/><path class=\"il-s\" d=\"M20 92H220\"/><path class=\"il-m\" d=\"M20 92v8M40 92v5M60 92v5M80 92v8M100 92v5M120 92v5M140 92v8M160 92v5M180 92v5M200 92v8\"/><text class=\"il-t\" x=\"6\" y=\"16\">Ausmass · Nachträge · Teuerung</text>",
  fuehrung: "<g class=\"il-m\"><circle cx=\"40\" cy=\"52\" r=\"10\"/><path d=\"M22 92q18-26 36 0\"/><circle cx=\"80\" cy=\"56\" r=\"10\"/><path d=\"M62 96q18-26 36 0\"/><circle cx=\"160\" cy=\"56\" r=\"10\"/><path d=\"M142 96q18-26 36 0\"/><circle cx=\"200\" cy=\"52\" r=\"10\"/><path d=\"M182 92q18-26 36 0\"/></g><circle class=\"il-a\" cx=\"120\" cy=\"40\" r=\"13\"/><path class=\"il-a\" d=\"M96 90q24-34 48 0\"/><path class=\"il-o\" d=\"M104 32q16-12 32 0\"/><text class=\"il-t\" x=\"6\" y=\"16\">Team · Lernende · Prüfungen</text>",
  ki: "<rect class=\"il-s\" x=\"84\" y=\"22\" width=\"72\" height=\"66\" rx=\"6\"/><path class=\"il-m\" d=\"M96 22v-10M110 22v-10M124 22v-10M138 22v-10M96 88v10M110 88v10M124 88v10M138 88v10M84 40H72M84 55H72M84 70H72M156 40h12M156 55h12M156 70h12\"/><g class=\"il-a\"><path d=\"M100 40l20 15-20 15M140 40l-20 15 20 15M100 40h40M100 70h40\"/></g><g class=\"il-d\"><circle cx=\"100\" cy=\"40\" r=\"3\"/><circle cx=\"140\" cy=\"40\" r=\"3\"/><circle cx=\"120\" cy=\"55\" r=\"3.5\"/><circle cx=\"100\" cy=\"70\" r=\"3\"/><circle cx=\"140\" cy=\"70\" r=\"3\"/></g><path class=\"il-a il-flow\" d=\"M0 55H72M168 55H240\"/><text class=\"il-t\" x=\"6\" y=\"16\">Fachwissen → Agent → Prüfbericht</text>",
};
