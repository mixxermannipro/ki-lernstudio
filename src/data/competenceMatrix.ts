// Kompetenzlandkarte: trennt Qualifikationsprofil, Handlungsbereich,
// Kompetenz, Schwierigkeit und Quellenstatus. Eine Lektion zu haben
// bedeutet nicht automatisch, dass eine Kompetenz geübt werden kann –
// `coverage` sagt ehrlich, was im Katalog wirklich trainierbar ist.
// Quellen: Besondere Rechtsvorschriften IHK Region Stuttgart (Stand 2026-12-20).

export type ProfileId = 'zq' | 'dqr5' | 'dqr6';
export type CoverageStatus = 'belegt' | 'kursbezogen belegt' | 'ergaenzend' | 'offen';

export interface CompetenceEntry {
  id: string;
  profile: ProfileId;
  area: string;
  /** Beobachtbare Handlung, nicht nur ein Thema. */
  learningGoal: string;
  source: string;
  prerequisites: string[];
  lessonIds: string[];
  caseIds?: string[];
  examForms: string[];
  coverage: CoverageStatus;
  lastReview: string;
}

export const EXAM_FORMATS: Array<{
  profile: ProfileId;
  label: string;
  duration: string;
  source: string;
  url: string;
  note: string;
}> = [
  {
    profile: 'zq',
    label: 'IHK-Zusatzqualifikation (ZQ) KI & ML',
    duration: 'Schriftlich, 60 Minuten',
    source: 'Besondere Rechtsvorschrift ZQ, §§ 3–4 (IHK Region Stuttgart, Ausfertigung 02.12.2021, Änderung 01.09.2025)',
    url: 'https://www.ihk.de/stuttgart/fuer-azubis/ihk-zq/rechtsvorschrift-zq-kuenstliche-intelligenz-6715770',
    note: 'Module A–D (Grundbegriffe, Chancen/Ethik, Umgang mit Daten, Datenanalyse/ML). Die Rechtsvorschrift nennt keine DQR-Zuordnung der ZQ; „DQR 4“ wird hier nur als Einstieg-Orientierung verwendet.',
  },
  {
    profile: 'dqr5',
    label: 'DQR 5 · Geprüfte/r Berufsspezialist/in KI und ML',
    duration: 'Schriftlich: KI-Grundlagen 60 Min., KI-Vertiefung 120 Min.; dazu Präsentation/Verteidigung und Fachgespräch',
    source: 'Besondere Rechtsvorschrift DQR 5, §§ 3–8, 10',
    url: 'https://www.ihk.de/stuttgart/bildung-schulung-pruefung/weiterbildung/fortbildungspruefungen-channel/it-professionals/besondere-rechtsvorschrift-gepr-berufsspezialist-ki-7082492',
    note: 'Kein 240-Min.-Situationsklausur-Format wie bei DQR 6.',
  },
  {
    profile: 'dqr6',
    label: 'DQR 6 · Bachelor Professional KI und ML',
    duration: 'Schriftlich: KI-Grundlagen 60 Min., KI-Vertiefung 120 Min., Situationsklausur 240 Min.; Transferarbeit, Präsentation und Fachgespräch',
    source: 'Rechtsvorschrift DQR 6, §§ 3–11 (PDF)',
    url: 'https://www.ihk.de/blueprint/servlet/resource/blob/6451794/49a4be3ef572e3c47c19b0f3dd72a144/rechtsvorschrift-bachelor-ki-barrierefrei-data.pdf',
    note: 'Anrechnung nur als Möglichkeit nach § 10, nicht als gesetzt. RAG/LoRA/PyTorch sind Kursstoff, nicht wörtlich geforderte Begriffe der Vorschrift.',
  },
];

export const COMPETENCE_MATRIX: CompetenceEntry[] = [
  {
    id: 'zq-a-grundbegriffe',
    profile: 'zq', area: 'Modul A: KI-Grundbegriffe und Arbeitswelt',
    learningGoal: 'KI-Begriffe in einer Arbeitswelt-Situation zuordnen und erklären',
    source: 'ZQ-Rechtsvorschrift § 3 Abs. 1–2',
    prerequisites: [], lessonIds: ['landkarte'],
    examForms: ['schriftlich 60 Min. (Modul A)'], coverage: 'ergaenzend', lastReview: '2026-12-20',
  },
  {
    id: 'zq-b-chancen-ethik',
    profile: 'zq', area: 'Modul B: Chancen, Herausforderungen und Ethik',
    learningGoal: 'Chancen und Risiken eines KI-Einsatzes mit Beispiel belegen und abwägen',
    source: 'ZQ-Rechtsvorschrift § 3 Abs. 3',
    prerequisites: ['zq-a-grundbegriffe'], lessonIds: [], caseIds: ['zq-b-chancen-ethik'],
    examForms: ['schriftlich 60 Min. (Modul B)'], coverage: 'ergaenzend', lastReview: '2026-12-21',
  },
  {
    id: 'zq-c-daten',
    profile: 'zq', area: 'Modul C: Umgang mit Daten',
    learningGoal: 'Datenquellen, Verfügbarkeit und Bereinigungsschritte benennen und begründen',
    source: 'ZQ-Rechtsvorschrift § 3 Abs. 4',
    prerequisites: [], lessonIds: ['statistik-grundlagen', 'csv-preprocessing'],
    examForms: ['schriftlich 60 Min. (Modul C)'], coverage: 'kursbezogen belegt', lastReview: '2026-12-20',
  },
  {
    id: 'zq-d-datenanalyse-ml',
    profile: 'zq', area: 'Modul D: Datenanalyse und ML',
    learningGoal: 'Problem → Daten → Verfahren → interpretiertes Ergebnis nachvollziehen',
    source: 'ZQ-Rechtsvorschrift § 3 Abs. 5',
    prerequisites: ['zq-c-daten'], lessonIds: ['skalierung-knn', 'metriken-fehlerkosten'],
    examForms: ['schriftlich 60 Min. (Modul D)'], coverage: 'kursbezogen belegt', lastReview: '2026-12-20',
  },
  {
    id: 'dqr5-metriken-kosten',
    profile: 'dqr5', area: '§ 4 datenbasierte KI',
    learningGoal: 'Precision/Recall/F1 aus TP/FP/FN berechnen und Fehlerkosten vergleichen',
    source: 'Rechtsvorschrift DQR 5, §§ 4–8',
    prerequisites: ['zq-d-datenanalyse-ml'], lessonIds: ['metriken-fehlerkosten'],
    examForms: ['KI-Grundlagen', 'KI-Vertiefung'], coverage: 'belegt', lastReview: '2026-12-20',
  },
  {
    id: 'dqr5-modellwahl',
    profile: 'dqr5', area: '§ 4 datenbasierte KI',
    learningGoal: 'Modellwahl für einen Pilotbetrieb begründen (Datenqualität, Grenzen, Metriken)',
    source: 'Rechtsvorschrift DQR 5, §§ 4–8',
    prerequisites: ['dqr5-metriken-kosten'], lessonIds: ['pruning-ensembles'],
    examForms: ['KI-Vertiefung', 'Verteidigung/Fachgespräch'], coverage: 'ergaenzend', lastReview: '2026-12-20',
  },
  {
    id: 'dqr5-recht-oekonomie',
    profile: 'dqr5', area: '§§ 6–7 Recht und Ökonomie',
    learningGoal: 'Rechtliche und wirtschaftliche Abwägungen in einem Fall nennen und gewichten',
    source: 'Rechtsvorschrift DQR 5, §§ 6–7',
    prerequisites: [], lessonIds: [], caseIds: ['dqr5-recht-oekonomie'],
    examForms: ['KI-Vertiefung'], coverage: 'ergaenzend', lastReview: '2026-12-21',
  },
  {
    id: 'dqr5-projekt',
    profile: 'dqr5', area: '§ 5 Veränderungsprozesse und Projekte',
    learningGoal: 'Pilotkriterien, Verantwortung und Abnahme für ein KI-Vorhaben formulieren',
    source: 'Rechtsvorschrift DQR 5, § 5',
    prerequisites: ['dqr5-modellwahl'], lessonIds: ['sdlc-iso25010'],
    examForms: ['Verteidigung/Fachgespräch'], coverage: 'ergaenzend', lastReview: '2026-12-20',
  },
  {
    id: 'dqr6-rag-evaluation',
    profile: 'dqr6', area: '§ 4 datenbasierte KI',
    learningGoal: 'Suche (P@k/R@k) und Antworttreue (Faithfulness) getrennt messen und auswerten',
    source: 'Rechtsvorschrift DQR 6, §§ 4–9 (Kursstoff: RAG)',
    prerequisites: ['dqr5-metriken-kosten'], lessonIds: ['rag-llm-evaluation', 'bi-cross-encoder-rag'],
    examForms: ['KI-Vertiefung', 'Situationsklausur 240 Min.'], coverage: 'belegt', lastReview: '2026-12-20',
  },
  {
    id: 'dqr6-transfer-fuehrung',
    profile: 'dqr6', area: '§§ 5, 8 Projekte und Führung',
    learningGoal: 'Mehrstufigen Transfer mit Rollen, Budget, Pilot und Kommunikation planen und verteidigen',
    source: 'Rechtsvorschrift DQR 6, §§ 5, 8',
    prerequisites: ['dqr5-projekt'], lessonIds: [], caseIds: ['dqr6-transfer-budget'],
    examForms: ['Situationsklausur 240 Min.', 'Transferarbeit/Präsentation'], coverage: 'ergaenzend', lastReview: '2026-12-21',
  },
  {
    id: 'dqr6-transformer',
    profile: 'dqr6', area: '§ 4 datenbasierte KI',
    learningGoal: 'Attention, Maske und ViT-Tokenzahl rechnen und interpretieren',
    source: 'Rechtsvorschrift DQR 6, §§ 4–9 (Kursstoff: Transformer)',
    prerequisites: [], lessonIds: ['transformer-vit', 'transformer-vertieft'],
    examForms: ['KI-Vertiefung'], coverage: 'belegt', lastReview: '2026-12-20',
  },
];
