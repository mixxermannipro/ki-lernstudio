import type { ExamCase, FormulaItem, GlossaryItem, PythonExercise } from '../types/learning';

/**
 * Kursinhalts-Erweiterung: Betriebsfälle, Formeln, Glossar und Python-Übungen
 * aus DQR5_Material, DQR6_Material und dem Wochen-ZIP (Woche 1–10).
 * Alle Zahlen wurden vor dem Einbau nachgerechnet. Fiktive Daten,
 * keine Originalprüfungen.
 */

export const EXPANSION_EXAM_CASES: ExamCase[] = [
  {
    id: 'eisverkauf-regression-dqr5',
    title: 'Eisverkäufe: Lineare Regression, Residuum & Fehler messen (DQR 5)',
    stage: 'dqr5',
    level: 'fortgeschritten',
    sourceIds: ['D5-12', 'D5-04'],
    sourceLabel: 'Selbst erstellter DQR-5-Fall nach Woche 7 (Eisverkäufe) · Fiktive Daten; keine Originalprüfung.',
    ihkAreas: ['§ 4 KI und Daten'],
    labId: 'fehler',
    context:
      'Fiktives Beispiel nach Woche 7: Ein Eisstand verkauft bei Temperatur x (in °C) die Anzahl y an Kugeln. Ein einfaches Modell lautet ŷ = 2·x + 10. Am Beobachtungstag war x = 15 °C, tatsächlich wurden 45 Kugeln verkauft. Drei weitere Tage hatten die Fehler (Istwert − Vorhersage) 3, −3 und 6.',
    hint: 'Rechne zuerst die Vorhersage, dann das Residuum, dann MAE und MSE aus denselben Fehlern.',
    tasks: [
      {
        question: 'Berechne die Vorhersage ŷ = 2·x + 10 für x = 15 °C.',
        answer: 40,
        unit: 'Kugeln',
        tolerance: 0.01,
        explanation: '2 · 15 + 10 = 30 + 10 = 40 Kugeln.',
        errorType: 'regression-residuum',
      },
      {
        question: 'Istwert 45, Vorhersage 40. Berechne das Residuum e = Istwert − Vorhersage.',
        answer: 5,
        unit: 'Kugeln',
        tolerance: 0.01,
        explanation: '45 − 40 = 5 Kugeln (das Modell lag zu tief).',
        errorType: 'regression-residuum',
        diagnostics: [
          { wrongValue: -5, tolerance: 0.01, message: '−5 wäre Vorhersage minus Istwert. Das Residuum ist Istwert − Vorhersage = +5.' },
        ],
      },
      {
        question: 'Fehler 3, −3 und 6. Berechne den MSE (quadratische Fehler mitteln).',
        answer: 18,
        unit: '',
        tolerance: 0.01,
        explanation: '(3² + (−3)² + 6²) / 3 = (9 + 9 + 36) / 3 = 54 / 3 = 18.',
        errorType: 'regression-residuum',
      },
      {
        question: 'Fehler 3, −3 und 6. Berechne den MAE (Beträge mitteln).',
        answer: 4,
        unit: 'Kugeln',
        tolerance: 0.01,
        explanation: '(3 + 3 + 6) / 3 = 12 / 3 = 4 Kugeln.',
        errorType: 'regression-residuum',
      },
    ],
    transfer:
      'MSE (18) reagiert stärker auf den großen Fehler 6 als MAE (4): Für die Bewertung eines Eisstands zählt der typische Fehler (MAE), für riskante Ausreißer ist MSE strenger. Die Korrelation von Temperatur und Verkäufen sagt nichts darüber, ob Wärme die Verkäufe verursacht.',
  },
  {
    id: 'statistik-boxplot-fall-dqr5',
    title: 'Lage, Streuung & Boxplot-Zaun: Messwerte einordnen (DQR 5)',
    stage: 'dqr5',
    level: 'anfaenger',
    sourceIds: ['D5-08', 'D5-01'],
    sourceLabel: 'Selbst erstellter DQR-5-Fall nach Statistischen Grundbegriffen & Boxplot-Regeln · Fiktive Daten.',
    ihkAreas: ['§ 4 KI und Daten'],
    labId: 'boxplot-batchnorm',
    context:
      'Fiktiv: Acht Temperaturmessungen in °C: 3, 5, 6, 7, 9, 10, 12, 14. Die Messwerte sind bereits sortiert. Ein Wert gilt nach Tukey als Ausreißer, wenn er außerhalb der Zäune [Q₁ − 1,5·IQR; Q₃ + 1,5·IQR] liegt.',
    hint: 'Zuerst die untere und obere Hälfte bilden (je 4 Werte), dann Q₁ und Q₃ als deren Mediane.',
    tasks: [
      {
        question: 'Berechne Q₁ (Median der unteren Hälfte 3, 5, 6, 7).',
        answer: 5.5,
        unit: '°C',
        tolerance: 0.01,
        explanation: '(5 + 6) / 2 = 5,5 °C.',
        errorType: 'boxplot-iqr',
      },
      {
        question: 'Berechne Q₃ (Median der oberen Hälfte 9, 10, 12, 14).',
        answer: 11,
        unit: '°C',
        tolerance: 0.01,
        explanation: '(10 + 12) / 2 = 11 °C.',
        errorType: 'boxplot-iqr',
      },
      {
        question: 'Berechne den Interquartilsabstand IQR = Q₃ − Q₁.',
        answer: 5.5,
        unit: '°C',
        tolerance: 0.01,
        explanation: '11 − 5,5 = 5,5 °C.',
        errorType: 'boxplot-iqr',
      },
      {
        question: 'Berechne den oberen Tukey-Zaun Q₃ + 1,5·IQR.',
        answer: 19.25,
        unit: '°C',
        tolerance: 0.01,
        explanation: '11 + 1,5 · 5,5 = 11 + 8,25 = 19,25 °C. Werte darüber wären Ausreißer.',
        errorType: 'boxplot-iqr',
      },
      {
        question: 'Berechne den Mittelwert der acht Messwerte.',
        answer: 8.25,
        unit: '°C',
        tolerance: 0.01,
        explanation: '(3+5+6+7+9+10+12+14) / 8 = 66 / 8 = 8,25 °C.',
        errorType: 'statistik-streuung',
        diagnostics: [
          { wrongValue: 8, tolerance: 0.01, message: '8 ist der Median ((7+9)/2). Der Mittelwert ist 66 / 8 = 8,25.' },
        ],
      },
    ],
    transfer:
      'Median (8) und Mittelwert (8,25) liegen hier nahe beieinander – die Verteilung ist kaum schief. Bei schiefen Daten (z. B. Einkommen) weichen sie stark voneinander ab, und der Median beschreibt die typische Lage besser.',
  },
  {
    id: 'pruning-baum-fall-dqr5',
    title: 'Baum beschneiden & Ensembles wählen (DQR 5)',
    stage: 'dqr5',
    level: 'fortgeschritten',
    sourceIds: ['D5-09', 'D5-01'],
    sourceLabel: 'Selbst erstellter DQR-5-Fall nach Pruning-CheatSheet & Ensemblemethoden · Fiktive Daten.',
    ihkAreas: ['§ 4 KI und Daten'],
    labId: 'gini',
    context:
      'Fiktiv: Ein Entscheidungsbaum wird mit Cost-Complexity-Pruning beschnitten. Baum A hat 20 Blätter und einen Validierungsfehler von 22 %, Baum B hat 6 Blätter und 11 %. Ein Random Forest mit 7 Bäumen stimmt 5-mal für Klasse 1 und 2-mal für Klasse 0 ab. Bei Boosting wird die Gewichtung eines falsch klassifizierten Falls von 0,1 auf 0,2 erhöht.',
    hint: 'Cost-Complexity: R_α(T) = R(T) + α · |T|. Bagging und Boosting unterscheiden sich in Parallelität und Fehlergewichtung.',
    tasks: [
      {
        question: 'Baum mit R(T) = 0,10 und 4 Blättern, α = 0,03. Berechne R_α(T).',
        answer: 0.22,
        unit: '',
        tolerance: 0.01,
        explanation: '0,10 + 0,03 · 4 = 0,10 + 0,12 = 0,22.',
        errorType: 'baum-gini',
      },
      {
        question: 'Um wie viele Prozentpunkte sinkt der Validierungsfehler von Baum A (22 %) zu Baum B (11 %)?',
        answer: 11,
        unit: 'Prozentpunkte',
        tolerance: 0.01,
        explanation: '22 % − 11 % = 11 Prozentpunkte.',
        errorType: 'baum-gini',
      },
      {
        question: 'Wie groß ist der Stimmenanteil für Klasse 1 (5 von 7 Bäumen)? Gib einen Dezimalwert an.',
        answer: 0.71,
        unit: '',
        tolerance: 0.02,
        explanation: '5 / 7 ≈ 0,714 → 0,71.',
        errorType: 'baum-gini',
      },
      {
        question: 'Nach einer Fehlklassifikation wird die Gewichtung des Falls von 0,1 auf 0,2 erhöht. Um welchen Faktor steigt sie?',
        answer: 2,
        unit: 'Faktor',
        tolerance: 0.01,
        explanation: '0,2 / 0,1 = 2 – sie verdoppelt sich (typische Boosting-Idee).',
        errorType: 'baum-gini',
      },
    ],
    transfer:
      'Weniger Blätter (6 statt 20) halbieren hier den Validierungsfehler: Der große Baum überfittet. Bagging senkt die Varianz durch Abstimmung unabhängiger Bäume, Boosting senkt den Bias, indem Fehlerfälle schwerer werden.',
  },
  {
    id: 'cnn-faltung-fall-dqr5',
    title: 'CNN: Faltung, Ausgabegröße & Pooling rechnen (DQR 5)',
    stage: 'dqr5',
    level: 'profi',
    sourceIds: ['D5-09'],
    sourceLabel: 'Selbst erstellter DQR-5-Fall nach AB Convolutional Filter · Fiktive Daten.',
    ihkAreas: ['§ 4 KI und Daten'],
    labId: 'pca-cnn-ts',
    context:
      'Fiktiv: Ein Schärfen-Kernel [0,−1,0; −1,5,−1; 0,−1,0] wird auf das Fenster [0,0,0; 0,1,1; 0,1,1] angewendet. Danach folgt eine 32×32-Eingabe durch eine Faltung mit Kernel 5, Padding 0, Stride 1, dann 2×2-Max-Pooling mit Stride 2. Schließlich eine Konv-Schicht mit 3×3-Kernel, 3 Kanälen und 8 Filtern.',
    hint: 'Faltung: elementweise multiplizieren und summieren. Ausgabegröße ohne Padding: N − K + 1. Pooling halbiert bei 2×2 und Stride 2.',
    tasks: [
      {
        question: 'Berechne den Faltungsausgabewert für das gegebene Fenster und den Schärfen-Kernel.',
        answer: 3,
        unit: '',
        tolerance: 0.01,
        explanation: 'Nur die drei Einsen tragen bei: 1·5 + 1·(−1) + 1·(−1) = 3.',
        errorType: 'cnn-dimension',
      },
      {
        question: 'Ausgabegröße der Faltung: N = 32, K = 5, Padding 0, Stride 1. Berechne N_out.',
        answer: 28,
        unit: '',
        tolerance: 0.01,
        explanation: '32 − 5 + 1 = 28.',
        errorType: 'cnn-dimension',
      },
      {
        question: 'Die 28×28-Feature Map wird mit 2×2-Max-Pooling (Stride 2) verkleinert. Berechne die neue Größe.',
        answer: 14,
        unit: '',
        tolerance: 0.01,
        explanation: '28 / 2 = 14 → neue Map ist 14×14.',
        errorType: 'cnn-dimension',
      },
      {
        question: 'Wie viele trainierbare Parameter hat die Konv-Schicht (3×3-Kernel, 3 Kanäle, 8 Filter, inkl. Bias)?',
        answer: 224,
        unit: 'Parameter',
        tolerance: 0.01,
        explanation: '(3·3·3 + 1) · 8 = 28 · 8 = 224.',
        errorType: 'cnn-dimension',
      },
    ],
    transfer:
      'Faltung lernt Merkmale (Kanten, Kontraste), Pooling verkleinert die Karte, ohne die stärksten Aktivierungen zu verlieren. Die Parameterzahl hängt von Kernel, Kanälen und Filtern ab – nicht von der Bildgröße.',
  },
  {
    id: 'vae-fall-dqr6',
    title: 'VAE: KL-Divergenz und Reparameterisierung (DQR 6)',
    stage: 'dqr6',
    level: 'fortgeschritten',
    sourceIds: ['D6-09', 'D6-01'],
    sourceLabel: 'Selbst erstellter DQR-6-Fall nach M1b VAE-Notebooks · Fiktive Daten; keine Originalprüfung.',
    ihkAreas: ['§ 4 KI und Daten'],
    labId: 'lora-rechner',
    context:
      'Fiktiv: Ein VAE-Encoder liefert für eine Dimension μ und σ. Die KL-Divergenz zum Prior N(0,1) lautet KL = ½·(μ² + σ² − 1 − ln σ²). Die Reparameterisierung lautet z = μ + σ·ε mit ε ~ N(0,1). Der Rekonstruktionsfehler (MSE) beträgt 0,08, die KL-Divergenz 1,2.',
    hint: 'σ² zuerst bilden; ln 1 = 0. Verlust = Rekonstruktionsfehler + KL.',
    tasks: [
      {
        question: 'μ = 2, σ = 1. Berechne die KL-Divergenz.',
        answer: 2,
        unit: '',
        tolerance: 0.01,
        explanation: '½·(4 + 1 − 1 − 0) = ½·4 = 2.',
        errorType: 'autoencoder-mse',
      },
      {
        question: 'μ = 0, σ = 1. Berechne die KL-Divergenz.',
        answer: 0,
        unit: '',
        tolerance: 0.01,
        explanation: '½·(0 + 1 − 1 − 0) = 0 – die Verteilung stimmt mit dem Prior überein.',
        errorType: 'autoencoder-mse',
      },
      {
        question: 'μ = 1,5, σ = 0,5, ε = 2. Berechne z = μ + σ·ε.',
        answer: 2.5,
        unit: '',
        tolerance: 0.01,
        explanation: '1,5 + 0,5·2 = 1,5 + 1 = 2,5.',
        errorType: 'autoencoder-mse',
      },
      {
        question: 'Rekonstruktionsfehler 0,08 und KL 1,2. Berechne den Gesamtverlust (Summe).',
        answer: 1.28,
        unit: '',
        tolerance: 0.01,
        explanation: '0,08 + 1,2 = 1,28.',
        errorType: 'autoencoder-mse',
      },
    ],
    transfer:
      'Eine KL von 0 heißt: Der latente Raum folgt dem Prior exakt – das Sampling erzeugt plausible, aber möglicherweise unscharfe Rekonstruktionen. Hohe KL bedeutet expressive, aber weniger glatte Repräsentationen.',
  },
  {
    id: 'word2vec-fall-dqr6',
    title: 'Word2Vec: Fenster, Kontextpaare & Ähnlichkeit (DQR 6)',
    stage: 'dqr6',
    level: 'anfaenger',
    sourceIds: ['D6-10', 'D6-02'],
    sourceLabel: 'Selbst erstellter DQR-6-Fall nach M2b Word2Vec-Lernhilfe · Fiktive Daten; keine Originalprüfung.',
    ihkAreas: ['§ 4 KI und Daten'],
    labId: 'attention-werkbank',
    context:
      'Fiktiv: Skip-Gram lernt aus einem Text mit 8 Wörtern. Die Fenstergröße beträgt 3. Zwei gelernte Vektoren lauten v₁ = (3, 4) und v₂ = (4, 3). Negative Sampling zieht pro Zielwort k = 5 Negativbeispiele.',
    hint: 'Fenster zählt in beide Richtungen. Kontextpaare bei Fenster 1: 2·(n−1). Kosinus: (a·b)/(‖a‖·‖b‖).',
    tasks: [
      {
        question: 'Wie viele Kontextwörter maximal pro Zielwort bei Fenstergröße 3?',
        answer: 6,
        unit: 'Wörter',
        tolerance: 0.01,
        explanation: '3 links + 3 rechts = 6.',
        errorType: 'kosinus-norm',
      },
      {
        question: 'Text mit 8 Wörtern, Fenstergröße 1. Wie viele Kontextpaare erzeugt Skip-Gram?',
        answer: 14,
        unit: 'Paare',
        tolerance: 0.01,
        explanation: '2·(8 − 1) = 14.',
        errorType: 'kosinus-norm',
      },
      {
        question: 'Berechne die Kosinusähnlichkeit von v₁ = (3, 4) und v₂ = (4, 3).',
        answer: 0.96,
        unit: '',
        tolerance: 0.01,
        explanation: 'Punktprodukt 3·4 + 4·3 = 24; Normen ‖v₁‖ = ‖v₂‖ = 5 → 24 / 25 = 0,96.',
        errorType: 'kosinus-norm',
      },
      {
        question: 'Wie viele Negativbeispiele werden pro Zielwort gezogen, wenn k = 5 gilt?',
        answer: 5,
        unit: 'Beispiele',
        tolerance: 0.01,
        explanation: 'Negative Sampling zieht k = 5 Negativbeispiele pro Zielwort.',
        errorType: 'kosinus-norm',
      },
    ],
    transfer:
      'Hohe Kosinusähnlichkeit (0,96) bedeutet fast gleiche Richtung – die Wörter kommen in ähnlichen Kontexten vor. Analogien wie König − Mann + Frau ≈ Königin entstehen aus dieser Geometrie, sind aber keine Garantie.',
  },
  {
    id: 'llm-evaluation-fall-dqr6',
    title: 'LLM-Evaluation: Gold-Set, Kappa & Suchmetriken (DQR 6)',
    stage: 'dqr6',
    level: 'fortgeschritten',
    sourceIds: ['D6-12', 'D6-05'],
    sourceLabel: 'Selbst erstellter DQR-6-Fall nach M4-Evaluation-Modulkonzept · Fiktive Daten; keine Originalprüfung.',
    ihkAreas: ['§ 4 KI und Daten', '§ 7 Ökonomie'],
    labId: 'rag-werkbank',
    context:
      'Fiktiv: Zwei menschliche Bewerter stimmen in 85 % der Fälle überein; durch Zufall läge die Übereinstimmung bei 50 %. In einer RAG-Antwort stehen 10 überprüfbare Aussagen, 8 sind im Kontext belegt. Die Suche liefert 4 Treffer, 3 davon relevant; im Gold-Set stehen 6 relevante Dokumente.',
    hint: 'Kappa korrigiert um Zufall. Faithfulness = belegte / alle Aussagen. P@k teilt durch k, R@k durch |Gold|.',
    tasks: [
      {
        question: 'p_o = 0,85, p_e = 0,5. Berechne Cohen’s Kappa.',
        answer: 0.7,
        unit: '',
        tolerance: 0.01,
        explanation: '(0,85 − 0,5) / (1 − 0,5) = 0,35 / 0,5 = 0,7.',
        errorType: 'rag-evaluation',
      },
      {
        question: '8 von 10 Aussagen sind im Kontext belegt. Berechne die Faithfulness.',
        answer: 0.8,
        unit: '',
        tolerance: 0.01,
        explanation: '8 / 10 = 0,8.',
        errorType: 'rag-evaluation',
      },
      {
        question: '4 Treffer, 3 relevant. Berechne Precision@4.',
        answer: 0.75,
        unit: '',
        tolerance: 0.01,
        explanation: '3 / 4 = 0,75.',
        errorType: 'rag-evaluation',
      },
      {
        question: '3 von 6 relevanten Gold-Dokumenten gefunden. Berechne Recall@4.',
        answer: 0.5,
        unit: '',
        tolerance: 0.01,
        explanation: '3 / 6 = 0,5.',
        errorType: 'rag-evaluation',
      },
    ],
    transfer:
      '85 % Rohübereinstimmung klingt gut, κ = 0,7 zeigt die echte Übereinstimmung nach Zufallskorrektur. Faithfulness (0,8) misst Treue zum Kontext, nicht die Wahrheit – beides muss getrennt berichtet werden.',
  },
  {
    id: 'agenten-pdf-fall-dqr6',
    title: 'Agenten & PDF-Pipeline: Chunks, Blöcke und Tools (DQR 6)',
    stage: 'dqr6',
    level: 'profi',
    sourceIds: ['D6-13', 'D6-14'],
    sourceLabel: 'Selbst erstellter DQR-6-Fall nach M7 Agenten und M8 PDF-Process · Fiktive Daten; keine Originalprüfung.',
    ihkAreas: ['§ 4 KI und Daten', '§ 5 Projekte & Pilot'],
    labId: 'langgraph-sim',
    context:
      'Fiktiv: Ein Buch mit 240 Seiten wird durch die PDF-Pipeline geschickt. Pro Seite werden im Mittel 8 Blöcke erkannt; 2 von 20 geprüften Blöcken waren falsch klassifiziert (z. B. Marginalie als Fließtext). Der saubere Text hat 1200 Tokens; Chunk-Größe 300, Overlap 50. Drei MCP-Server stellen je 4 Tools bereit.',
    hint: 'Chunk-Formel wie in der Lektion: Schrittweite = Chunk − Overlap. Fehlerquote = falsch / geprüft.',
    tasks: [
      {
        question: 'Dokument mit 1200 Tokens, Chunk 300, Overlap 50. Wie viele Chunks entstehen?',
        answer: 5,
        unit: 'Chunks',
        tolerance: 0.01,
        explanation: 'Schrittweite 250 → ⌈(1200−300)/250⌉ + 1 = 4 + 1 = 5.',
        errorType: 'grundlagen-konzept',
      },
      {
        question: '2 von 20 Blöcken falsch klassifiziert. Berechne die Fehlerquote in Prozent.',
        answer: 10,
        unit: '%',
        tolerance: 0.01,
        explanation: '2 / 20 = 0,1 → 10 %.',
        errorType: 'grundlagen-konzept',
      },
      {
        question: '240 Seiten à 8 Blöcke. Wie viele Blöcke insgesamt?',
        answer: 1920,
        unit: 'Blöcke',
        tolerance: 0.01,
        explanation: '240 · 8 = 1920.',
        errorType: 'grundlagen-konzept',
      },
      {
        question: 'Drei MCP-Server mit je 4 Tools. Wie viele Tools stehen insgesamt bereit?',
        answer: 12,
        unit: 'Tools',
        tolerance: 0.01,
        explanation: '3 · 4 = 12.',
        errorType: 'grundlagen-konzept',
      },
    ],
    transfer:
      'Fehlklassifizierte Marginalien vergiftet das RAG: Sie landen als Fließtext im Gold-Set. Deshalb gehört die Extraktionsqualität vor jede Suche bewertet – und Chunks mit Overlap halten Gedankengänge an Grenzen zusammen.',
    reasoning: [
      {
        title: '1. Pipeline-Reihenfolge begründen',
        ihkRef: '§ 4 KI & Daten · § 5 Projekte',
        prompt:
          'Begründe in 4–6 Sätzen, warum die PDF-Pipeline Layout-Erkennung und OCR vor das Markdown-Lektorat stellt und warum Marginalien zuerst klassifiziert werden müssen.',
        checklist: [
          'Ohne Layout-Wissen liest OCR Text in falscher Reihenfolge (Spalten, Marginalien).',
          'Das Lektorat korrigiert OCR-Fehler im Markdown – es kann keine falsche Blockfolge reparieren.',
          'Marginalien als Fließtext wären RAG-Gift: Sie landen im Gold-Set und vergiften die Suche.',
          'Jede Stufe ist prüfbar: Blöcke zählen, Fehlerquote messen, erst dann weiter.',
        ],
      },
    ],
  },
  {
    id: 'perzeptron-pizza-fall-dqr5',
    title: 'Perzeptron & Pizza: Neuron von Hand rechnen, XOR verstehen (DQR 5)',
    stage: 'dqr5',
    level: 'anfaenger',
    sourceIds: ['D5-13', 'D5-11'],
    sourceLabel: 'Selbst erstellter DQR-5-Fall nach dem Kursunterricht Woche 10 (KW 52, Neuronale Netze Teil 1) · Fiktive Daten.',
    ihkAreas: ['§ 4 KI und Daten'],
    labId: 'sigmoid',
    context:
      'Fiktiv nach dem Pizza-Beispiel aus dem Unterricht: Ein Perzeptron soll entscheiden, ob es Pizza gibt. Inputs: A Hunger (w_A = +0,6), B Regen (w_B = −0,3), C Lust auf Pizza (w_C = +0,4), D Ich will Hamburger (w_D = −0,5), bias = +0,1. Gefeuert wird bei Σ > 0 (Heaviside). Zusätzlich soll ein AND-Neuron mit w_A = w_B = 0,5 und bias = −0,5 geprüft werden.',
    hint: 'Σ = Summe aus Eingabe × Gewicht plus Bias. Positive Gewichte verstärken, negative hemmen. Erst Σ rechnen, dann mit 0 vergleichen.',
    tasks: [
      {
        question: 'Szenario 1: Hunger = 1, Regen = 1, Pizza-Lust = 1, Hamburger = 0. Berechne Σ.',
        answer: 0.8,
        unit: '',
        tolerance: 0.01,
        explanation: '0,6 − 0,3 + 0,4 + 0 + 0,1 = 0,8 → Σ > 0, das Neuron feuert (Pizza essen gehen).',
        errorType: 'grundlagen-konzept',
        diagnostics: [
          { wrongValue: 1.1, tolerance: 0.01, message: '1,1 käme heraus, wenn du Regen (−0,3) und den Hamburger-Wunsch vergisst bzw. ohne negative Wirkung rechnest. Richtig: 0,6 − 0,3 + 0,4 + 0,1 = 0,8.' },
        ],
      },
      {
        question: 'Szenario 2: Hunger = 1, Regen = 1, Pizza-Lust = 0, Hamburger = 1. Berechne Σ.',
        answer: -0.1,
        unit: '',
        tolerance: 0.01,
        explanation: '0,6 − 0,3 + 0 − 0,5 + 0,1 = −0,1 → Σ ≤ 0, kein Feuern (keine Pizza).',
        errorType: 'grundlagen-konzept',
        diagnostics: [
          { wrongValue: 0.7, tolerance: 0.01, message: '0,7 wäre die Summe ohne die hemmenden Einflüsse Regen und Hamburger. Mit Vorzeichen: 0,6 − 0,3 − 0,5 + 0,1 = −0,1.' },
        ],
      },
      {
        question: 'AND-Neuron (w_A = w_B = 0,5, bias = −0,5) mit A = 1 und B = 1. Berechne Σ.',
        answer: 0.5,
        unit: '',
        tolerance: 0.01,
        explanation: '1·0,5 + 1·0,5 − 0,5 = 0,5 > 0 → out = 1. Nur der Fall (1,1) erreicht das bei AND.',
        errorType: 'grundlagen-konzept',
      },
      {
        question: 'XOR braucht statt eines Neurons eine kleine Netzstruktur: zwei Hidden-Neuronen (je eine Gerade) plus ein Output-Neuron zum Kombinieren. Wie viele Neuronen sind das mindestens?',
        answer: 3,
        unit: 'Neuronen',
        tolerance: 0.01,
        explanation: 'Ein Neuron für die erste Gerade, ein zweites für die zweite, ein drittes zum Kombinieren → 3 Neuronen mit versteckter Schicht.',
        errorType: 'grundlagen-konzept',
      },
    ],
    transfer:
      'Das Perzeptron rechnet wie der Logit der logistischen Regression (z = w·x + b), entscheidet aber hart über die Heaviside-Schwelle Σ > 0 statt weich über die Sigmoid-Kurve – im Sigmoid-Labor siehst du dieselbe Summe als Kurve. OR, AND und NOT schafft ein Neuron, XOR erst mit versteckter Schicht.',
  },
];


export const EXPANSION_FORMULAS: FormulaItem[] = [
  { id: 'f-varianz', name: 'Varianz & Stichprobenvarianz', stage: 'dqr5', sourceId: 'D5-08', equation: 'σ² = (1/n)·Σ(xᵢ−x̄)² · s² = (1/(n−1))·Σ(xᵢ−x̄)²', symbols: 'x̄: Mittelwert, n: Anzahl. Bessel-Korrektur (n−1) für Stichproben.', example: '4, 6, 8, 10, 12 → σ² = 40/5 = 8', labId: 'boxplot-batchnorm' },
  { id: 'f-minmax', name: 'Min-Max-Normierung', stage: 'dqr5', sourceId: 'D5-08', equation: 'x′ = (x − x_min) / (x_max − x_min)', symbols: 'Bereich nur aus Trainingsdaten nehmen (kein Leakage).', example: 'x=30, min=10, max=50 → 20/40 = 0,5', labId: 'knn-scaler' },
  { id: 'f-pearson', name: 'Pearson-Korrelation (nur deuten)', stage: 'dqr5', sourceId: 'D5-12', equation: 'r ∈ [−1; +1] · r = Cov(x,y) / (σ_x · σ_y)', symbols: 'Stärke und Richtung der linearen Beziehung; keine Kausalität, keine Nichtlinearität.', example: 'r = 0,9 → starke lineare Beziehung, keine Ursachen-Aussage.', labId: 'fehler' },
  { id: 'f-linear-regression', name: 'Lineare & multilineare Regression', stage: 'dqr5', sourceId: 'D5-12', equation: 'ŷ = β₀ + β₁x₁ + … + βₙxₙ · e = y − ŷ', symbols: 'β₀: Achsenabschnitt, βᵢ: Gewicht von xᵢ, e: Residuum.', example: '1000 + 200·4 − 50·6 = 1500', labId: 'fehler' },
  { id: 'f-pooling', name: 'Pooling-Ausgabegröße', stage: 'dqr5', sourceId: 'D5-09', equation: 'N_out = ⌊(N − K) / S⌋ + 1', symbols: 'N: Eingabe, K: Fenster, S: Stride (ohne Padding).', example: '28, K=2, S=2 → 14', labId: 'pca-cnn-ts' },
  { id: 'f-sgd', name: 'SGD-Update', stage: 'dqr5', sourceId: 'D5-09', equation: 'w_neu = w − η · g', symbols: 'η: Lernrate, g: Gradient des Verlusts nach w.', example: 'w=1,0, g=0,4, η=0,1 → 0,96', labId: 'pca-cnn-ts' },
  { id: 'f-ccp', name: 'Cost-Complexity-Pruning', stage: 'dqr5', sourceId: 'D5-09', equation: 'R_α(T) = R(T) + α · |T|', symbols: 'R(T): Trainingsfehler, α: ccp_alpha, |T|: Blattzahl.', example: '0,10 + 0,03·4 = 0,22', labId: 'gini' },
  { id: 'f-bias-varianz', name: 'Bias-Varianz-Zerlegung', stage: 'dqr5', sourceId: 'D5-09', equation: 'Fehler = Bias² + Varianz + σ²', symbols: 'σ²: unvermeidbares Rauschen der Daten. Bagging ↓ Varianz, Boosting ↓ Bias.', example: 'Tiefe Bäume: Varianz hoch; gestumpfte Bäume: Bias hoch.', labId: 'gini' },
  { id: 'f-kl', name: 'KL-Divergenz (diagonale Gauß-Verteilung)', stage: 'dqr6', sourceId: 'D6-09', equation: 'KL = ½·Σ(μ² + σ² − 1 − ln σ²)', symbols: 'μ, σ: Encoder-Ausgaben, Prior N(0,1). KL = 0 bei μ=0, σ=1.', example: 'μ=2, σ=1 → ½·4 = 2', labId: 'lora-rechner' },
  { id: 'f-reparam', name: 'Reparameterisierungstrick (VAE)', stage: 'dqr6', sourceId: 'D6-09', equation: 'z = μ + σ · ε,   ε ~ N(0, 1)', symbols: 'Zufall ε getrennt von lernbaren μ, σ – Gradient fließt durch.', example: 'μ=1,5, σ=0,5, ε=2 → z = 2,5', labId: 'lora-rechner' },
  { id: 'f-elbo', name: 'ELBO (VAE)', stage: 'dqr6', sourceId: 'D6-09', equation: 'ELBO = E[log p(x|z)] − KL(q(z|x) ‖ p(z))', symbols: 'Rekonstruktion minus Regularisierung zum Prior. Training maximiert ELBO.', example: 'Verlust ≈ Rekonstruktionsfehler + KL.', labId: 'lora-rechner' },
  { id: 'f-softmax', name: 'Softmax', stage: 'dqr6', sourceId: 'D6-10', equation: 'softmax(z)ᵢ = e^zᵢ / Σⱼ e^zⱼ', symbols: 'Wandelt Scores in Wahrscheinlichkeiten, die sich zu 1 summieren.', example: 'Word2Vec: P(Kontextwort | Zielwort).', labId: 'attention-werkbank' },
  { id: 'f-kappa', name: 'Cohen’s Kappa', stage: 'dqr6', sourceId: 'D6-12', equation: 'κ = (p_o − p_e) / (1 − p_e)', symbols: 'p_o: beobachtete Übereinstimmung, p_e: Zufalls-Übereinstimmung.', example: 'p_o=0,85, p_e=0,5 → κ = 0,7', labId: 'rag-werkbank' },
  { id: 'f-ndcg', name: 'nDCG@k (normierter Discounted Cumulative Gain)', stage: 'dqr6', sourceId: 'D6-12', equation: 'nDCG@k = DCG@k / IDCG@k · DCG = Σ relᵢ / log₂(i+1)', symbols: 'Berücksichtigt Relevanzgrade und Position; 1,0 = ideale Rangfolge.', example: 'Besser als Precision@k, wenn Relevanz abgestuft ist.', labId: 'rag-werkbank' },
  { id: 'f-residual', name: 'Residualverbindung', stage: 'dqr6', sourceId: 'D6-15', equation: 'y = F(x) + x · dL/dx = dL/dy · (1 + F′(x))', symbols: 'Shortcut gibt dem Gradienten den Faktor 1.', example: 'x=3, F(x)=−1 → y=2', labId: 'lora-rechner' },
  { id: 'f-discount', name: 'Diskontierung (Reinforcement Learning)', stage: 'dqr5', sourceId: 'D5-08', equation: 'Abgewertete Belohnung = γᵗ · r', symbols: 'γ: Diskontierungsfaktor (0 ≤ γ ≤ 1), t: Schritte bis zur Belohnung.', example: 'γ=0,5, t=3, r=10 → 1,25', labId: 'gini' },
  { id: 'f-perzeptron', name: 'Perzeptron: Summe & Heaviside', stage: 'dqr5', sourceId: 'D5-13', equation: 'Σ = w_A·x_A + w_B·x_B + bias · out = 1 wenn Σ > 0, sonst 0', symbols: 'x: Eingabe, w: lernbares Gewicht, bias: Vorspannung/Empfindlichkeit. Wissen steckt nur in w und bias.', example: 'Pizza: 0,6 − 0,3 + 0,4 + 0 + 0,1 = 0,8 → out 1', labId: 'sigmoid' },
];

export const EXPANSION_GLOSSARY: GlossaryItem[] = [
  { term: 'Mittelwert', stage: 'dqr5', sourceId: 'D5-08', definition: 'Summe aller Werte geteilt durch die Anzahl. Empfindlich gegenüber Ausreißern.' },
  { term: 'Median', stage: 'dqr5', sourceId: 'D5-08', definition: 'Mittlerer Wert der sortierten Daten (Q₂). Robuster als der Mittelwert bei Ausreißern und schiefen Verteilungen.' },
  { term: 'Varianz & Standardabweichung', stage: 'dqr5', sourceId: 'D5-08', definition: 'Varianz mittelt die quadrierten Abweichungen vom Mittelwert; die Standardabweichung σ ist ihre Wurzel und hat die Einheit der Daten.' },
  { term: 'Normalverteilung', stage: 'dqr5', sourceId: 'D5-08', definition: 'Glockenkurve um den Mittelwert μ mit Streuung σ; etwa 68 % der Werte liegen innerhalb von ±1 σ.' },
  { term: 'Korrelation (Pearson)', stage: 'dqr5', sourceId: 'D5-12', definition: 'Koeffizient r ∈ [−1; +1]: Stärke und Richtung der linearen Beziehung zweier Merkmale. Keine Kausalität; in der Prüfung nur deuten.' },
  { term: 'Kovarianz', stage: 'dqr5', sourceId: 'D5-08', definition: 'Misst, wie zwei Merkmale gemeinsam schwanken; Vorzeichen zeigt Richtung, Größe hängt von den Einheiten ab.' },
  { term: 'EDA (Exploratory Data Analysis)', stage: 'dqr5', sourceId: 'D5-08', definition: 'Erste Datenprüfung vor dem Training: Typen, fehlende Werte, Duplikate, Verteilungen und Ausreißer.' },
  { term: 'Min-Max-Skalierung', stage: 'dqr5', sourceId: 'D5-08', definition: 'Abbildung auf den Bereich 0–1 über (x − min)/(max − min). Min/Max nur aus Trainingsdaten nehmen.' },
  { term: 'One-Hot-Encoding', stage: 'dqr5', sourceId: 'D5-08', definition: 'Codierung ordnungsloser Kategorien: je Kategorie eine eigene 0/1-Spalte. Keine Zahlenordnung vorgeben.' },
  { term: 'Pruning (Beschneiden)', stage: 'dqr5', sourceId: 'D5-09', definition: 'Entfernen von Baumteilen, die wenig zur Vorhersage beitragen: Pre-Pruning (max_depth, min_samples_leaf) oder Post-Pruning mit Cost-Complexity.' },
  { term: 'Bagging', stage: 'dqr5', sourceId: 'D5-09', definition: 'Bootstrap Aggregating: Viele Modelle parallel auf Stichproben mit Zurücklegen trainieren und abstimmen. Senkt die Varianz.' },
  { term: 'Boosting', stage: 'dqr5', sourceId: 'D5-09', definition: 'Sequenzielles Training: Jedes Modell korrigiert die Fehler des vorherigen, Fehlerfälle werden schwerer gewichtet. Senkt den Bias.' },
  { term: 'Backpropagation', stage: 'dqr5', sourceId: 'D5-09', definition: 'Rückwärtsrechnung der Gradienten vom Verlust zu jedem Gewicht, damit der Optimierer die Gewichte anpassen kann.' },
  { term: 'Optimierer (SGD, Adam)', stage: 'dqr5', sourceId: 'D5-09', definition: 'Verfahren zur Gewichtsaktualisierung aus den Gradienten. SGD nutzt feste Schrittweite (Lernrate); Adam passt sie pro Parameter an.' },
  { term: 'Early Stopping', stage: 'dqr5', sourceId: 'D5-09', definition: 'Training abbrechen, wenn der Validierungsverlust steigt – Schutz gegen Overfitting.' },
  { term: 'Kernel (Faltungsfilter)', stage: 'dqr5', sourceId: 'D5-09', definition: 'Kleine Gewichtsmaske, die über das Bild gleitet: elementweise multiplizieren und summieren ergibt die Feature Map.' },
  { term: 'Feature Map', stage: 'dqr5', sourceId: 'D5-09', definition: 'Ausgabe einer Faltung: Für jede Position ein Wert, der die Stärke eines gelernten Merkmals zeigt.' },
  { term: 'Pooling', stage: 'dqr5', sourceId: 'D5-09', definition: 'Verkleinerung der Feature Map, z. B. Max-Pooling ersetzt jedes 2×2-Fenster durch sein Maximum.' },
  { term: '1D-CNN', stage: 'dqr5', sourceId: 'D5-09', definition: 'CNN mit einer Achse (Zeit statt Höhe/Breite): Der Filter sucht Muster im Verlauf von Zeitreihen.' },
  { term: 'ISO 25010', stage: 'dqr5', sourceId: 'D5-10', definition: 'Norm für die Softwarequalität mit neun Merkmalen (Funktionalität, Zuverlässigkeit, Benutzbarkeit, Sicherheit, Wartbarkeit u. a.).' },
  { term: 'Akzeptanzkriterium', stage: 'dqr5', sourceId: 'D5-10', definition: 'Überprüfbare Bedingung dafür, dass eine Anforderung erfüllt ist – z. B. ein automatischer Test oder ein beschriebener manueller Schritt.' },
  { term: 'ELBO', stage: 'dqr6', sourceId: 'D6-09', definition: 'Evidence Lower Bound: Trainingsziel des VAE aus Rekonstruktionsgüte minus KL-Regularisierung zum Prior.' },
  { term: 'KL-Divergenz', stage: 'dqr6', sourceId: 'D6-09', definition: 'Maß dafür, wie weit eine Verteilung vom Prior N(0,1) abweicht; im VAE als Regularisierung im Verlust.' },
  { term: 'Reparameterisierungstrick', stage: 'dqr6', sourceId: 'D6-09', definition: 'z = μ + σ·ε trennt Zufall (ε) von lernbaren Parametern, damit Gradienten durch den Sampling-Schritt fließen.' },
  { term: 'Skip-Gram', stage: 'dqr6', sourceId: 'D6-10', definition: 'Word2Vec-Variante: Sagt Kontextwörter aus einem Zielwort voraus. Gut für seltene Wörter.' },
  { term: 'CBOW', stage: 'dqr6', sourceId: 'D6-10', definition: 'Continuous Bag-of-Words: Sagt das Zielwort aus seinen Kontextwörtern voraus (umgekehrte Richtung zu Skip-Gram).' },
  { term: 'Negative Sampling', stage: 'dqr6', sourceId: 'D6-10', definition: 'Training gegen wenige zufällig gezogene Negativbeispiele statt gegen das ganze Vokabular – schnell und wirksam.' },
  { term: 'Positionale Kodierung', stage: 'dqr6', sourceId: 'D6-11', definition: 'Sinus-/Kosinus-Kodierung der Token-Position in den Vektor, damit der Transformer Wortreihenfolgen unterscheiden kann.' },
  { term: 'Multi-Head Attention', stage: 'dqr6', sourceId: 'D6-11', definition: 'Mehrere Attention-Köpfe mit d_k = d_model/h arbeiten parallel und verfolgen verschiedene Aspekte; Ergebnisse werden konkateniert.' },
  { term: 'Gold-Set', stage: 'dqr6', sourceId: 'D6-12', definition: 'Kuratierter, menschlich geprüfter Referenzdatensatz zur Evaluation – Grundlage für Metriken und Judge-Kalibrierung.' },
  { term: 'Bootstrap (Evaluation)', stage: 'dqr6', sourceId: 'D6-12', definition: 'Stichproben mit Zurücklegen, um die Streuung einer Messung (z. B. eines Scores) abzuschätzen.' },
  { term: 'Skill (Agenten)', stage: 'dqr6', sourceId: 'D6-13', definition: 'Wiederverwendbare Fachanweisung (Prompt mit Regeln) für einen Agenten – Wissen, keine ausführbare Funktion.' },
  { term: 'MCP (Model Context Protocol)', stage: 'dqr6', sourceId: 'D6-13', definition: 'Standard-Schnittstelle, über die Agenten Werkzeuge, Datenquellen und Ressourcen anschließen.' },
  { term: 'ReAct', stage: 'dqr6', sourceId: 'D6-13', definition: 'Schleife aus Denken (Reasoning) und Handeln (Acting): Der Agent begründet, ruft ein Tool auf und beobachtet das Ergebnis.' },
  { term: 'Chunking & Overlap', stage: 'dqr6', sourceId: 'D6-14', definition: 'Zerlegung von Text in überlappende Stücke für RAG; Overlap verhindert, dass Gedankengänge an Grenzen verloren gehen.' },
  { term: 'OCR', stage: 'dqr6', sourceId: 'D6-14', definition: 'Optical Character Recognition: Erkennung von Text in Bildern/Scans (z. B. PaddleOCR-VL in der PDF-Pipeline).' },
  { term: 'Superposition', stage: 'dqr6', sourceId: 'D6-15', definition: 'Netze speichern mehr Merkmale, als Dimensionen vorhanden sind, indem sie diese als überlagerte Richtungen kodieren.' },
  { term: 'Exploration & Exploitation', stage: 'dqr5', sourceId: 'D5-08', definition: 'Exploration: neue Handlungen ausprobieren. Exploitation: bisher beste Handlung wiederholen. Kernspannung des bestärkenden Lernens.' },
  { term: 'Diskontierungsfaktor γ', stage: 'dqr5', sourceId: 'D5-08', definition: 'Wertet ferne Belohnungen ab: γᵗ·r. γ nahe 1 bedeutet weitblickend, γ nahe 0 kurzsichtig.' },
  { term: 'Perzeptron', stage: 'dqr5', sourceId: 'D5-13', definition: 'Einfachstes künstliches Neuron (Rosenblatt, 1956): gewichtete Summe Σ = Σ wᵢ·xᵢ + bias, dann harte Entscheidung per Heaviside-Funktion. Schafft OR/AND/NOT, aber kein XOR.' },
  { term: 'Heaviside-Step-Funktion', stage: 'dqr5', sourceId: 'D5-13', definition: 'Aktivierungsfunktion des Perzeptrons: out = 1, wenn Σ > 0, sonst out = 0. Die Linie Σ = 0 ist die Entscheidungsgrenze.' },
  { term: 'Bias (drei Bedeutungen)', stage: 'dqr5', sourceId: 'D5-13', definition: '1) Beim Neuron: Vorspannung/Empfindlichkeit, verschiebt die Schwelle. 2) Im Bias-Varianz-Tradeoff: systematischer Fehler zu einfacher Modelle. 3) Verzerrter Datensatz. Immer am Kontext unterscheiden.' },
  { term: 'Hidden Layer (versteckte Schicht)', stage: 'dqr5', sourceId: 'D5-13', definition: 'Zwischenschicht eines neuronalen Netzes zwischen Eingabe und Ausgabe. Sie erlaubt gebogene Entscheidungsgrenzen – z. B. löst sie das XOR-Problem, das ein einzelnes Neuron nicht schafft.' },
  { term: 'Verschachtelte Verzweigung', stage: 'dqr5', sourceId: 'D5-11', definition: 'if/elif/else-Kette oder if in if: Genau ein Ast läuft pro Fall. Jeder Knoten eines Entscheidungsbaums lässt sich so als Code umsetzen; zwei getrennte ifs dagegen können widersprüchliche Ausgaben erzeugen.' },
];

export const EXPANSION_PYTHON_EXERCISES: PythonExercise[] = [
  {
    id: 'for-summe',
    title: 'for-Schleife: Summe mit Schrittweite',
    stage: 'dqr5',
    level: 'anfaenger',
    topic: 'for, range & Akkumulator',
    sourceId: 'D5-11',
    steps: [
      ['range mit Schrittweite', 'range(2, 7, 2) erzeugt 2, 4, 6 – Start, Stopp (exklusiv), Schritt.'],
      ['Akkumulator führen', 'summe += i addiert den aktuellen Wert zur laufenden Summe.'],
    ],
    task: 'Summiere alle Werte aus range(2, 7, 2) und gib die Summe aus. Erwartet wird 12.',
    starter: `summe = 0

# TODO: Schleife ueber range(2, 7, 2) und summe += i.
pass

print(summe)`,
    solution: `summe = 0

for i in range(2, 7, 2):
    summe += i

print(summe)`,
    hint: 'for i in range(2, 7, 2): und eingerückt summe += i.',
    expected: ['12'],
    lessonId: 'python-grundlagen-oop',
  },
  {
    id: 'while-zaehlen',
    title: 'while-Schleife: Schritte bis zur Bedingung',
    stage: 'dqr5',
    level: 'anfaenger',
    topic: 'while & Abbruchbedingung',
    sourceId: 'D5-11',
    steps: [
      ['Bedingung prüfen', 'while läuft, solange x > 0 gilt.'],
      ['Zähler mitführen', 'schritte += 1 zählt jeden Durchlauf; x = x // 2 halbiert ganzzahlig.'],
    ],
    task: 'Halbiere x = 10 so oft ganzzahlig, bis x gleich 0 ist. Zähle die Schritte und gib die Anzahl aus. Erwartet wird 4.',
    starter: `x = 10
schritte = 0

# TODO: while-Schleife, solange x > 0: x = x // 2 und schritte += 1.
pass

print(schritte)`,
    solution: `x = 10
schritte = 0

while x > 0:
    x = x // 2
    schritte += 1

print(schritte)`,
    hint: 'while x > 0: – eingerückt beide Anweisungen.',
    expected: ['4'],
    lessonId: 'python-grundlagen-oop',
  },
  {
    id: 'if-entscheidungen',
    title: 'Verzweigungen: if, elif und else',
    stage: 'dqr5',
    level: 'anfaenger',
    topic: 'if / elif / else',
    sourceId: 'D5-11',
    steps: [
      ['Grenzen festlegen', 'if prueft die erste Bedingung, elif die nächste, else greift sonst.'],
      ['Nur ein Ast läuft', 'Sobald eine Bedingung wahr ist, springt Python zum Ende der Verzweigung.'],
    ],
    task: 'Für temperatur = 28 gib "heiss" aus, wenn sie über 25 liegt, "warm" bei mindestens 15, sonst "kalt". Erwartet wird heiss.',
    starter: `temperatur = 28

# TODO: if / elif / else mit print("heiss"), print("warm"), print("kalt").
pass`,
    solution: `temperatur = 28

if temperatur > 25:
    print("heiss")
elif temperatur >= 15:
    print("warm")
else:
    print("kalt")`,
    hint: 'if temperatur > 25: print("heiss") ... elif ... else ...',
    expected: ['heiss'],
    lessonId: 'python-grundlagen-oop',
  },
  {
    id: 'mittelwert-funktion',
    title: 'Funktionen: Mittelwert einer Liste',
    stage: 'dqr5',
    level: 'anfaenger',
    topic: 'def, return, len, sum',
    sourceId: 'D5-11',
    steps: [
      ['Funktion definieren', 'def mittelwert(werten): nimmt eine Liste entgegen.'],
      ['Return statt print', 'Gib sum(werten) / len(werten) zurück und drucke erst das Ergebnis der Aufrufs.'],
    ],
    task: 'Definiere mittelwert(werten) und gib mittelwert([4, 6, 8, 10]) aus. Erwartet wird 7.',
    starter: `# TODO: def mittelwert(werten): mit return sum(werten) / len(werten).
pass

print(mittelwert([4, 6, 8, 10]))`,
    solution: `def mittelwert(werten):
    return sum(werten) / len(werten)


print(mittelwert([4, 6, 8, 10]))`,
    hint: 'def mittelwert(werten): eingerückt return sum(werten) / len(werten).',
    expected: ['7'],
    lessonId: 'python-grundlagen-oop',
  },
  {
    id: 'klassifizieren',
    title: 'Klassifizieren mit einer Schwelle',
    stage: 'dqr5',
    level: 'fortgeschritten',
    topic: 'if & Schwellenwert',
    sourceId: 'D5-01',
    steps: [
      ['Score in Klasse', 'Ein Score ab 0,5 gilt als positiv – wie die Sigmoid-Schwelle in der Klassifikation.'],
      ['Entscheidung ausgeben', 'if score >= 0.5: print("positiv") else: print("negativ").'],
    ],
    task: 'Für score = 0,7 gib "positiv" aus, wenn score >= 0,5, sonst "negativ". Erwartet wird positiv.',
    starter: `score = 0.7

# TODO: if / else mit der Schwelle 0.5.
pass`,
    solution: `score = 0.7

if score >= 0.5:
    print("positiv")
else:
    print("negativ")`,
    hint: 'if score >= 0.5: print("positiv") else: print("negativ").',
    expected: ['positiv'],
    lessonId: 'logistische-sigmoid',
  },
  {
    id: 'gradientenschritt',
    title: 'Training: Fehler halbieren bis zur Grenze',
    stage: 'dqr5',
    level: 'fortgeschritten',
    topic: 'while & Trainingsidee',
    sourceId: 'D5-09',
    steps: [
      ['Fehlergrenze', 'Das Training läuft, solange fehler > 0,05 gilt.'],
      ['Schritt zählen', 'Jeder Durchlauf halbiert fehler und erhöht schritte.'],
    ],
    task: 'Halbiere fehler = 1,0 solange fehler > 0,05 ist. Gib die Anzahl der Schritte aus. Erwartet wird 5.',
    starter: `fehler = 1.0
schritte = 0

# TODO: while-Schleife mit fehler = fehler / 2 und schritte += 1.
pass

print(schritte)`,
    solution: `fehler = 1.0
schritte = 0

while fehler > 0.05:
    fehler = fehler / 2
    schritte += 1

print(schritte)`,
    hint: 'while fehler > 0.05: – eingerückt fehler = fehler / 2 und schritte += 1.',
    expected: ['5'],
    lessonId: 'backpropagation-optimierer',
  },
  {
    id: 'residuen-rechnen',
    title: 'Residuen mit einer Funktion berechnen',
    stage: 'dqr5',
    level: 'fortgeschritten',
    topic: 'Funktionen & Regression',
    sourceId: 'D5-12',
    steps: [
      ['Residuum definieren', 'def residuum(ist, vorher): return ist - vorher – Istwert minus Vorhersage.'],
      ['Aufrufen', 'print(residuum(45, 40)) gibt 5.'],
    ],
    task: 'Definiere residuum(ist, vorher) und gib residuum(45, 40) aus. Erwartet wird 5.',
    starter: `# TODO: def residuum(ist, vorher): mit return.
pass

print(residuum(45, 40))`,
    solution: `def residuum(ist, vorher):
    return ist - vorher


print(residuum(45, 40))`,
    hint: 'return ist - vorher (nicht umgekehrt).',
    expected: ['5'],
    lessonId: 'regression-multilinear',
  },
  {
    id: 'listen-rechnen',
    title: 'Listen: Länge, Maximum und Sortierung',
    stage: 'dqr5',
    level: 'anfaenger',
    topic: 'Listen & eingebaute Funktionen',
    sourceId: 'D5-11',
    steps: [
      ['len, max, min', 'len(werte) zählt die Einträge, max(werte) gibt den größten Wert.'],
      ['sorted', 'sorted(werte) liefert eine aufsteigende Kopie der Liste.'],
    ],
    task: 'Für werte = [8, 3, 12, 5] gib zuerst len(werte) und dann max(werte) aus. Erwartet wird 4, dann 12.',
    starter: `werte = [8, 3, 12, 5]

# TODO: print(len(werte)) und print(max(werte)).
pass`,
    solution: `werte = [8, 3, 12, 5]

print(len(werte))
print(max(werte))`,
    hint: 'Zwei print-Aufrufe: erst len, dann max.',
    expected: ['4', '12'],
    lessonId: 'python-grundlagen-oop',
  },
  {
    id: 'perzeptron-rechnen',
    title: 'Perzeptron: Pizza-Summe & Heaviside rechnen',
    stage: 'dqr5',
    level: 'anfaenger',
    topic: 'Gewichtete Summe & if (Perzeptron)',
    sourceId: 'D5-13',
    steps: [
      ['Gewichte mit Vorzeichen', 'summe = hunger*0.6 + regen*(-0.3) + lust*0.4 + hamburger*(-0.5) + 0.1. Negative Gewichte hemmen.'],
      ['Heaviside anwenden', 'if summe > 0: print(1), sonst print(0). Erst die gerundete Summe ausgeben.'],
    ],
    task: 'Die Inputs stehen schon im Code (Hunger, Regen, Pizza-Lust, Hamburger). Berechne Σ mit den Gewichten +0,6 / −0,3 / +0,4 / −0,5 und bias +0,1, gib Σ gerundet auf 1 Nachkommastelle aus, danach 1 wenn Σ > 0, sonst 0. Erwartet wird 0,8, dann 1.',
    starter: `hunger = 1
regen = 1
lust = 1
hamburger = 0

# TODO: summe mit den Gewichten und bias berechnen,
# dann print(round(summe, 1)) und per if 1 oder 0 ausgeben.
pass`,
    solution: `hunger = 1
regen = 1
lust = 1
hamburger = 0

summe = hunger * 0.6 + regen * (-0.3) + lust * 0.4 + hamburger * (-0.5) + 0.1
print(round(summe, 1))
if summe > 0:
    print(1)
else:
    print(0)`,
    hint: 'summe = hunger * 0.6 + regen * (-0.3) + lust * 0.4 + hamburger * (-0.5) + 0.1 – Vorzeichen nicht vergessen.',
    expected: ['0.8', '1'],
    testCases: [
      { label: 'Kontrolle: Hunger und Regen an, keine Pizza-Lust, Hamburger an', assignments: { hunger: 1, regen: 1, lust: 0, hamburger: 1 }, expected: ['-0.1', '0'] },
      { label: 'Kontrolle: alle Eingaben 0 (nur der Bias zählt)', assignments: { hunger: 0, regen: 0, lust: 0, hamburger: 0 }, expected: ['0.1', '1'] },
      { label: 'Kontrolle: nur Pizza-Lust an', assignments: { hunger: 0, regen: 0, lust: 1, hamburger: 0 }, expected: ['0.5', '1'] },
    ],
    lessonId: 'perzeptron-neuron',
  },
  {
    id: 'sicherheit-verzweigung',
    title: 'Verzweigung: Sicherheit in drei Bereiche einordnen',
    stage: 'dqr5',
    level: 'anfaenger',
    topic: 'if / elif / else & Grenzen',
    sourceId: 'D5-11',
    steps: [
      ['Grenzen in Reihenfolge', 'Ab 90 automatisch uebernehmen, ab 60 Mensch pruefen, sonst verwerfen. Die grosse Grenze zuerst pruefen.'],
      ['Genau ein Ast', 'if / elif / else-Kette: Sobald ein Ast laeuft, endet die Verzweigung. Keine doppelten Ausgaben.'],
    ],
    task: 'Die Variable sicherheit steht schon im Code. Gib "automatisch uebernehmen" aus bei sicherheit >= 90, "Mensch pruefen" bei mindestens 60, sonst "verwerfen". Erwartet wird fuer 95: automatisch uebernehmen.',
    starter: `sicherheit = 95

# TODO: if / elif / else mit den Grenzen 90 und 60 und den drei Ausgaben.
pass`,
    solution: `sicherheit = 95

if sicherheit >= 90:
    print("automatisch uebernehmen")
elif sicherheit >= 60:
    print("Mensch pruefen")
else:
    print("verwerfen")`,
    hint: 'if sicherheit >= 90: ... elif sicherheit >= 60: ... else: ...',
    expected: ['automatisch uebernehmen'],
    testCases: [
      { label: 'Kontrolle: sicherheit = 72 (Pruef-Bereich)', assignments: { sicherheit: 72 }, expected: ['Mensch pruefen'] },
      { label: 'Kontrolle: sicherheit = 40 (verwerfen)', assignments: { sicherheit: 40 }, expected: ['verwerfen'] },
      { label: 'Kontrolle: sicherheit = 90 (Grenze: ab 90 zaehlt)', assignments: { sicherheit: 90 }, expected: ['automatisch uebernehmen'] },
      { label: 'Kontrolle: sicherheit = 60 (Grenze: ab 60 zaehlt)', assignments: { sicherheit: 60 }, expected: ['Mensch pruefen'] },
    ],
    lessonId: 'verzweigungen-verschachtelt',
  },
];
