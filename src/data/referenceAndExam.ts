import type {
  ExamCase,
  FormulaItem,
  GlossaryItem,
  PythonExample,
  PythonExercise,
} from '../types/learning';
import {
  EXPANSION_EXAM_CASES,
  EXPANSION_FORMULAS,
  EXPANSION_GLOSSARY,
  EXPANSION_PYTHON_EXERCISES,
} from './courseExpansionReference';
import { EXTRA_EXAM_CASES } from './examQuestionsExtra';

export const IHK_PAGE_URL =
  'https://www.ihk.de/stuttgart/bildung-schulung-pruefung/weiterbildung/fortbildungspruefungen-channel/it-professionals-1-channel/bachelor-professional-in-ki-6451674';
export const IHK_PDF_URL =
  'https://www.ihk.de/blueprint/servlet/resource/blob/6451794/49a4be3ef572e3c47c19b0f3dd72a144/rechtsvorschrift-bachelor-ki-barrierefrei-data.pdf';

export interface IhkAreaCoverage {
  paragraph: string;
  title: string;
  coverage: 'stark' | 'teilweise' | 'offen';
  coverageLabel: string;
  note: string;
}

export const IHK_AREAS: IhkAreaCoverage[] = [
  {
    paragraph: '§ 4',
    title: 'Implementierung und Anwendung datenbasierter KI-Modelle',
    coverage: 'stark',
    coverageLabel: 'Am stärksten abgedeckt',
    note: 'Kern der belegten Kursmaterialien D5-01 bis D5-07 und D6-01 bis D6-05 (Metriken, PCA, Regression, Zeitreihen, CNN, Autoencoder, Embeddings, Transformer, LoRA, RAG-Evaluation).',
  },
  {
    paragraph: '§ 5',
    title: 'Veränderungsprozesse und Projekte',
    coverage: 'teilweise',
    coverageLabel: 'Teilweise Berührungspunkte',
    note: 'Berührungspunkte über Softwaretesten (D5-07), Pilot-Abnahmekriterien, Prozesskennzahlen und Betriebsüberwachung (Konzeptentwurf D6-06). Nicht vollständig abgedeckt.',
  },
  {
    paragraph: '§ 6',
    title: 'Rechtliche Grundlagen',
    coverage: 'teilweise',
    coverageLabel: 'Nur Grundbegriffe / fiktive Fälle',
    note: 'Nur allgemeine Orientierung zu Datensparsamkeit, Zugriff, Löschfristen und Abnahme in eigenen Übungsfällen. Keine Rechtsberatung und keine vollständige Stoffabdeckung.',
  },
  {
    paragraph: '§ 7',
    title: 'Ökonomische Aspekte',
    coverage: 'teilweise',
    coverageLabel: 'Über Fehlerkosten & Methodenwahl',
    note: 'Fehlerkosten-Abwägung (FN vs. FP), Kosten/Latenz-Vergleich (Prompting vs. RAG vs. LoRA) in den DQR-6-Betriebsfällen. Allgemeine BWL-Anteile fehlen.',
  },
  {
    paragraph: '§ 8',
    title: 'Mitarbeitendenführung und Personalmanagement',
    coverage: 'offen',
    coverageLabel: 'Kaum belegt',
    note: 'Nur als reflektierte Teilfrage zur Einführung im Team im DQR-6-Übungsfall angerissen – durch das technische Kurspaket nicht belegt.',
  },
  {
    paragraph: '§ 9',
    title: 'Zukunftskompetenzen',
    coverage: 'offen',
    coverageLabel: 'Kaum belegt',
    note: 'Durch das bereitgestellte technische Kursmaterial nicht gezielt abgedeckt – bitte separat mit eigenen Kursunterlagen vorbereiten.',
  },
];

export const IHK_FORMAT_INFO = [
  { label: 'Schriftlich KI-Grundlagen', detail: '60 Minuten (§ 3 Abs. 5, Stuttgarter Rechtsvorschrift)' },
  { label: 'Schriftlich KI-Vertiefung', detail: '120 Minuten (§ 3 Abs. 5)' },
  { label: 'Betriebliche Situationsklausur', detail: '240 Minuten über mehrere Handlungsbereiche (§ 3 Abs. 6)' },
  { label: 'Transferarbeit, Präsentation & Fachgespräch', detail: 'Eigene betriebliche Problemstellung (§ 3 Abs. 8 & 13)' },
];

export const EXAM_CASES: ExamCase[] = [
  {
    id: 'rag-kundenservice-dqr6',
    title: 'Dokumentensuche im Kundenservice: RAG messen, Kosten abwägen & entscheiden',
    stage: 'dqr6',
    level: 'profi',
    sourceIds: ['D6-05', 'D6-04', 'D5-02'],
    sourceLabel: 'Selbst erstellter DQR-6-Betriebsfall (fiktive Daten; keine Originalprüfung).',
    ihkAreas: ['§ 4 KI und Daten', '§ 5 Projekte & Pilot', '§ 6 Datenschutz', '§ 7 Ökonomie'],
    labId: 'rag-werkbank',
    context:
      'Ein fiktiver mittelständischer Maschinenbauer nutzt eine interne Dokumentensuche für Wartungshandbücher (200 Rückfragen pro Monat). Für eine Testfrage enthält das Gold-Set die drei relevanten Handbuch-Abschnitte {A, C, F}. System V1 liefert Top 4 = [B, C, A, D]. In der generierten Antwort stehen 4 überprüfbare Aussagen, davon sind 3 im gelieferten Kontext belegt. Im Betrieb verursacht eine falsch beratene Wartung (Halluzination/fehlende Quelle) 60 € Nacharbeitskosten; eine manuelle Rückfrage bei unsicherer Antwort kostet 10 €. System V1 erzeugt pro Monat 12 fehlerhafte Antworten und 20 manuelle Rückfragen. Ein verbessertes Hybrid-RAG-System V2 (mit BM25 für Teilenummern + striktem Quellen-Prompt) erzeugt 4 fehlerhafte Antworten und 35 manuelle Rückfragen.',
    hint: 'Trenne zuerst Suchmetriken (P@4, R@4, RR gegen Gold={A,C,F}) von Faithfulness (belegte Aussagen). Rechne anschließend die monatlichen Fehlerkosten von V1 und V2 getrennt aus.',
    tasks: [
      {
        question: 'System V1: Berechne Precision@4 für Top 4 = [B, C, A, D] als Dezimalzahl.',
        answer: 0.5,
        unit: '',
        tolerance: 0.005,
        explanation: 'Unter den ersten 4 Treffern sind C und A relevant (2 von 4): Precision@4 = 2 / 4 = 0,50.',
        errorType: 'rag-evaluation',
        diagnostics: [
          { wrongValue: 0.667, message: '0,667 ist Recall@4 (2/3). Precision@4 teilt durch k = 4.' },
        ],
      },
      {
        question: 'System V1: Berechne Recall@4 (auf drei Nachkommastellen).',
        answer: 0.667,
        unit: '',
        tolerance: 0.004,
        explanation: '2 der 3 relevanten Gold-Dokumente {A, C, F} wurden gefunden: Recall@4 = 2 / 3 ≈ 0,667.',
        errorType: 'rag-evaluation',
        diagnostics: [
          { wrongValue: 0.5, message: '0,50 ist Precision@4. Für Recall@4 teilst du durch |Gold| = 3.' },
        ],
      },
      {
        question: 'System V1: Berechne den Reciprocal Rank (RR).',
        answer: 0.5,
        unit: '',
        tolerance: 0.005,
        explanation: 'Der erste relevante Treffer (C) steht auf Position 2 → RR = 1 / 2 = 0,50.',
        errorType: 'rag-evaluation',
      },
      {
        question: 'System V1: Berechne Faithfulness der Antwort als Dezimalzahl (3 von 4 Aussagen belegt).',
        answer: 0.75,
        unit: '',
        tolerance: 0.005,
        explanation: '3 belegte von 4 überprüfbaren Aussagen → Faithfulness = 3 / 4 = 0,75.',
        errorType: 'rag-evaluation',
      },
      {
        question: 'Monatliche Fehlerkosten von System V1 in Euro (12 Fehler × 60 € + 20 Rückfragen × 10 €).',
        answer: 920,
        unit: '€',
        tolerance: 0.5,
        explanation: '12 · 60 € + 20 · 10 € = 720 € + 200 € = 920 € pro Monat.',
        errorType: 'fehlerkosten-gewichtung',
      },
      {
        question: 'Monatliche Fehlerkosten von Hybrid-RAG V2 in Euro (4 Fehler × 60 € + 35 Rückfragen × 10 €).',
        answer: 590,
        unit: '€',
        tolerance: 0.5,
        explanation: '4 · 60 € + 35 · 10 € = 240 € + 350 € = 590 € pro Monat (Ersparnis: 330 €/Monat).',
        errorType: 'fehlerkosten-gewichtung',
      },
    ],
    transfer:
      'V2 spart 330 € pro Monat (3.960 €/Jahr), obwohl mehr manuelle Rückfragen entstehen. Entscheidend: Suche und Antwort wurden getrennt diagnostiziert, bevor ein teures LoRA-Training erwogen wurde.',
    reasoning: [
      {
        title: '1. Diagnose & Methodenwahl begründen (RAG vs. LoRA)',
        ihkRef: '§ 4 KI & Daten · § 7 Ökonomie',
        prompt:
          'Begründe in 4–6 Sätzen: Sollte das Team zuerst Hybrid-RAG (V2) einführen oder ein LoRA-Fine-Tuning auf den Handbüchern trainieren? Beziehe dich auf Suchmetriken, Faithfulness, Fehlerkosten und Aktualität.',
        checklist: [
          'Suche und Antwort getrennt benannt: Sowohl Retrieval (F fehlt in Top 4, P@4 = 0,50) als auch Faithfulness (0,75) haben Luft nach oben.',
          'Kostenvergleich konkret belegt: V2 senkt Fehlerkosten von 920 € auf 590 €/Monat (−330 €/Monat bzw. −3.960 €/Jahr).',
          'Warum Hybrid-RAG vor LoRA: Handbücher und Teilenummern ändern sich regelmäßig; LoRA speichert Wissen nicht zuverlässig aktuell und liefert keine direkten Quellenbelege.',
          'Lexikalische Ergänzung (BM25) begründet: Hilft gezielt bei exakten Maschinen- und Teilenummern.',
          'Grenze benannt: Ein Kontextbeleg (Faithfulness) schützt nur, wenn das hinterlegte Handbuch selbst aktuell ist.',
        ],
        alternative:
          'Ein kleiner LoRA-Adapter kann vertretbar sein, wenn nachgelagert ein sehr strenges, wiederkehrendes Ausgabeformat (z. B. feste Prüfprotokoll-Struktur) verlangt wird – aber als Ergänzung zu RAG, nicht als Ersatz für die Dokumentensuche.',
        followUps: [
          {
            question:
              'Fachgespräch: Ein Kollege schlägt vor, alle Bewertungen künftig nur noch durch einen LLM-Judge laufen zu lassen, um Zeit zu sparen. Wie antwortest du?',
            direction:
              'Ein LLM-Judge kann als skalierbares Hilfsmittel dienen, hat aber selbst Bias und Fehler. Er muss auf einem menschlich kuratierten Gold-Set mit klaren Bewertungsregeln gegengeprüft werden; bei Abweichungen nicht blind übernehmen.',
          },
          {
            question:
              'Fachgespräch: Nach 3 Monaten steigt die Zahl der manuellen Rückfragen plötzlich stark an. Wie gehst du strukturiert vor?',
            direction:
              'Prüfen, ob neue Maschinentypen oder neue PDF-Vorlagen im Bestand sind (Eingabedrift / PDF-Extraktionsfehler bei Tabellen), Stichprobe manuell labeln, Gold-Set erweitern und Suche vs. Antwort erneut getrennt messen.',
          },
        ],
      },
      {
        title: '2. Pilotbetrieb, Datenschutz & menschliche Aufsicht',
        ihkRef: '§ 5 Projekte · § 6 Recht',
        prompt:
          'Formuliere ein messbares Abnahmekriterium für einen 4-wöchigen Pilotbetrieb und benenne zwei Datenschutz-/Sicherheitsmaßnahmen für Kunden-Tickets.',
        checklist: [
          'Messbares Ziel vorab definiert (z. B. monatliche Fehlerkosten ≤ 650 €, Faithfulness ≥ 0,90 auf einem getrennten Test-Gold-Set).',
          'Entwicklungs- und Evaluationsbeispiele strikt getrennt gehalten.',
          'Datensparsamkeit: Personenbezogene Kundendaten aus Service-Tickets vor der Indexierung entfernen oder pseudonymisieren.',
          'Zugriffskontrolle & Quellenpflicht: Antwort zeigt immer Dokumentname + Seitenzahl, kritische Sicherheitsanweisungen bleiben unter menschlicher Prüfung.',
        ],
      },
    ],
    sources: [
      { label: 'IHK Region Stuttgart: Besondere Rechtsvorschrift §§ 3–9 (PDF)', url: IHK_PDF_URL },
      { label: 'IHK-Prüfungsseite: Bachelor Professional in KI und ML', url: IHK_PAGE_URL },
    ],
  },
  {
    id: 'rag-reranker-entscheidung-dqr6',
    title: 'On-Premise Wissenssuche: Bi-Encoder, Cross-Encoder Reranker & LoRA abwägen',
    stage: 'dqr6',
    level: 'profi',
    sourceIds: ['D6-05', 'D6-04', 'D6-03'],
    sourceLabel: 'Selbst erstellter DQR-6-Betriebsfall auf Basis der gelesenen Kurs-Handreichungen (fiktive Zahlen; keine Originalprüfung).',
    provenance: {
      repo: 'DQR6_Material',
      paths: [
        'M7_Langgraph/LanggraphRAG/Handreichung/handreichung-retrieval-teil-b-cross-encoder.md',
        'M7_Langgraph/LanggraphRAG/Handreichung/handreichung-retrieval-teil-c-gegenueberstellung.md',
        'M3_LoRA_Training/Didaktisches_Feinkonzept_LoRA.md',
        'M4_LLMEvaluation/M4-Evaluation-Modulkonzept-v0.2.md',
        'M2a_Transformer/Dokumente/Bachelor14November/Gruppenarbeitsphase/Arbeitsblatt_B_Loss.md',
      ],
      ihkStatus: 'Übungsfall zu § 4 (RAG/LoRA/Evaluation), § 6 (On-Premise Datenschutz) und § 7 (Latenz-/Kostenabwägung). Keine Originalprüfung.',
      ownPracticeNote: 'Vollständig fiktiver Industriefall mit eigenen Latenz-, Metrik- und Loss-Berechnungen.',
    },
    ihkAreas: ['§ 4 KI und Daten', '§ 6 Datenschutz', '§ 7 Ökonomie'],
    labId: 'rag-werkbank',
    context:
      'Ein fiktiver Anlagenbauer betreibt eine interne Suchhilfe über 40.000 vertrauliche Prüf- und Wartungsabschnitte (streng On-Premise wegen Geheimhaltung; Latenz-Budget für das Retrieval: maximal 150 ms). Variante A nutzt nur einen Bi-Encoder (6 ms Anfrage-Embedding + 4 ms ANN-Suche = 10 ms) und erreicht in den Top-5 im Schnitt 2 relevante Treffer (Recall@40 liegt bei 90 %). Variante B ergänzt einen Cross-Encoder-Reranker (2 ms pro Kandidaten-Paar), der die Top-k Kandidaten neu ordnet und in den Top-5 im Schnitt 4 relevante Treffer liefert. Option C schlägt vor, alle 40.000 Abschnitte ohne Suche per LoRA-Adapter in ein lokales 8B-Modell zu trainieren. Zudem wird für einen Antwort-Check die Wahrscheinlichkeit des wahren nächsten Tokens mit p = 0,10 protokolliert.',
    hint: 'Rechne zuerst die Retrieval-Latenz für k = 40 und k = 100 (10 ms + k · 2 ms), vergleiche Precision@5 von Variante A und B und prüfe L = −ln(0,10).',
    tasks: [
      {
        question: 'Variante B mit k = 40 Kandidaten: Berechne die gesamte Retrieval-Latenz in Millisekunden (10 ms Stufe 1 + 40 · 2 ms).',
        answer: 90,
        unit: 'ms',
        tolerance: 0.5,
        explanation: '10 ms (Bi-Encoder + ANN) + 40 · 2 ms (Cross-Encoder) = 90 ms (liegt deutlich unter dem 150-ms-Limit).',
        errorType: 'bi-cross-encoder',
        diagnostics: [
          { wrongValue: 80, message: '80 ms ist nur die Reranker-Zeit (40 · 2 ms). Addiere die 10 ms aus Stufe 1.' },
        ],
      },
      {
        question: 'Was passiert, wenn k auf 100 Kandidaten erhöht wird? Berechne die neue Retrieval-Latenz in ms.',
        answer: 210,
        unit: 'ms',
        tolerance: 0.5,
        explanation: '10 ms + 100 · 2 ms = 210 ms → überschreitet das 150-ms-Budget um 60 ms!',
        errorType: 'bi-cross-encoder',
      },
      {
        question: 'Variante A (nur Bi-Encoder): Berechne Precision@5 bei 2 relevanten Treffern in Top-5 als Dezimalzahl.',
        answer: 0.4,
        unit: '',
        tolerance: 0.005,
        explanation: 'Precision@5 = 2 / 5 = 0,40 (40 %).',
        errorType: 'rag-evaluation',
      },
      {
        question: 'Variante B (Two-Stage mit Reranker): Berechne Precision@5 bei 4 relevanten Treffern in Top-5 als Dezimalzahl.',
        answer: 0.8,
        unit: '',
        tolerance: 0.005,
        explanation: 'Precision@5 = 4 / 5 = 0,80 (80 % – Verdopplung der Präzision im LLM-Kontext).',
        errorType: 'rag-evaluation',
      },
      {
        question: 'Diagnose-Kontrolle (Next-Token-Loss): Berechne Lₜ = −ln(0,10) auf zwei Nachkommastellen.',
        answer: 2.3,
        unit: '',
        tolerance: 0.02,
        explanation: '−ln(0,10) = ln(10) ≈ 2,3026 ≈ 2,30.',
        errorType: 'cross-entropy-loss',
        diagnostics: [
          { wrongValue: 1, message: '1 ist −log₁₀(0,10). Nutze den natürlichen Logarithmus ln: −ln(0,10) ≈ 2,30!' },
        ],
      },
    ],
    transfer:
      'Two-Stage-RAG mit k = 40 verdoppelt Precision@5 (0,40 → 0,80) bei 90 ms Latenz (unter 150 ms SLA). Der Cross-Encoder bleibt zudem frei austauschbar ohne Neu-Indexierung der 40.000 Chunks.',
    reasoning: [
      {
        title: '1. Architekturentscheidung (Variante A, B mit k=40/100 oder Option C LoRA)',
        ihkRef: '§ 4 KI & Daten · § 6 Datenschutz · § 7 Ökonomie',
        prompt:
          'Begründe in 5–6 Sätzen deine Empfehlung unter Berücksichtigung von Recall/Precision, Latenz-Budget (150 ms), Index-Lock-in, Geheimhaltung (On-Premise) und der Grenze von LoRA.',
        checklist: [
          'Klare Entscheidung für Variante B mit k = 40: erfüllt 150-ms-Grenze (90 ms) und verdoppelt Precision@5 von 0,40 auf 0,80.',
          'k = 100 sauber verworfen: 210 ms verletzt das Latenz-Budget, obwohl Recall@40 bereits bei 90 % liegt.',
          'Option C (LoRA als Wissensspeicher) fachlich abgelehnt: LoRA ändert Stil/Format (auch On-Premise sinnvoll), ersetzt aber keinen verlässlichen, aktuellen, belegbaren Dokumentenbestand.',
          'Betrieblicher Vorteil genannt: Cross-Encoder ist ohne Neu-Indexierung austauschbar (kein Index-Lock-in wie beim Bi-Encoder-Wechsel).',
          'Datenschutz/On-Premise berücksichtigt: Kompaktes lokales Reranker-Modell (~118M) läuft problemlos im eigenen Rechenzentrum ohne Cloud-Abfluss.',
        ],
        alternative:
          'Falls ein noch größeres Dokumenten-Volumen mit strengerer Latenzgrenze entsteht, kann Late Interaction (ColBERT mit vorberechneten Token-Vektoren und MaxSim) als Mittelweg geprüft werden.',
        followUps: [
          {
            question:
              'Fachgespräch: Ein Prüfer fragt, ob ein Abschnitt mit der Aussage „Nein, dieses Ventil darf nicht über 6 bar betrieben werden“ vom Reranker abgewertet werden sollte, weil er verneint.',
            direction:
              'Nein! Relevanz ≠ Zustimmung. Gerade eine klare sicherheitskritische Verneinung beantwortet die Frage direkt und muss auf Rang 1 landen.',
          },
          {
            question:
              'Fachgespräch: Woran erkennst du im Betrieb nach Betreiber-Grundsatz „Erst beobachten, dann benennen“, ob eher der Bi-Encoder (Stufe 1) oder der Reranker (Stufe 2) das Problem ist?',
            direction:
              'Miss Recall@40 (Stufe 1) und Precision@5/MRR (Stufe 2) getrennt auf einem Gold-Set: Fehlt das richtige Dokument schon in den Top-40, liegt es am Bi-Encoder/Chunking; ist es in Top-40, landet aber nicht in Top-5, liegt es am Cross-Encoder.',
          },
        ],
      },
    ],
    sources: [
      { label: 'IHK Region Stuttgart: Besondere Rechtsvorschrift §§ 3–9 (PDF)', url: IHK_PDF_URL },
    ],
  },
  {
    id: 'defekt-entscheidung',
    title: 'Defekte in der Fertigung: Modellwahl mit Fehlerkosten & Pilotbetrieb',
    stage: 'dqr6',
    level: 'profi',
    sourceIds: ['D5-02', 'D5-07'],
    sourceLabel: 'Selbst erstellte DQR-6-Übung, angelehnt an die Handlungsbereiche §§ 4–8; keine Originalprüfung.',
    ihkAreas: ['§ 4 KI und Daten', '§ 5 Projekte', '§ 6 Datenschutz', '§ 7 Ökonomie', '§ 8 Führung'],
    labId: 'metrik-kosten',
    context:
      'Ein fiktiver Betrieb prüft 100 Bauteile: 20 sind defekt (Positivklasse), 80 sind intakt. Modell A erkennt 15 Defekte und meldet 10 intakte Teile fälschlich als defekt. Modell B erkennt 18 Defekte und meldet 20 intakte Teile fälschlich als defekt. Ein übersehener Defekt (FN) kostet 200 €, ein Fehlalarm (FP) kostet 20 €.',
    hint: 'FN = 20 − TP, TN = 80 − FP. Fehlerkosten = FN · 200 € + FP · 20 €.',
    tasks: [
      {
        question: 'Modell A: Anzahl übersehener Defekte (FN)?',
        answer: 5,
        unit: 'Stück',
        explanation: '20 tatsächlich defekte Teile − 15 erkannte = 5 FN.',
        errorType: 'precision-recall-verwechselt',
      },
      {
        question: 'Modell A: Recall in Prozent?',
        answer: 75,
        unit: '%',
        explanation: '15 / 20 = 0,75 = 75 %.',
        errorType: 'precision-recall-verwechselt',
      },
      {
        question: 'Modell A: Accuracy in Prozent?',
        answer: 85,
        unit: '%',
        explanation: 'TN = 80 − 10 = 70. Accuracy = (15 + 70) / 100 = 85 %.',
        errorType: 'precision-recall-verwechselt',
      },
      {
        question: 'Modell A: Fehlerkosten in Euro?',
        answer: 1200,
        unit: '€',
        explanation: '5 · 200 € + 10 · 20 € = 1.000 € + 200 € = 1.200 €.',
        errorType: 'fehlerkosten-gewichtung',
      },
      {
        question: 'Modell B: Anzahl übersehener Defekte (FN)?',
        answer: 2,
        unit: 'Stück',
        explanation: '20 − 18 = 2 FN.',
        errorType: 'precision-recall-verwechselt',
      },
      {
        question: 'Modell B: Recall in Prozent?',
        answer: 90,
        unit: '%',
        explanation: '18 / 20 = 90 %.',
        errorType: 'precision-recall-verwechselt',
      },
      {
        question: 'Modell B: Accuracy in Prozent?',
        answer: 78,
        unit: '%',
        explanation: 'TN = 80 − 20 = 60. Accuracy = (18 + 60) / 100 = 78 %.',
        errorType: 'precision-recall-verwechselt',
      },
      {
        question: 'Modell B: Fehlerkosten in Euro?',
        answer: 800,
        unit: '€',
        explanation: '2 · 200 € + 20 · 20 € = 400 € + 400 € = 800 €.',
        errorType: 'fehlerkosten-gewichtung',
      },
    ],
    transfer:
      'Modell B spart 400 € je 100 Teile (800 € statt 1.200 €), obwohl seine Accuracy niedriger ist (78 % vs. 85 %). Das 10:1-Kostenverhältnis zwischen FN und FP gibt den Ausschlag.',
    reasoning: [
      {
        title: '1. Modellwahl & Kippe-Punkt begründen',
        ihkRef: '§ 4 KI & Daten · § 7 Ökonomie',
        prompt:
          'Welches Modell empfiehlst du für die 100 Teile, warum schlägt es das Modell mit höherer Accuracy, und ab welchem FP-Kostensatz kippt die Entscheidung?',
        checklist: [
          'Fehlerkosten direkt verglichen: A = 1.200 €, B = 800 € (Vorteil 400 € für B).',
          'Zielkonflikt benannt: B spart 3 FN (600 €), erzeugt aber 10 zusätzliche FP (200 €).',
          'Kippe-Punkt berechnet: Ab FP-Kosten > 60 € (10 · 60 € = 600 €) wird Modell A günstiger.',
          'Accuracy-Falle erklärt: Bei 20 % Defektanteil ist reine Accuracy irreführend.',
        ],
        alternative:
          'Modell A kann vertretbar sein, wenn die Nachprüfung der 10 zusätzlichen Fehlalarme Engpässe an der Prüfstation erzeugt oder teurer als 60 €/Fall wird.',
        followUps: [
          {
            question: 'Fachgespräch: Ein Fehlalarm kostet plötzlich 80 € statt 20 €. Welches Modell wählst du jetzt?',
            direction: 'A kostet 5·200 + 10·80 = 1.800 €, B kostet 2·200 + 20·80 = 2.000 € → Jetzt ist Modell A um 200 € günstiger.',
          },
        ],
      },
      {
        title: '2. Datensparsamkeit, Pilot & Team-Einführung',
        ihkRef: '§ 5 Projekte · § 6 Recht · § 8 Führung',
        prompt:
          'Skizziere knapp: Welche Kameradaten werden gespeichert, wie begrenzt du den Pilot und wie bindest du die Prüf-Mitarbeitenden ein?',
        checklist: [
          'Nur Bauteilbilder ohne erkennbare Mitarbeitende speichern, Zugriff rollenbasiert begrenzen, Löschfrist definieren.',
          'Pilot auf feste Stückzahl/Dauer begrenzen (z. B. 200 Teile, 4 Wochen) mit vorab vereinbartem Abnahmekriterium (Recall & Fehlerkosten).',
          'Pilot-Prüfdaten nicht gleichzeitig zum Nachtrainieren verwenden.',
          'Team früh einbeziehen, Zuständigkeit für Nachprüfung markierter Teile klären und Rückmeldekanal für Fehlalarme schaffen.',
        ],
      },
    ],
    sources: [
      { label: 'IHK-Rechtsvorschrift § 4–§ 8 (PDF)', url: IHK_PDF_URL + '#page=5' },
    ],
  },
  {
    id: 'dqr5-metrik-fall',
    title: 'Störungsüberwachung: Metriken & Fehlerkosten (DQR 5)',
    stage: 'dqr5',
    level: 'fortgeschritten',
    sourceIds: ['D5-02'],
    sourceLabel: 'Selbst erstellte DQR-5-Rechenübung zu D5-02.',
    ihkAreas: ['§ 4 KI und Daten'],
    labId: 'metrik-kosten',
    context:
      'Ein Überwachungsmodell prüft 100 Anlagenzyklen: TP = 18, FP = 6, FN = 2, TN = 74. Eine übersehene Störung (FN) kostet 50 €, eine falsche Warnung (FP) 5 €.',
    hint: 'Zeichne zuerst die 2×2-Tabelle und prüfe jeweils die Zeilensumme (Recall) bzw. Spaltensumme (Precision).',
    tasks: [
      {
        question: 'Berechne Precision als Dezimalzahl (z. B. 0,75).',
        answer: 0.75,
        unit: '',
        tolerance: 0.005,
        explanation: '18 / (18 + 6) = 18 / 24 = 0,75.',
        errorType: 'precision-recall-verwechselt',
      },
      {
        question: 'Berechne Recall als Dezimalzahl (z. B. 0,90).',
        answer: 0.9,
        unit: '',
        tolerance: 0.005,
        explanation: '18 / (18 + 2) = 18 / 20 = 0,90.',
        errorType: 'precision-recall-verwechselt',
      },
      {
        question: 'Berechne den F1-Score auf vier Nachkommastellen.',
        answer: 0.8182,
        unit: '',
        tolerance: 0.002,
        explanation: 'F1 = 2·18 / (36 + 6 + 2) = 36 / 44 ≈ 0,8182.',
        errorType: 'precision-recall-verwechselt',
      },
      {
        question: 'Berechne die gesamten Fehlerkosten in Euro.',
        answer: 130,
        unit: '€',
        tolerance: 0.5,
        explanation: '2 · 50 € + 6 · 5 € = 100 € + 30 € = 130 €.',
        errorType: 'fehlerkosten-gewichtung',
      },
    ],
    transfer:
      'Wenn Störungen zehnmal teurer sind als Fehlalarme, lohnt ein hoher Recall (90 %) auch bei 6 Fehlalarmen.',
  },
  {
    id: 'dqr5-cnn-pca-fall',
    title: 'Kompaktfall: PCA-Varianz, Regression & CNN-Form (DQR 5)',
    stage: 'dqr5',
    level: 'profi',
    sourceIds: ['D5-03', 'D5-04', 'D5-06'],
    sourceLabel: 'Selbst erstellte DQR-5-Rechenübung zu D5-03, D5-04 und D5-06.',
    ihkAreas: ['§ 4 KI und Daten'],
    labId: 'pca-cnn-ts',
    context:
      'Drei kompakte Prüfungsrechnungen aus dem DQR-5-Stoff: (1) PCA mit Eigenwerten [6, 3, 1], (2) Regression mit Istwerten [10, 14, 18] und Vorhersagen [12, 14, 17], (3) CNN-Schicht auf 28×28 mit Kernel 3×3, Padding 1, Stride 2 sowie 103 Trainingsbeispielen bei Batchgröße 16 (ohne drop_last).',
    hint: 'Achte bei R² auf die Basislinie SST = 32 und bei der CNN-Formel auf „+ 1“ nach floor(...).',
    tasks: [
      {
        question: 'PCA: Erklärte Varianz der ersten 2 Komponenten in Prozent?',
        answer: 90,
        unit: '%',
        tolerance: 0.1,
        explanation: '(6 + 3) / (6 + 3 + 1) = 9 / 10 = 90 %.',
        errorType: 'pca-varianz',
      },
      {
        question: 'Regression: Berechne R² auf mindestens drei Nachkommastellen.',
        answer: 0.84375,
        unit: '',
        tolerance: 0.005,
        explanation: 'SSE = 4 + 0 + 1 = 5, SST = 16 + 0 + 16 = 32 → R² = 1 − 5/32 = 0,84375.',
        errorType: 'regression-residuum',
      },
      {
        question: 'CNN: Ausgabe-Höhe bei 28×28, K=3, P=1, S=2?',
        answer: 14,
        unit: '',
        tolerance: 0.01,
        explanation: 'floor((28 + 2·1 − 3) / 2) + 1 = floor(27/2) + 1 = 14.',
        errorType: 'cnn-dimension',
      },
      {
        question: 'PyTorch DataLoader: Anzahl Batches bei 103 Beispielen und Batchgröße 16 (ohne drop_last)?',
        answer: 7,
        unit: 'Batches',
        tolerance: 0.01,
        explanation: '6 volle Batches (96 Beispiele) + 1 Restbatch (7 Beispiele) = 7 Batches.',
        errorType: 'cnn-dimension',
      },
    ],
    transfer:
      'Alle vier Grundrechnungen lassen sich in wenigen Zeilen auf Papier lösen – übe die exakte Formel-Auswahl, damit im Zeitdruck kein Faktor fehlt.',
  },
  {
    // Einstiegsübung für ZQ Modul B (Chancen, Herausforderungen, Ethik) – bislang offen.
    // Stage 'dqr5' ist nur die interne Einstiegs-Einordnung; die Quelle ist die ZQ-Vorschrift.
    id: 'zq-b-chancen-ethik',
    title: 'ZQ Modul B: Chance oder Risiko? Eine KI-Idee im Team abwägen',
    stage: 'dqr5',
    level: 'anfaenger',
    sourceIds: ['ZQ-B'],
    sourceLabel: 'Selbst erstellte Einstiegsübung zu ZQ Modul B (§ 3 Abs. 3, fiktive Daten).',
    ihkAreas: ['ZQ Modul B: Chancen, Herausforderungen und Ethik'],
    labId: 'metrik-kosten',
    context:
      'Ein fiktives Auszubildenden-Team soll eine KI-Assistenz für die Terminvergabe vorschlagen: Die Assistenz schlägt automatisch Zeitfenster vor. 100 Vorschläge wurden geprüft: 82 waren passend, 18 nicht. Bei einem nicht passenden Vorschlag entstehen im Mittel 15 Minuten Nacharbeit; bei einem passenden Vorschlag spart die Assistenz 8 Minuten gegenüber der manuellen Vergabe.',
    hint: 'Rechne zuerst die Trefferquote und danach den Netto-Zeitgewinn über alle 100 Vorschläge.',
    tasks: [
      {
        question: 'Trefferquote der Vorschläge in Prozent?',
        answer: 82,
        unit: '%',
        tolerance: 0.1,
        explanation: '82 von 100 Vorschlägen waren passend: 82 / 100 = 82 %.',
        errorType: 'grundlagen-konzept',
      },
      {
        question: 'Netto-Zeitgewinn über 100 Vorschläge in Minuten? (positiv = Gewinn)',
        answer: 386,
        unit: 'Minuten',
        tolerance: 0.5,
        explanation: '82 · 8 − 18 · 15 = 656 − 270 = 386 Minuten.',
        errorType: 'fehlerkosten-gewichtung',
        diagnostics: [
          { wrongValue: 656, message: '656 ist nur der Gewinn der passenden Vorschläge. Ziehe die Nacharbeit der 18 Fehler ab.' },
        ],
      },
    ],
    transfer:
      'Eine positive Zeitbilanz allein reicht nicht: Wer entscheidet über falsche Vorschläge, und welche Fehler sind für Kundinnen und Kunden spürbar?',
    reasoning: [
      {
        title: 'Chance und Risiko benennen',
        prompt: 'Nenne eine konkrete Chance und ein konkretes Risiko der Termin-Assistentin – jeweils mit Bezug zu den Zahlen des Falls.',
        ihkRef: 'ZQ § 3 Abs. 3',
        checklist: ['Chance mit Zahl belegt', 'Risiko konkret (nicht „KI ist gefährlich”)', 'Betroffene Personen genannt'],
        alternative: 'Die Assistenz könnte auch nur als Vorschlag ohne automatische Buchung eingesetzt werden – dann bleibt die Entscheidung beim Menschen.',
        followUps: [
          { question: 'Was würdest du tun, wenn ein Vorschlag falsch wäre?', direction: 'Korrekturweg und Verantwortung benennen.' },
          { question: 'Wer prüft die Trefferquote regelmäßig?', direction: 'Kontrolle und Verantwortlichkeit statt Vertrauen.' },
        ],
      },
    ],
  },
  {
    // Einstiegsübung für DQR 5 §§ 6–7 (Recht und Ökonomie) – bislang offen.
    id: 'dqr5-recht-oekonomie',
    title: 'DQR 5: Pilot, Kosten und Datenschutz – was darf, was lohnt sich?',
    stage: 'dqr5',
    level: 'fortgeschritten',
    sourceIds: ['D5-07'],
    sourceLabel: 'Selbst erstellte Einstiegsübung zu DQR 5 §§ 6–7 (fiktive Daten, keine Rechtsberatung).',
    ihkAreas: ['§ 6 Rechtliche Grundlagen', '§ 7 Ökonomische Aspekte'],
    labId: 'metrik-kosten',
    context:
      'Ein fiktiver Betrieb will ein KI-System zur Defekterkennung testen. Der Pilot kostet 12.000 € einmalig plus 300 € monatlich. Ein unerkannter Defekt verursacht im Mittel 450 € Folgeschaden; das System erkennt 8 von 10 Defekten, die vorher alle unerkannt blieben. Monatlich fallen 20 Defekte an. Für den Pilot dürfen nur Trainingsdaten aus dem eigenen Betrieb genutzt werden; Kundenstammdaten sind ausgeschlossen.',
    hint: 'Vergleiche monatliche Schadenersparnis mit den laufenden Pilotkosten – die einmaligen Kosten gehören nicht in die Monatsrechnung.',
    tasks: [
      {
        question: 'Monatliche Schadenersparnis in Euro? (vorher alle 20 Defekte unerkannt, jetzt nur 2)',
        answer: 8100,
        unit: '€',
        tolerance: 1,
        explanation: 'Erkannte Defekte: 20 − 2 = 18 vermiedene Schäden · 450 € = 8.100 €.',
        errorType: 'fehlerkosten-gewichtung',
      },
      {
        question: 'Monatlicher Netto-Nutzen in Euro? (Schadenersparnis minus laufende Pilotkosten)',
        answer: 7800,
        unit: '€',
        tolerance: 1,
        explanation: '8.100 € − 300 € = 7.800 € pro Monat.',
        errorType: 'fehlerkosten-gewichtung',
      },
    ],
    transfer:
      'Die Rechnung ist positiv – trotzdem darf der Pilot nicht mit Kundendaten starten. Welche Bedingung geht der Wirtschaftlichkeit voran?',
    reasoning: [
      {
        title: 'Rechtliche Grenze vor Wirtschaftlichkeit',
        prompt: 'Erkläre in 3–5 Sätzen, warum der Pilot trotz positiver Rechnung nur mit Betriebsdaten starten darf, und was vor einem Rollout geprüft werden muss.',
        ihkRef: 'DQR 5 §§ 6–7',
        checklist: ['Datenbeschränkung begründet', 'Kein Rechtsanspruch aus der Rechnung abgeleitet', 'Prüfung vor Rollout genannt (z. B. Verantwortliche Stelle, Löschung)'],
        alternative: 'Ein anonymisierter Datensatz könnte den Nutzen testen, ohne Kundendaten zu nutzen – der Nutzen müsste dann neu gerechnet werden.',
        followUps: [
          { question: 'Was passiert mit den Trainingsdaten nach dem Pilot?', direction: 'Lösch-/Aufbewahrungsregel benennen.' },
          { question: 'Wer entscheidet über den Rollout?', direction: 'Verantwortlichkeit benennen.' },
        ],
      },
    ],
  },
  {
    // Einstiegsübung für DQR 6 §§ 5, 8 (Projekte, Führung) – bislang offen.
    id: 'dqr6-transfer-budget',
    title: 'DQR 6: Transfer planen – Budget, Pilot und Team mitdenken',
    stage: 'dqr6',
    level: 'profi',
    sourceIds: ['D6-06'],
    sourceLabel: 'Selbst erstellte Einstiegsübung zu DQR 6 §§ 5, 8 (fiktive Daten).',
    ihkAreas: ['§ 5 Veränderungsprozesse und Projekte', '§ 8 Mitarbeitendenführung'],
    labId: 'langgraph-sim',
    context:
      'Ein fiktiver Standort will ein RAG-System für die Wartungsdokumentation einführen. Budget: 40.000 €. Eine externe Beratung kostet 18.000 €, interne Schulung der 12 Mitarbeitenden 90 Minuten pro Person zu 45 €/Stunde, die Software-Lizenz 120 €/Monat. Der Pilot soll nach 6 Monaten mit klaren Kriterien abgenommen werden.',
    hint: 'Schulungskosten: Personen · Stunden · Stundensatz. Vergleiche danach, wie viel Budget für Lizenz und Puffer bleibt.',
    tasks: [
      {
        question: 'Kosten der internen Schulung in Euro? (12 Personen, 90 Minuten, 45 €/Stunde)',
        answer: 8100,
        unit: '€',
        tolerance: 1,
        explanation: '12 · 1,5 h · 45 € = 8.100 €.',
        errorType: 'fehlerkosten-gewichtung',
      },
      {
        question: 'Restbudget nach Beratung, Schulung und 6 Monaten Lizenz in Euro?',
        answer: 13180,
        unit: '€',
        tolerance: 1,
        explanation: '18.000 + 8.100 + 6 · 120 = 26.820 €; 40.000 − 26.820 = 13.180 €.',
        errorType: 'fehlerkosten-gewichtung',
      },
    ],
    transfer:
      'Ein Budget, das rechnet, ist noch kein Plan: Wer führt das Team durch die Umstellung, und woran scheitert der Pilot am häufigsten?',
    reasoning: [
      {
        title: 'Pilotkriterien und Führung',
        prompt: 'Formuliere drei messbare Pilotkriterien und einen Umgang mit den Mitarbeitenden, der Widerstand ernst nimmt – ohne die Zahlen zu erfinden.',
        ihkRef: 'DQR 6 §§ 5, 8',
        checklist: ['Kriterien messbar (Zahl + Zeitraum)', 'Rolle/Verantwortlichkeit genannt', 'Kommunikation oder Schulung eingeplant'],
        alternative: 'Ein längerer Pilot mit weniger Funktionen kann besser abgenommen werden als ein schneller, aber unklarer Start.',
        followUps: [
          { question: 'Was machst du, wenn ein Kriterium verfehlt wird?', direction: 'Abbruch- oder Nachbesserungsregel benennen.' },
          { question: 'Wer darf das System im Pilot nutzen?', direction: 'Pilotgruppe und Freigabe benennen.' },
        ],
      },
    ],
  },
];

export const FORMULAS: FormulaItem[] = [
  { id: 'f-zscore', name: 'Standardisierung (z-Score)', stage: 'dqr5', sourceId: 'D5-01', equation: 'z = (x − μ) / σ', symbols: 'μ: Trainingsmittelwert, σ: Trainings-Standardabweichung.', example: '(80 − 60) / 10 = 2', labId: 'knn-scaler' },
  { id: 'f-robust', name: 'Robuste Skalierung', stage: 'dqr5', sourceId: 'D5-01', equation: 'x′ = (x − Q₂) / IQR', symbols: 'Q₂: Median, IQR = Q₃ − Q₁.', example: 'Unempfindlicher gegen einzelne Ausreißer.', labId: 'knn-scaler' },
  { id: 'f-sigmoid', name: 'Sigmoid-Funktion', stage: 'dqr5', sourceId: 'D5-01', equation: 'σ(z) = 1 / (1 + e⁻ᶻ)', symbols: 'z: Logit (w·x + b), σ(z) ∈ (0, 1).', example: 'σ(0) = 0,5; σ(0,35) ≈ 0,5866.', labId: 'sigmoid' },
  { id: 'f-gini', name: 'Gini-Unreinheit & Split', stage: 'dqr5', sourceId: 'D5-01', equation: 'G = 1 − Σ pᵢ² · ΔG = G(E) − Σ(nₖ/n)·Gₖ', symbols: 'pᵢ: Klassenanteil, nₖ/n: Kindgewicht.', example: '6/10 & 4/10 → G = 0,48.', labId: 'gini' },
  { id: 'f-precision', name: 'Precision, Recall & F1', stage: 'dqr5', sourceId: 'D5-02', equation: 'P = TP/(TP+FP) · R = TP/(TP+FN) · F1 = 2TP/(2TP+FP+FN)', symbols: 'Bei Nenner 0: nicht definiert.', example: 'TP=18, FP=6, FN=2 → P=0,75, R=0,90, F1≈0,8182.', labId: 'metrik-kosten' },
  { id: 'f-kosten', name: 'Fehlerkosten', stage: 'dqr5', sourceId: 'D5-02', equation: 'Kosten = FN · c_FN + FP · c_FP', symbols: 'c_FN: Kosten je übersehenem Fall, c_FP: Kosten je Fehlalarm.', example: '2 · 50 € + 6 · 5 € = 130 €.', labId: 'metrik-kosten' },
  { id: 'f-pca', name: 'PCA erklärte Varianz', stage: 'dqr5', sourceId: 'D5-03', equation: 'Anteil(k) = (λ₁ + … + λₖ) / Σ λᵢ', symbols: 'λᵢ: absteigend sortierte Eigenwerte.', example: 'Eigenwerte [6, 3, 1] → (6+3)/10 = 90 %.', labId: 'pca-cnn-ts' },
  { id: 'f-r2', name: 'Bestimmtheitsmaß R²', stage: 'dqr5', sourceId: 'D5-04', equation: 'R² = 1 − Σ(yᵢ − ŷᵢ)² / Σ(yᵢ − ȳ)²', symbols: 'Kann auf Testdaten negativ sein; bei SST = 0 undefiniert.', example: '1 − 5/32 = 0,84375.', labId: 'fehler' },
  { id: 'f-mae-mse', name: 'MAE, MSE & RMSE', stage: 'dqr5', sourceId: 'D5-04', equation: 'MAE = Σ|eᵢ|/n · MSE = Σeᵢ²/n · RMSE = √MSE', symbols: 'eᵢ = yᵢ − ŷᵢ (Residuum).', example: 'e = [−2, 0, 1] → MAE = 1, MSE = 5/3 ≈ 1,67.', labId: 'fehler' },
  { id: 'f-drift', name: 'Zeitreihen-Differenz & Drift', stage: 'dqr5', sourceId: 'D5-05', equation: 'Δyₜ = yₜ − yₜ₋₁ · ŷ_Drift = y_T + mean(Δy)', symbols: 'y_T: letzter beobachteter Wert.', example: '[20, 23, 27, 30] → 30 + 10/3 ≈ 33,33.', labId: 'pca-cnn-ts' },
  { id: 'f-boxplot', name: 'Boxplot, IQR & Tukey-Zäune', stage: 'dqr5', sourceId: 'D5-01', equation: 'IQR = Q₃ − Q₁ · Gᵤ = Q₁ − 1,5·IQR · Gₒ = Q₃ + 1,5·IQR', symbols: 'Whisker enden beim extremsten echten Datenwert innerhalb [Gᵤ; Gₒ], nicht auf dem Zaun.', example: 'Q₁=13, Q₃=21 → IQR=8, Gₒ=33.', labId: 'boxplot-batchnorm' },
  { id: 'f-batchnorm', name: 'Batch Normalization (1D)', stage: 'dqr5', sourceId: 'D5-06', equation: 'ẑ = (z − μ_B)/√(σ_B² + ε) · y = γ·ẑ + β · Params = 2·H', symbols: 'Spaltenweise je Neuron über Mini-Batch; Inferenz nutzt gespeicherte running stats.', example: 'z=[2,8,8,10] → μ=7, σ=3, ẑ(10)=1, y=2·1+1=3.', labId: 'boxplot-batchnorm' },
  { id: 'f-cnn', name: 'CNN-Ausgabegröße', stage: 'dqr5', sourceId: 'D5-06', equation: 'N_out = ⌊(N + 2·P − D·(K−1) − 1) / S⌋ + 1', symbols: 'N: Eingabe, P: Padding, K: Kernel, S: Stride, D: Dilation.', example: '28, K=3, P=1, S=2, D=1 → 14.', labId: 'pca-cnn-ts' },
  { id: 'f-ae-mse', name: 'Autoencoder Rekonstruktions-MSE', stage: 'dqr6', sourceId: 'D6-01', equation: 'MSE = (1/d) · Σ(xᵢ − x̂ᵢ)²', symbols: 'x: Eingabe, x̂: Rekonstruktion, d: Dimensionen.', example: '[1,2,3] vs [0,8; 2,2; 2,6] → 0,24/3 = 0,08.', labId: 'lora-rechner' },
  { id: 'f-cos', name: 'Kosinusähnlichkeit', stage: 'dqr6', sourceId: 'D6-02', equation: 'cos(a, b) = (a · b) / (‖a‖ · ‖b‖)', symbols: 'Misst Winkel, nicht Länge; bei Nullvektor undefiniert.', example: 'a=(1,1), b=(2,0) → 2/(2√2) ≈ 0,7071.' },
  { id: 'f-att', name: 'Scaled Dot-Product Attention', stage: 'dqr6', sourceId: 'D6-03', equation: 'softmax(mask(QKᵀ / √dₖ)) · V', symbols: 'Kausale Maske setzt künftige Schlüssel vor Softmax auf −∞.', example: 'Gleiche Scores, V=[2,8] → 5; Key 2 maskiert → 2.', labId: 'attention-werkbank' },
  { id: 'f-ce-loss', name: 'Next-Token Cross-Entropy Loss & Perplexity', stage: 'dqr6', sourceId: 'D6-03', equation: 'Lₜ = −ln(p_{t, yₜ}) · Perplexity = e^{L̄}', symbols: 'Natürlicher Logarithmus ln der Wahrscheinlichkeit des wahren nächsten Tokens.', example: 'p = 0,25 → Lₜ = −ln(0,25) ≈ 1,39.', labId: 'attention-werkbank' },
  { id: 'f-vit', name: 'Vision Transformer Tokens', stage: 'dqr6', sourceId: 'D6-03', equation: 'Tokens = (H/P) · (W/P) + 1 (mit CLS)', symbols: 'H, W: Bildmaße, P: Patchgröße.', example: '32×32 mit 8×8 → 16 + 1 = 17 Tokens.', labId: 'attention-werkbank' },
  { id: 'f-lora', name: 'LoRA-Adapterparameter', stage: 'dqr6', sourceId: 'D6-04', equation: 'ΔW = B · A · Params = r · (d_out + d_in)', symbols: 'W (d_out × d_in) bleibt eingefroren, r: Rang.', example: '512×256, r=8 → 6.144 (4,6875 % von W).', labId: 'lora-rechner' },
  { id: 'f-rag', name: 'RAG-Evaluation (P@k, R@k, RR, Faithfulness)', stage: 'dqr6', sourceId: 'D6-05', equation: 'P@k = Treffer/k · R@k = Treffer/|Gold| · RR = 1/Rang₁', symbols: 'Suche (P@k/R@k/MRR) und Antwort (Faithfulness) getrennt messen.', example: 'Gold={A,C,F}, Top4=[B,C,A,D] → P@4=0,5, R@4≈0,667, RR=0,5.', labId: 'rag-werkbank' },
  { id: 'f-two-stage', name: 'Two-Stage RAG Latenz (Bi- + Cross-Encoder)', stage: 'dqr6', sourceId: 'D6-05', equation: 't_gesamt = t_Bi + t_ANN + k · t_Cross', symbols: '1 Bi-Encoder-Durchlauf + Indexsuche (Recall) + k Cross-Encoder-Durchläufe (Precision).', example: '10 ms + 40 · 2 ms = 90 ms.', labId: 'rag-werkbank' },
];

const RAW_GLOSSARY: GlossaryItem[] = [
  { term: 'ADF-Test', stage: 'dqr5', sourceId: 'D5-05', definition: 'Test auf eine Einheitswurzel in einer Zeitreihe. Ein nicht signifikanter Befund beweist nicht sicher, dass eine Einheitswurzel vorliegt.' },
  { term: 'ARIMA / SARIMA', stage: 'dqr5', sourceId: 'D5-05', definition: 'Zeitreihenmodell mit AR-Anteil (p), Differenzierung (d) und MA-Anteil (q); SARIMA ergänzt saisonale Komponenten.' },
  { term: 'Attention (kausal)', stage: 'dqr6', sourceId: 'D6-03', definition: 'Gewichtung von Values über Softmax(QKᵀ/√dₖ). Eine kausale Maske verhindert in Decoder-only-Modellen den Blick auf künftige Tokens.' },
  { term: 'Autoencoder', stage: 'dqr6', sourceId: 'D6-01', definition: 'Neuronales Netz, das Eingaben über eine kompakte Zwischenrepräsentation rekonstruiert. Hoher Rekonstruktionsfehler kann auf Anomalien hindeuten.' },
  { term: 'CrossEntropyLoss (PyTorch)', stage: 'dqr5', sourceId: 'D5-06', definition: 'Standard-Verlustfunktion für Mehrklassen-Klassifikation in PyTorch; erwartet rohe Logits vor Softmax und Klassen-IDs.' },
  { term: 'Data Leakage', stage: 'dqr5', sourceId: 'D5-02', definition: 'Informationen aus Validierungs- oder Testdaten fließen ins Training oder in die Vorverarbeitung (z. B. Fit des Scalers auf allen Daten).' },
  { term: 'DBSCAN', stage: 'dqr5', sourceId: 'D5-03', definition: 'Dichtebasiertes Clustering-Verfahren, das Gruppen beliebiger Form findet und isolierte Punkte als Rauschen markiert.' },
  { term: 'Embedding', stage: 'dqr6', sourceId: 'D6-02', definition: 'Gelernte Vektordarstellung von Wörtern oder Textabschnitten. Nähe im Vektorraum ist keine Faktengarantie.' },
  { term: 'Faithfulness', stage: 'dqr6', sourceId: 'D6-05', definition: 'Anteil überprüfbarer Antwortaussagen, die im gelieferten RAG-Kontext belegt sind. Belegt ≠ extern garantiert richtig.' },
  { term: 'Fehlerkosten', stage: 'dqr5', sourceId: 'D5-02', definition: 'Monetäre Bewertung von Fehlertypen: FN · Kosten_FN + FP · Kosten_FP. Oft entscheidender als reine Accuracy.' },
  { term: 'Gini-Unreinheit', stage: 'dqr5', sourceId: 'D5-01', definition: 'Maß für Klassenmischung in einem Baumknoten: 1 − Σ pᵢ². Reiner Knoten = 0.' },
  { term: 'Interaktionsterm', stage: 'dqr5', sourceId: 'D5-04', definition: 'Produktmerkmal x₁ · x₂ in der Regression, damit der Einfluss von x₁ vom Wert von x₂ abhängen kann.' },
  { term: 'Konzeptdrift', stage: 'dqr6', sourceId: 'D6-06', definition: 'Die Beziehung zwischen Eingaben und Zielgröße P(Y|X) verändert sich im Betrieb (Konzeptentwurf D6-06).' },
  { term: 'Kosinusähnlichkeit', stage: 'dqr6', sourceId: 'D6-02', definition: 'Winkelmaß zweier Vektoren: (a·b)/(‖a‖·‖b‖). Unabhängig von der Länge; bei Nullvektoren undefiniert.' },
  { term: 'Kovariatendrift', stage: 'dqr6', sourceId: 'D6-06', definition: 'Die Verteilung der Eingabedaten P(X) verschiebt sich gegenüber den Trainingsdaten (Konzeptentwurf D6-06).' },
  { term: 'LangGraph (Zusatzmaterial)', stage: 'dqr6', sourceId: 'D6-07', definition: 'Graphbasierte Orchestrierung von Schritten, Werkzeugen, bedingten Übergängen und explizitem Zustand (Wahlvertiefung).' },
  { term: 'LLM-Judge', stage: 'dqr6', sourceId: 'D6-05', definition: 'Einsatz eines Sprachmodells zur Antwortbewertung; als Messinstrument selbst fehler- und biasanfällig.' },
  { term: 'LoRA', stage: 'dqr6', sourceId: 'D6-04', definition: 'Low-Rank Adaptation: Basisgewichte W bleiben eingefroren, angepasst wird ΔW = B · A mit kleinem Rang r.' },
  { term: 'MRR / Reciprocal Rank', stage: 'dqr6', sourceId: 'D6-05', definition: '1 durch den Rang des ersten relevanten Treffers (ohne Treffer 0); MRR mittelt über mehrere Fragen.' },
  { term: 'PCA', stage: 'dqr5', sourceId: 'D5-03', definition: 'Hauptkomponentenanalyse: bildet lineare Richtungen absteigender Varianz. Hohe erklärte Varianz garantiert keine gute Zielvorhersage.' },
  { term: 'Precision & Recall', stage: 'dqr5', sourceId: 'D5-02', definition: 'Precision = TP/(TP+FP) (Trefferanteil unter positiven Vorhersagen), Recall = TP/(TP+FN) (gefundener Anteil aller tatsächlich positiven Fälle).' },
  { term: 'R² (Bestimmtheitsmaß)', stage: 'dqr5', sourceId: 'D5-04', definition: 'Vergleicht quadratische Fehler mit der Mittelwert-Basislinie (1 − SSE/SST). Kann auf Testdaten negativ sein.' },
  { term: 'RAG', stage: 'dqr6', sourceId: 'D6-04', definition: 'Retrieval-Augmented Generation: liefert passende Dokumente als Kontext statt Faktenwissen in Gewichte zu trainieren.' },
  { term: 'Residualverbindung', stage: 'dqr6', sourceId: 'D6-01', definition: 'Addiert eine berechnete Änderung F(x) zur bestehenden Darstellung x (y = x + F(x)), statt sie komplett zu ersetzen.' },
  { term: 'RobustScaler', stage: 'dqr5', sourceId: 'D5-01', definition: 'Skalierung mit Median und IQR statt Mittelwert und Standardabweichung – robuster gegen Ausreißer.' },
  { term: 'Transfer Learning', stage: 'dqr5', sourceId: 'D5-06', definition: 'Wiederverwendung einer vortrainierten Repräsentation; Entscheidung zwischen eingefrorener Basis und Feinabstimmung.' },
  { term: 'Bagging vs. Boosting', stage: 'dqr5', sourceId: 'D5-01', definition: 'Bagging trainiert unabhängige Modelle parallel auf Bootstrap-Stichproben (senkt Varianz; Random Forest ergänzt Feature Subsampling). Boosting trainiert sequenziell auf Vorgängerfehlern (senkt Bias).' },
  { term: 'Batch Normalization', stage: 'dqr5', sourceId: 'D5-06', definition: 'Normalisiert Voraktivierungen spaltenweise je Neuron über den Mini-Batch und skaliert mit lernbarem γ und β (2·H Parameter). Bei Inferenz werden gespeicherte running stats genutzt.' },
  { term: 'Bi-Encoder vs. Cross-Encoder', stage: 'dqr6', sourceId: 'D6-05', definition: 'Bi-Encoder bettet Anfrage und Dokumente getrennt in Vektoren ein (schnell, hoher Recall, Index-Lock-in). Cross-Encoder prüft k Kandidaten paarweise mit voller Cross-Attention (hohe Precision, frei tauschbar).' },
  { term: 'Boxplot & Whisker-Regel', stage: 'dqr5', sourceId: 'D5-01', definition: 'Stellt Q₁, Median, Q₃, Whisker und Ausreißer dar. Whisker enden beim extremsten echten Datenwert innerhalb der Tukey-Zäune [Q₁−1,5·IQR; Q₃+1,5·IQR], nicht am Zaun selbst.' },
  { term: 'Endogene Verifikationsfalle (SDD)', stage: 'dqr5', sourceId: 'D5-07', definition: 'Schreibt derselbe KI-Agent Code und Tests aus derselben Interpretation, zeigen grüne Tests nur Konsistenz statt Korrektheit. Nötig ist ein externes Prüfsignal am laufenden Artefakt.' },
  { term: 'Late Interaction (ColBERT)', stage: 'dqr6', sourceId: 'D6-05', definition: 'Mittelweg zwischen Bi- und Cross-Encoder: Speichert Token-Vektoren je Dokument vorab und bewertet zur Anfragezeit per MaxSim deutlich feiner als ein Einzelvektor.' },
  { term: 'Next-Token Cross-Entropy Loss', stage: 'dqr6', sourceId: 'D6-03', definition: 'Verlust Lₜ = −ln(p_{t,yₜ}) beim Training autoregressiver Sprachmodelle; hängt nur von der Wahrscheinlichkeit des wahren nächsten Tokens ab und wächst für kleine p stark an.' },
  { term: 'VAE', stage: 'dqr6', sourceId: 'D6-01', definition: 'Variational Autoencoder: lernt Verteilungsparameter (Lage & Streuung) und kombiniert Rekonstruktionsverlust mit Regularisierung.' },
  { term: 'Vision Transformer (ViT)', stage: 'dqr6', sourceId: 'D6-03', definition: 'Zerlegt Bilder in Patches, fügt Positionsinformation (und meist ein CLS-Token) hinzu und nutzt Transformer-Attention.' },
];

export const GLOSSARY: GlossaryItem[] = [...RAW_GLOSSARY].sort((a, b) =>
  a.term.localeCompare(b.term, 'de')
);

export const PYTHON_EXAMPLES: PythonExample[] = [
  {
    id: 'metrik-kosten-py',
    title: 'Beispiel: Metriken & Fehlerkosten (D5-02)',
    code: `tp, fp, fn, tn = 18, 6, 2, 74
precision = tp / (tp + fp)
recall = tp / (tp + fn)
f1 = 2 * tp / (2 * tp + fp + fn)
kosten = fn * 50 + fp * 5

print("Precision:", round(precision, 4))
print("Recall:", round(recall, 4))
print("F1:", round(f1, 4))
print("Fehlerkosten:", kosten, "EUR")`,
  },
  {
    id: 'sigmoid-tabelle',
    title: 'Beispiel: Sigmoid-Tabelle (D5-01)',
    code: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

for z in [-2, -1, 0, 1, 2]:
    print(z, round(sigmoid(z), 4))`,
  },
  {
    id: 'rag-eval-py',
    title: 'Beispiel: RAG P@k, R@k und RR (D6-05)',
    code: `gold = ["A", "C", "F"]
top4 = ["B", "C", "A", "D"]

treffer = 0
erster_rang = 0
for rang, doc in enumerate(top4, start=1):
    if doc in gold:
        treffer += 1
        if erster_rang == 0:
            erster_rang = rang

print("P@4:", treffer / len(top4))
print("R@4:", round(treffer / len(gold), 3))
print("RR:", 1 / erster_rang)`,
  },
];

export const PYTHON_EXERCISES: PythonExercise[] = [
  {
    id: 'erste-zeile',
    title: 'Erste Ausgabe & z-Score',
    stage: 'dqr5',
    level: 'anfaenger',
    topic: 'Variablen & print',
    sourceId: 'D5-01',
    steps: [
      ['Standardisierung in Code', 'z = (x - mittel) / std rechnet den z-Score direkt aus. Klammern um den Zähler sind wichtig, weil / stärker bindet als -.'],
      ['Ausgabe mit print', 'print(z) schreibt das Ergebnis in die Ausgabe darunter.'],
    ],
    task: 'Gegeben sind x = 80, mittel = 60, std = 10. Berechne z = (x - mittel) / std und gib z aus. Erwartet wird 2.',
    starter: `x = 80
mittel = 60
std = 10

# TODO: Berechne z und gib z mit print(...) aus.
pass`,
    solution: `x = 80
mittel = 60
std = 10

z = (x - mittel) / std
print(z)`,
    hint: 'Schreibe: z = (x - mittel) / std und danach print(z).',
    expected: ['2'],
    testCases: [
      { label: 'Kontrolle: x = 50, mittel = 60, std = 10', assignments: { x: 50, mittel: 60, std: 10 }, expected: ['-1'] },
      { label: 'Kontrolle: x = 95, mittel = 70, std = 5', assignments: { x: 95, mittel: 70, std: 5 }, expected: ['5'] },
      { label: 'Kontrolle: x = 60, mittel = 60, std = 10', assignments: { x: 60, mittel: 60, std: 10 }, expected: ['0'] },
    ],
    lessonId: 'skalierung-knn',
  },
  {
    id: 'gerade-rechnen',
    title: 'Regression: Residuum & MAE',
    stage: 'dqr5',
    level: 'anfaenger',
    topic: 'Listen & for-Schleife',
    sourceId: 'D5-04',
    steps: [
      ['Residuen bilden', 'Mit zip(ist, pred) läufst du paarweise durch Istwerte und Vorhersagen. abs(y - yh) bildet den Betrag des Fehlers.'],
      ['Durch Anzahl teilen', 'Teile die Summe der Beträge durch len(ist), um MAE zu erhalten.'],
    ],
    task: 'Berechne für ist = [10, 14, 18] und pred = [12, 14, 17] den MAE und gib ihn aus. Erwartet wird 1.',
    starter: `ist = [10, 14, 18]
pred = [12, 14, 17]
summe = 0

# TODO: Addiere abs(y - yh) fuer jedes Paar aus zip(ist, pred) zu summe.
pass

mae = summe / len(ist)
print(mae)`,
    solution: `ist = [10, 14, 18]
pred = [12, 14, 17]
summe = 0

for y, yh in zip(ist, pred):
    summe += abs(y - yh)

mae = summe / len(ist)
print(mae)`,
    hint: 'for y, yh in zip(ist, pred): und eingerückt summe += abs(y - yh).',
    expected: ['1'],
    testCases: [
      { label: 'Kontrolle: ist = [10, 20], pred = [10, 18]', assignments: { ist: '[10, 20]', pred: '[10, 18]' }, expected: ['1'] },
      { label: 'Kontrolle: ist = [5, 5], pred = [7, 3]', assignments: { ist: '[5, 5]', pred: '[7, 3]' }, expected: ['2'] },
    ],
    lessonId: 'regression-interaktion',
  },
  {
    id: 'sigmoid-funktion',
    title: 'Sigmoid als eigene Funktion',
    stage: 'dqr5',
    level: 'fortgeschritten',
    topic: 'Funktionen & import math',
    sourceId: 'D5-01',
    steps: [
      ['Funktion definieren', 'def sigmoid(z): beginnt die Funktion, return gibt 1 / (1 + math.exp(-z)) zurück.'],
      ['Runden für die Prüfung', 'round(sigmoid(0), 2) ergibt 0.5.'],
    ],
    task: 'Vervollständige sigmoid(z) mit 1 / (1 + math.exp(-z)). Erwartete Ausgabe: 0.5.',
    starter: `import math

def sigmoid(z):
    # TODO: return 1 / (1 + math.exp(-z))
    pass

print(round(sigmoid(0), 2))`,
    solution: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

print(round(sigmoid(0), 2))`,
    hint: 'Achte auf 4 Leerzeichen Einrückung und das Minus vor z: math.exp(-z).',
    expected: ['0.5'],
    lessonId: 'logistische-sigmoid',
  },
  {
    id: 'gini-funktion',
    title: 'Gini-Unreinheit selbst programmieren',
    stage: 'dqr5',
    level: 'profi',
    topic: 'Funktion mit zwei Parametern',
    sourceId: 'D5-01',
    steps: [
      ['Anteile berechnen', 'pa = a / (a + b) und pb = b / (a + b).'],
      ['Gini zurückgeben', 'return 1 - pa ** 2 - pb ** 2.'],
    ],
    task: 'Schreibe gini(a, b) für 6 Fälle A und 4 Fälle B. Erwartete Ausgabe: 0.48.',
    starter: `def gini(a, b):
    # TODO: pa, pb berechnen und 1 - pa**2 - pb**2 zurueckgeben
    pass

print(round(gini(6, 4), 4))`,
    solution: `def gini(a, b):
    pa = a / (a + b)
    pb = b / (a + b)
    return 1 - pa ** 2 - pb ** 2

print(round(gini(6, 4), 4))`,
    hint: 'Berechne erst pa und pb, dann return 1 - pa ** 2 - pb ** 2.',
    expected: ['0.48'],
    lessonId: 'baeume-forest',
  },
  {
    id: 'kosinus-rechner',
    title: 'DQR 6: Kosinusähnlichkeit zweier Vektoren',
    stage: 'dqr6',
    level: 'fortgeschritten',
    topic: 'Vektoren & math.sqrt',
    sourceId: 'D6-02',
    steps: [
      ['Skalarprodukt & Normen', 'dot = a[0]*b[0] + a[1]*b[1]. norm_a = math.sqrt(a[0]**2 + a[1]**2).'],
      ['Teilen mit Nullprüfung', 'Teile dot durch (norm_a * norm_b) und runde auf 4 Stellen.'],
    ],
    task: 'Berechne die Kosinusähnlichkeit für a = [1, 1] und b = [2, 0] und gib das auf 4 Stellen gerundete Ergebnis aus. Erwartet: 0.7071.',
    starter: `import math

a = [1, 1]
b = [2, 0]

# TODO: Skalarprodukt, Normen und cos berechnen
pass`,
    solution: `import math

a = [1, 1]
b = [2, 0]

dot = a[0] * b[0] + a[1] * b[1]
norm_a = math.sqrt(a[0] ** 2 + a[1] ** 2)
norm_b = math.sqrt(b[0] ** 2 + b[1] ** 2)
cos = dot / (norm_a * norm_b)
print(round(cos, 4))`,
    hint: 'dot = 2, norm_a = math.sqrt(2), norm_b = 2, cos = dot / (norm_a * norm_b).',
    expected: ['0.7071'],
    testCases: [
      { label: 'Kontrolle: a = [1, 0], b = [0, 1] (senkrecht)', assignments: { a: '[1, 0]', b: '[0, 1]' }, expected: ['0'] },
      { label: 'Kontrolle: a = [2, 0], b = [3, 0] (parallel)', assignments: { a: '[2, 0]', b: '[3, 0]' }, expected: ['1'] },
    ],
    lessonId: 'embeddings-kosinus',
  },
  {
    id: 'lora-rechner-py',
    title: 'DQR 6: LoRA-Adapterparameter & Anteil',
    stage: 'dqr6',
    level: 'profi',
    topic: 'Matrizengrößen & Prozentanteil',
    sourceId: 'D6-04',
    steps: [
      ['Parameter von B und A', 'B hat rows * r Parameter, A hat r * cols Parameter.'],
      ['Prozentanteil an W', 'anteil = adapter / (rows * cols) * 100.'],
    ],
    task: 'Berechne für W (512 × 256) und Rang r = 8 die Adapterparameter (6144) und den Prozentanteil (4.6875) und gib beide aus.',
    starter: `rows = 512
cols = 256
r = 8

# TODO: adapter und anteil berechnen und ausgeben
pass`,
    solution: `rows = 512
cols = 256
r = 8

adapter = rows * r + r * cols
anteil = adapter / (rows * cols) * 100
print(adapter)
print(round(anteil, 4))`,
    hint: 'adapter = rows * r + r * cols und anteil = adapter / (rows * cols) * 100.',
    expected: ['6144', '4.6875'],
    testCases: [
      { label: 'Kontrolle: rows = 100, cols = 50, r = 4', assignments: { rows: 100, cols: 50, r: 4 }, expected: ['600', '12'] },
    ],
    lessonId: 'lora-anpassung',
  },
];

/** Alle Inhalte inkl. Kursinhalts-Erweiterung (DQR5/DQR6-Material, Woche 1–9) & IHK-Zusatzfälle. */
export const ALL_EXAM_CASES: ExamCase[] = [...EXAM_CASES, ...EXPANSION_EXAM_CASES, ...EXTRA_EXAM_CASES];
export const ALL_FORMULAS: FormulaItem[] = [...FORMULAS, ...EXPANSION_FORMULAS];
export const ALL_GLOSSARY: GlossaryItem[] = [...GLOSSARY, ...EXPANSION_GLOSSARY].sort((a, b) =>
  a.term.localeCompare(b.term, 'de')
);
export const ALL_PYTHON_EXERCISES: PythonExercise[] = [...PYTHON_EXERCISES, ...EXPANSION_PYTHON_EXERCISES];
