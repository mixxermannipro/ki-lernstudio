import { ALL_LESSONS } from './catalog';
import { ALL_FORMULAS } from './referenceAndExam';
import type { DqrStage } from '../types/learning';

export interface StudyNote {
  id: string;
  lessonId: string;
  title: string;
  stage: DqrStage;
  ihkArea: string;
  sourceId: string;
  merksatz: string;
  stichpunkte: string[];
  pruefungstipp: string;
  stolperfalle: string;
  formel?: string;
  formelSymbole?: string;
  fachbegriffe: string[];
}

export interface Flashcard {
  id: string;
  stage: DqrStage;
  category: 'Begriff' | 'Formel' | 'Rechenweg' | 'Prüfungsfalle' | 'Architektur';
  pruefungsrelevant: boolean;
  front: string;
  back: string;
  hint?: string;
  lessonId?: string;
  sourceId?: string;
}

/** Curated school-notebook study notes (Hefteinträge) for the highest-yield exam lessons. */
const CURATED_NOTE_OVERRIDES: Record<
  string,
  Pick<StudyNote, 'merksatz' | 'pruefungstipp' | 'stichpunkte'>
> = {
  landkarte: {
    merksatz:
      'Überwachtes Lernen braucht Labels (Zielwerte), unüberwachtes sucht Struktur ohne Labels, Reinforcement Learning lernt über Belohnungen.',
    stichpunkte: [
      'Klassifikation: diskrete Klassen (z. B. Defekt / OK).',
      'Regression: kontinuierliche Zahlenwerte (z. B. Preis, Temperatur).',
      'Clustering: ähnliche Punkte automatisch gruppieren (z. B. k-Means, DBSCAN).',
      'Vor jedem Training: Datenqualität prüfen (Lücken, Dubletten, Ausreißer, Zielspalte).',
    ],
    pruefungstipp:
      'Begründe die Lernart in der Klausur immer anhand der Frage: „Liegt eine Zielspalte (Label) vor und ist sie eine Kategorie oder eine Zahl?“',
  },
  'skalierung-knn': {
    merksatz:
      'Fit immer nur auf Trainingsdaten — Transform auf Train, Validation und Test. Sonst entsteht Data Leakage.',
    stichpunkte: [
      'z-Score-Standardisierung: z = (x − μ) / σ bringt Merkmale auf Mittelwert 0 und Std 1.',
      'Robuste Skalierung nutzt Median und IQR — unempfindlich gegen Ausreißer.',
      'Distanzbasierte Verfahren (kNN, k-Means, SVM, PCA) brauchen skalierte Merkmale.',
      'Euklidische Distanz: √(Δx² + Δy²); Manhattan-Distanz: |Δx| + |Δy|.',
    ],
    pruefungstipp:
      'Bei Rechenaufgaben erst prüfen, ob die Aufgabe nach Trainings- oder Test-μ fragt: es wird immer der Trainings-μ und Trainings-σ eingesetzt!',
  },
  'boxplot-ausreisser': {
    merksatz:
      'Tukey-Zäune sind nur Prüfgrenzen — die Whisker enden immer beim letzten echten Messwert innerhalb der Zäune.',
    stichpunkte: [
      'IQR = Q₃ − Q₁ beschreibt die Streuung der mittleren 50 % der Daten.',
      'Unterer Zaun: G₁ = Q₁ − 1,5 · IQR | Oberer Zaun: G₂ = Q₃ + 1,5 · IQR.',
      'Werte außerhalb von [G₁, G₂] sind mögliche Ausreißer (einzeln markiert).',
      'Median (Q₂) ist robuster gegenüber Ausreißern als der Mittelwert.',
    ],
    pruefungstipp:
      'Klassische Prüfungsfalle: „Wo endet der obere Whisker?“ → Nie einfach G₂ abschreiben, sondern den größten realen Wert ≤ G₂ heraussuchen!',
  },
  'metriken-fehlerkosten': {
    merksatz:
      'Precision fragt „Wie viele Alarme stimmen?“ (TP/(TP+FP)), Recall fragt „Wie viele echte Fälle wurden gefunden?“ (TP/(TP+FN)).',
    stichpunkte: [
      'F1-Score ist das harmonische Mittel: 2·TP / (2·TP + FP + FN).',
      'Accuracy täuscht bei stark unausgeglichenen Klassen (Imbalanced Data).',
      'Fehlerkosten: Gesamtkosten = FN · c_FN + FP · c_FP.',
      'Senkst du die Schwelle τ, steigt Recall (oder bleibt gleich) — FP und Fehlalarme steigen meist ebenfalls.',
    ],
    pruefungstipp:
      'In IHK-Situationsaufgaben die wirtschaftlich beste Schwelle über die Fehlerkosten berechnen — nicht über die höchste Accuracy.',
  },
  'datenaufteilung-leakage': {
    merksatz:
      'Train für Parameter, Validation für Modellwahl & Schwelle, Test genau einmal für die finale Bewertung.',
    stichpunkte: [
      'Zeitreihen niemals zufällig mischen → immer chronologisch trennen (Vergangenheit → Zukunft).',
      'Gruppen (z. B. Patienten, Maschinen) mit GroupKFold zusammenhalten, sonst überlernt das Modell Identitäten.',
      'Bei unausgeglichenen Klassen: stratifizierten Split nutzen.',
      'Data Leakage führt zu unrealistisch guten Testwerten, die in der Praxis einbrechen.',
    ],
    pruefungstipp:
      'Nenne bei Leakage-Fragen konkret: Was ist geleakt (z. B. Test-Mittelwert beim Skalieren) und wie behebst du es (Pipeline mit fit nur auf Train)?',
  },
  'baeume-forest': {
    merksatz:
      'Ein Split ist genau dann gut, wenn die gewichtete Kinder-Unreinheit deutlich kleiner ist als die Unreinheit des Elternknotens.',
    stichpunkte: [
      'Gini-Unreinheit: G = 1 − Σ pᵢ² (0 = rein, 0,5 = maximale Mischung bei 2 Klassen).',
      'Gewichteter Split: G_split = (n_links/n)·G_links + (n_rechts/n)·G_rechts.',
      'Gain: ΔG = G_Eltern − G_split.',
      'Random Forest kombiniert viele tiefe Bäume (Bagging + zufällige Feature-Auswahl) → senkt Varianz.',
    ],
    pruefungstipp:
      'Niemals den ungewichteten Durchschnitt von G_links und G_rechts bilden — immer mit n_Kind / n_gesamt multiplizieren!',
  },
  'perzeptron-neuron': {
    merksatz:
      'Ein Perzeptron summiert Eingabe × Gewicht plus Bias und feuert (out = 1), sobald Σ > 0 ist. Das Wissen steckt nur in den Gewichten und im Bias.',
    stichpunkte: [
      'Σ = w_A·x_A + w_B·x_B + bias; Heaviside: Σ > 0 → out 1, sonst out 0.',
      'OR: w = 0,5/0,5, bias 0 · AND: w = 0,5/0,5, bias −0,5 · NOT: w = −1, bias 1.',
      'Positive Gewichte verstärken, negative hemmen (Pizza: Regen −0,3, Hamburger −0,5).',
      'XOR schafft kein einzelnes Neuron (keine trennende Gerade) → versteckte Schicht: 2 Hidden- + 1 Output-Neuron.',
      'Drei Bias-Begriffe trennen: Neuron-Bias (Vorspannung) ≠ Bias-Varianz ≠ verzerrter Datensatz.',
    ],
    pruefungstipp:
      'In Rechenaufgaben zuerst Σ mit allen Vorzeichen und dem Bias hinschreiben, dann erst mit 0 vergleichen – der häufigste Fehler ist der vergessene Bias oder ein weggelassenes negatives Gewicht.',
  },
  'verzweigungen-verschachtelt': {
    merksatz:
      'Eine if/elif/else-Kette lässt genau einen Ast laufen – jeder Fall bekommt genau eine Ausgabe. Jeder Entscheidungsbaum ist eine verschachtelte Verzweigung.',
    stichpunkte: [
      'Sicherheit: ab 90 übernehmen, ab 60 Mensch prüfen, darunter verwerfen (Grenzen mit >=).',
      'Reihenfolge zählt: Die 90er-Grenze vor der 60er-Grenze prüfen.',
      'Zwei getrennte ifs können bei sicherheit = 50 zwei widersprüchliche Ausgaben erzeugen – Bug!',
      'Baum-Beispiel: hoeheZuBreite ≤ 1,410 → Tasse; ≤ 5,050 → Schere; sonst Stift.',
    ],
    pruefungstipp:
      'Bei Code-Leseaufgaben jeden Testwert von Hand durch die Kette schicken und notieren, welcher Ast greift – und bei „ab …“ immer >= statt > nehmen.',
  },
  'logistische-regression': {
    merksatz:
      'Die Sigmoid-Funktion drückt jeden Rohwert (Logit z ∈ ℝ) glatt in eine Wahrscheinlichkeit σ(z) ∈ (0, 1).',
    stichpunkte: [
      'σ(z) = 1 / (1 + e⁻ᶻ); bei z = 0 gilt immer σ(0) = 0,5.',
      'Positive Logits → Wahrscheinlichkeit > 0,5; negative Logits → < 0,5.',
      'Die Entscheidungsschwelle τ übersetzt Wahrscheinlichkeit in Klasse (0 oder 1).',
      'Die Wahl von τ richtet sich nach dem Kostenverhältnis von FN und FP.',
    ],
    pruefungstipp:
      'Merke die Ankerwerte: σ(0) = 0,5 | σ(2) ≈ 0,88 | σ(−2) ≈ 0,12 | σ(4) ≈ 0,98.',
  },
  'pca-varianz': {
    merksatz:
      'PCA dreht das Koordinatensystem in die Richtungen größter Varianz — vorab immer standardisieren!',
    stichpunkte: [
      'Erklärte Varianz der ersten k Komponenten: (λ₁ + … + λₖ) / Σ λᵢ.',
      'Eigenwerte immer absteigend sortieren.',
      'PCA ist unüberwacht: Sie ignoriert die Zielspalte (Labels).',
      'Ohne Skalierung dominieren Merkmale mit großen Einheiten (z. B. Gehalt in € vs. Alter in Jahren).',
    ],
    pruefungstipp:
      'Begründe die Wahl von k mit dem Zielwert (z. B. „mindestens 90 % erklärte Varianz“) und rechne die kumulierte Summe sauber vor.',
  },
  'regression-interaktion': {
    merksatz:
      'Residuum ist immer Istwert minus Vorhersage (eᵢ = yᵢ − ŷᵢ). R² kann auf Testdaten auch negativ sein.',
    stichpunkte: [
      'MAE = Σ|eᵢ| / n (robuster gegen Ausreißer, gleiche Einheit wie y).',
      'MSE = Σeᵢ² / n (bestraft große Fehler quadratisch) | RMSE = √MSE.',
      'R² = 1 − SSE / SST: vergleicht dein Modell mit der einfachen Mittelwert-Basislinie.',
      'R² = 0 heißt „so gut wie der Mittelwert“; R² < 0 heißt „schlechter als der Mittelwert“.',
    ],
    pruefungstipp:
      'Schreibe bei MAE/RMSE immer die Einheit von y dazu, bei MSE die Einheit zum Quadrat!',
  },
  'batch-normalization': {
    merksatz:
      'BatchNorm normalisiert spaltenweise je Neuron. Im Training zählen Batch-Statistiken, in der Inferenz (model.eval()) die gespeicherten Running Stats.',
    stichpunkte: [
      '4 Schritte: (1) μ und σ² je Spalte, (2) ẑ = (z − μ)/√(σ²+ε), (3) y = γ·ẑ + β, (4) Running Stats aktualisieren.',
      'Pro Neuron entstehen 2 lernbare Parameter: γ (Skalierung) und β (Verschiebung).',
      'ε (z. B. 1e−5) verhindert Division durch Null.',
      'Ohne model.eval() hängen Einzelvorhersagen von anderen Beispielen im Batch ab.',
    ],
    pruefungstipp:
      'In der Prüfung klar trennen: Was wird gelernt (γ, β) vs. was wird nur geschätzt und eingefroren (running_mean, running_var)?',
  },
  'pytorch-cnn-transfer': {
    merksatz:
      'CNN-Ausgabegröße je Dimension: floor((N + 2·P − K) / S) + 1. Bei Batches ohne drop_last zählt der Rest als eigener Batch.',
    stichpunkte: [
      'N = Eingangsgröße, K = Kernelgröße, P = Padding, S = Stride.',
      'Same-Padding bei S = 1: P = (K − 1) / 2 erhält die räumliche Größe.',
      'MaxPooling halbiert bei K = 2, S = 2, P = 0 die Kantenlänge.',
      'Anzahl Batches ohne drop_last = ceil(N / batch_size).',
    ],
    pruefungstipp:
      'Bei „drop_last=False“ den Rest nie einfach wegwerfen! 250 / 32 = 7,8125 → 8 Batches (letzter Batch hat 26 Bilder).',
  },
  'transformer-vit': {
    merksatz:
      'Scaled Dot-Product Attention skaliert QKᵀ durch √dₖ, damit Softmax nicht in flache Sättigungsbereiche kippt.',
    stichpunkte: [
      'Attention(Q, K, V) = Softmax(QKᵀ / √dₖ + Maske) · V.',
      'Kausale Maske im Decoder setzt zukünftige Positionen vor Softmax auf −∞ → Gewicht 0.',
      'Next-Token Cross-Entropy Loss: L = −ln(p_wahr); Perplexity = e^L.',
      'ViT zerlegt ein Bild H×W in Patches P×P: Anzahl Tokens = (H/P)·(W/P) + 1 ([CLS]-Token).',
    ],
    pruefungstipp:
      'Softmax-Gewichte müssen sich pro Zeile immer zu exakt 1 summieren (100 %). Das ist deine beste Selbstkontrolle!',
  },
  'lora-anpassung': {
    merksatz:
      'LoRA friert die große Gewichtsmatrix W ein und lernt nur zwei kleine Matrizen ΔW = B · A mit niedrigem Rang r.',
    stichpunkte: [
      'Basisparameter W: Zeilen × Spalten (eingefroren, kein Optimizer-State).',
      'Adapterparameter: B (Zeilen × r) + A (r × Spalten) = r · (Zeilen + Spalten).',
      'Reduziert VRAM und Trainingszeit massiv gegenüber Full Fine-Tuning.',
      'LoRA ändert Stil/Verhalten/Format — für tagesaktuelle Fakten ist RAG meist besser.',
    ],
    pruefungstipp:
      'Unterscheide in der Klausur sauber: „Wann Prompting, wann RAG, wann LoRA?“ (Fakten → RAG, Format/Domänenstil → LoRA, schnelle Tests → Prompting).',
  },
  'rag-llm-evaluation': {
    merksatz:
      'Bewerte Retrieval (P@k, R@k, RR) und Antwortbildung (Faithfulness) immer getrennt — sonst suchst du Fehler an der falschen Stelle.',
    stichpunkte: [
      'Precision@k = relevante Treffer in Top-k / k.',
      'Recall@k = relevante Treffer in Top-k / |Gold-Set|.',
      'Reciprocal Rank (RR) = 1 / Rang des ersten relevanten Treffers.',
      'Faithfulness = im Kontext belegte Aussagen / alle Aussagen der Antwort.',
    ],
    pruefungstipp:
      'Wenn R@k niedrig ist, hilft kein besserer Prompt — dann musst du Chunking, Embeddings oder Hybrid-Suche (BM25 + Vektor) verbessern!',
  },
  'bi-cross-encoder-rag': {
    merksatz:
      'Two-Stage RAG verbindet Tempo und Präzision: Bi-Encoder holt breit vor (Recall), Cross-Encoder sortiert genau nach (Precision).',
    stichpunkte: [
      'Bi-Encoder kodiert Frage und Dokument getrennt → 1 Durchlauf + schnelle Vektorsuche.',
      'Cross-Encoder liest Frage + Dokument gemeinsam → k Durchläufe, viel genauere Bewertung.',
      'Gesamtlatenz: t_Bi + k · t_Cross.',
      'Wichtig: Relevanz ≠ Zustimmung (ein Text kann widersprechen und trotzdem hochrelevant sein).',
    ],
    pruefungstipp:
      'Nenne bei Architekturentscheidungen immer den Trade-off zwischen Recall, Precision und Latenz.',
  },
};

export const ALL_STUDY_NOTES: StudyNote[] = ALL_LESSONS.map((lesson) => {
  const override = CURATED_NOTE_OVERRIDES[lesson.id];
  const fallbackStichpunkte = lesson.steps.map((s) => `${s.title}: ${s.body.split('.')[0]}.`);
  const fallbackMerksatz = lesson.intro.split('. ')[0].trim().replace(/\.?$/, '.');
  return {
    id: `note-${lesson.id}`,
    lessonId: lesson.id,
    title: lesson.title,
    stage: lesson.stage,
    ihkArea: lesson.ihkArea,
    sourceId: lesson.sourceId,
    merksatz: override?.merksatz ?? fallbackMerksatz,
    stichpunkte: override?.stichpunkte ?? fallbackStichpunkte,
    pruefungstipp:
      override?.pruefungstipp ??
      `Prüfe im Examen besonders den Bezug zu ${lesson.ihkArea} und begründe jede Methodenwahl anhand von Daten, Risiko und Kosten.`,
    stolperfalle: lesson.commonMistake,
    formel: lesson.formula,
    formelSymbole: lesson.formulaSymbols,
    fachbegriffe: Array.from(new Set([...(lesson.keywords ?? []).slice(0, 6)])),
  };
});

/** Curated high-yield flashcards for IHK DQR 5 & DQR 6 exam mastery. */
const CURATED_FLASHCARDS: Flashcard[] = [
  {
    id: 'fc-leakage',
    stage: 'dqr5',
    category: 'Prüfungsfalle',
    pruefungsrelevant: true,
    front: 'Was ist Data Leakage und wie verhinderst du es beim Skalieren?',
    back: 'Informationen aus Validation- oder Testdaten fließen ungewollt ins Training ein (z. B. Mittelwert/Std über den gesamten Datensatz berechnen). Lösung: Scaler/Imputer immer nur mit fit() auf Trainingsdaten anpassen und danach mit transform() auf Val/Test anwenden.',
    hint: 'Stichwort: fit vs. transform',
    lessonId: 'datenaufteilung-leakage',
    sourceId: 'D5-02',
  },
  {
    id: 'fc-precision-vs-recall',
    stage: 'dqr5',
    category: 'Formel',
    pruefungsrelevant: true,
    front: 'Unterschied zwischen Precision und Recall — inklusive Nenner!',
    back: 'Precision = TP / (TP + FP) → „Wie viele meiner Alarme waren wirklich richtig?“\nRecall = TP / (TP + FN) → „Wie viele echte Fälle habe ich überhaupt gefunden?“',
    hint: 'FP vs. FN im Nenner',
    lessonId: 'metriken-fehlerkosten',
    sourceId: 'D5-02',
  },
  {
    id: 'fc-fehlerkosten',
    stage: 'dqr5',
    category: 'Rechenweg',
    pruefungsrelevant: true,
    front: 'Wie berechnest du die gesamten Fehlerkosten eines Klassifikators?',
    back: 'Kosten = FN · c_FN + FP · c_FP\nFN = übersehene positive Fälle (oft sehr teuer, z. B. defektes Teil ausgeliefert), FP = Fehlalarme (z. B. unnötige Nachprüfung).',
    lessonId: 'metriken-fehlerkosten',
    sourceId: 'D5-02',
  },
  {
    id: 'fc-threshold-shift',
    stage: 'dqr5',
    category: 'Prüfungsfalle',
    pruefungsrelevant: true,
    front: 'Was passiert meistens, wenn du die Schwelle τ von 0,50 auf 0,30 senkst?',
    back: 'Mehr Fälle werden als Positiv eingestuft → Recall steigt (oder bleibt gleich), aber auch False Positives (Fehlalarme) steigen meist, sodass Precision oft sinkt.',
    lessonId: 'logistische-regression',
    sourceId: 'D5-01',
  },
  {
    id: 'fc-accuracy-paradox',
    stage: 'dqr5',
    category: 'Prüfungsfalle',
    pruefungsrelevant: true,
    front: 'Warum reicht Accuracy bei 99 % OK-Teilen und 1 % Ausschuss nicht aus?',
    back: 'Ein Dummy-Modell, das blind immer „OK“ sagt, hat 99 % Accuracy — aber 0 % Recall auf den Defekten! Besser: Precision, Recall, F1, PR-AUC und Fehlerkosten.',
    lessonId: 'metriken-fehlerkosten',
    sourceId: 'D5-02',
  },
  {
    id: 'fc-whisker-regel',
    stage: 'dqr5',
    category: 'Prüfungsfalle',
    pruefungsrelevant: true,
    front: 'Wo endet der obere Whisker eines Boxplots nach der Tukey-Regel?',
    back: 'Beim größten tatsächlich gemessenen Datenwert, der noch ≤ Q₃ + 1,5 · IQR ist — NICHT am Zaun selbst! Zäune sind nur Prüfgrenzen.',
    hint: 'Zaun ≠ Whisker',
    lessonId: 'boxplot-ausreisser',
    sourceId: 'D5-01',
  },
  {
    id: 'fc-variance-denom',
    stage: 'dqr5',
    category: 'Formel',
    pruefungsrelevant: true,
    front: 'Wann teilst du bei der Varianz durch n und wann durch n − 1?',
    back: 'Grundgesamtheit (Population): durch n.\nStichprobe (unverzerrter Schätzer, Bessel-Korrektur): durch n − 1.',
    lessonId: 'statistik-grundlagen',
    sourceId: 'D5-01',
  },
  {
    id: 'fc-gini-split',
    stage: 'dqr5',
    category: 'Rechenweg',
    pruefungsrelevant: true,
    front: 'Wie gewichtest du die Gini-Unreinheit nach einem Baum-Split?',
    back: 'G_split = (n_links / n) · G_links + (n_rechts / n) · G_rechts.\nNie einfach (G_links + G_rechts) / 2 rechnen — sonst zählen kleine Knoten zu stark!',
    lessonId: 'baeume-forest',
    sourceId: 'D5-01',
  },
  {
    id: 'fc-bias-variance',
    stage: 'dqr5',
    category: 'Begriff',
    pruefungsrelevant: true,
    front: 'Unterscheide Underfitting (hoher Bias) und Overfitting (hohe Varianz).',
    back: 'Underfitting: Modell zu simpel → schlechte Werte auf Train UND Test.\nOverfitting: Modell lernt Rauschen auswendig → sehr gute Train-Werte, aber schlechte Test-Werte.',
    lessonId: 'datenaufteilung-leakage',
    sourceId: 'D5-02',
  },
  {
    id: 'fc-timeseries-split',
    stage: 'dqr5',
    category: 'Prüfungsfalle',
    pruefungsrelevant: true,
    front: 'Warum darfst du bei Zeitreihen kein zufälliges Train/Test-Split nutzen?',
    back: 'Durch zufälliges Mischen schaut das Modell in die Zukunft (Data Leakage). Richtig: chronologischer Split (Vergangenheit = Train, Zukunft = Test) oder Rolling/Expanding Window.',
    lessonId: 'zeitreihen-drift',
    sourceId: 'D5-05',
  },
  {
    id: 'fc-group-split',
    stage: 'dqr5',
    category: 'Begriff',
    pruefungsrelevant: true,
    front: 'Wann brauchst du einen GroupKFold-Split?',
    back: 'Wenn mehrere Zeilen derselben Einheit gehören (z. B. Patient, Maschine, Kunde). Alle Zeilen einer Gruppe müssen komplett in Train ODER komplett in Test liegen.',
    lessonId: 'datenaufteilung-leakage',
    sourceId: 'D5-02',
  },
  {
    id: 'fc-r2-negative',
    stage: 'dqr5',
    category: 'Prüfungsfalle',
    pruefungsrelevant: true,
    front: 'Kann das Bestimmtheitsmaß R² negativ sein? Was bedeutet das?',
    back: 'Ja! Auf Testdaten gilt R² = 1 − SSE/SST. Wenn SSE > SST ist, wird R² < 0 — das Modell sagt dann schlechter voraus als einfach immer den Mittelwert ȳ zu raten.',
    lessonId: 'regression-interaktion',
    sourceId: 'D5-04',
  },
  {
    id: 'fc-pca-scaling',
    stage: 'dqr5',
    category: 'Begriff',
    pruefungsrelevant: true,
    front: 'Warum muss man Daten vor einer PCA meist standardisieren?',
    back: 'PCA maximiert die Varianz. Ein Merkmal mit großer numerischer Skala (z. B. Umsatz in €) würde die erste Hauptkomponente sonst allein wegen der Einheit dominieren.',
    lessonId: 'pca-varianz',
    sourceId: 'D5-03',
  },
  {
    id: 'fc-cnn-formula',
    stage: 'dqr5',
    category: 'Formel',
    pruefungsrelevant: true,
    front: 'Formel für die räumliche Ausgabegröße eines CNN-Layers?',
    back: 'Out = floor((N + 2·P − K) / S) + 1\nN = Eingangsgröße, P = Padding, K = Kernel, S = Stride.',
    lessonId: 'pytorch-cnn-transfer',
    sourceId: 'D5-06',
  },
  {
    id: 'fc-batchnorm-eval',
    stage: 'dqr5',
    category: 'Prüfungsfalle',
    pruefungsrelevant: true,
    front: 'Warum verwendet BatchNorm bei model.eval() gespeicherte Running Stats?',
    back: 'Damit Vorhersagen reproduzierbar sind und nicht von anderen Beispielen im aktuellen Batch (oder Batchgröße = 1) abhängen.',
    lessonId: 'batch-normalization',
    sourceId: 'D5-06',
  },
  {
    id: 'fc-batchnorm-params',
    stage: 'dqr5',
    category: 'Begriff',
    pruefungsrelevant: true,
    front: 'Welche 2 lernbaren Parameter hat Batch Normalization je Neuron/Kanal?',
    back: 'γ (Gamma = Skalierung) und β (Beta = Verschiebung) in y = γ · ẑ + β. Sie erlauben dem Netz, die Normalisierung bei Bedarf wieder flexibel zu verschieben.',
    lessonId: 'batch-normalization',
    sourceId: 'D5-06',
  },
  {
    id: 'fc-endogene-tests',
    stage: 'dqr5',
    category: 'Prüfungsfalle',
    pruefungsrelevant: true,
    front: 'Warum beweisen selbst geschriebene KI-Unit-Tests noch keine fachliche Korrektheit?',
    back: 'Endogene Verifikationsfalle: Wenn derselbe KI-Agent Code und Tests aus einer mehrdeutigen Vorgabe baut, teilen beide dasselbe Missverständnis. Grüne Tests zeigen nur Konsistenz!',
    lessonId: 'sdlc-iso25010',
    sourceId: 'D5-07',
  },
  {
    id: 'fc-autoencoder-mse',
    stage: 'dqr6',
    category: 'Rechenweg',
    pruefungsrelevant: true,
    front: 'Wie nutzt ein Autoencoder den Rekonstruktionsfehler zur Anomalie-Erkennung?',
    back: 'Er wird nur auf Normaldaten trainiert. Neue Daten mit hohem MSE = (1/d) · Σ(xᵢ − x̂ᵢ)² über einer gewählten Schwelle gelten als auffällig / anomal.',
    lessonId: 'autoencoder-vae-resnet',
    sourceId: 'D6-01',
  },
  {
    id: 'fc-cosine-vs-dot',
    stage: 'dqr6',
    category: 'Formel',
    pruefungsrelevant: true,
    front: 'Formel für die Kosinusähnlichkeit & Sonderfall Nullvektor?',
    back: 'cos(a, b) = (a · b) / (‖a‖ · ‖b‖) ∈ [−1, 1]. Sie misst den Winkel (Richtung), nicht die Länge. Ist einer der Vektoren der Nullvektor, ist sie undefiniert!',
    lessonId: 'embeddings-kosinus',
    sourceId: 'D6-02',
  },
  {
    id: 'fc-attention-scale',
    stage: 'dqr6',
    category: 'Architektur',
    pruefungsrelevant: true,
    front: 'Warum teilt Scaled Dot-Product Attention durch √dₖ?',
    back: 'Bei großen Vektordimensionen dₖ wachsen die Skalarprodukte QKᵀ stark an. Ohne √dₖ landet Softmax in extrem flachen Bereichen (verschwindende Gradienten).',
    lessonId: 'transformer-vit',
    sourceId: 'D6-03',
  },
  {
    id: 'fc-causal-mask',
    stage: 'dqr6',
    category: 'Architektur',
    pruefungsrelevant: true,
    front: 'Welchen Wert setzt die kausale Maske im Decoder vor dem Softmax?',
    back: '−∞ (Minus Unendlich) für alle zukünftigen Tokens! Dadurch liefert e^(−∞) = 0 — das Modell darf beim Vorhersagen des nächsten Tokens nicht spicken.',
    lessonId: 'transformer-vit',
    sourceId: 'D6-03',
  },
  {
    id: 'fc-ce-loss-ppl',
    stage: 'dqr6',
    category: 'Formel',
    pruefungsrelevant: true,
    front: 'Zusammenhang zwischen Next-Token Cross-Entropy Loss und Perplexity?',
    back: 'L = −ln(p_wahr)\nPerplexity (PPL) = e^L.\nBeispiel: p = 0,25 → L = ln(4) ≈ 1,386 → PPL = 4 (entspricht einer Unsicherheit von 4 gleichwahrscheinlichen Tokens).',
    lessonId: 'transformer-vit',
    sourceId: 'D6-03',
  },
  {
    id: 'fc-vit-patches',
    stage: 'dqr6',
    category: 'Rechenweg',
    pruefungsrelevant: true,
    front: 'Wie viele Tokens erhält ein Vision Transformer (ViT) für ein 32×32-Bild mit 8×8-Patches und [CLS]?',
    back: '(32/8) × (32/8) = 4 × 4 = 16 Patches + 1 [CLS]-Token = 17 Tokens.',
    lessonId: 'transformer-vit',
    sourceId: 'D6-03',
  },
  {
    id: 'fc-lora-formula',
    stage: 'dqr6',
    category: 'Formel',
    pruefungsrelevant: true,
    front: 'Wie berechnest du die Anzahl der trainierbaren Parameter eines LoRA-Adapters?',
    back: 'ΔW = B · A mit B ∈ ℝ^(d×r) und A ∈ ℝ^(r×k).\nParameter = r · (d + k).\n(Bei 512×256 und r=8: 8 · 768 = 6.144 statt 131.072 = 4,69 %!)',
    lessonId: 'lora-anpassung',
    sourceId: 'D6-04',
  },
  {
    id: 'fc-prompt-rag-lora',
    stage: 'dqr6',
    category: 'Prüfungsfalle',
    pruefungsrelevant: true,
    front: 'Entscheidungsregel: Wann Prompting, wann RAG, wann LoRA/Fine-Tuning?',
    back: '• Prompting: schnelle Prototypen, allgemeine Aufgaben.\n• RAG: aktuelles/privates Fachwissen, Quellenpflicht, häufige Updates.\n• LoRA: fester Antwortstil, Domänensprache, Format oder kompaktes Spezialmodell.',
    lessonId: 'lora-anpassung',
    sourceId: 'D6-04',
  },
  {
    id: 'fc-rag-metrics',
    stage: 'dqr6',
    category: 'Formel',
    pruefungsrelevant: true,
    front: 'Nenne die 4 wichtigsten RAG-Evaluationskennzahlen.',
    back: '1. Precision@k = relevante in Top-k / k\n2. Recall@k = relevante in Top-k / |Gold|\n3. Reciprocal Rank (RR) = 1 / Rang des 1. Treffers\n4. Faithfulness = belegte Aussagen / alle Aussagen',
    lessonId: 'rag-llm-evaluation',
    sourceId: 'D6-05',
  },
  {
    id: 'fc-bi-vs-cross',
    stage: 'dqr6',
    category: 'Architektur',
    pruefungsrelevant: true,
    front: 'Unterschied Bi-Encoder vs. Cross-Encoder im Two-Stage RAG?',
    back: 'Bi-Encoder: Frage & Doks getrennt einbetten → schnell (1 Durchlauf + Vektorindex), hoher Recall.\nCross-Encoder: Frage + Dok gemeinsam lesen → k Durchläufe, langsamer, hohe Precision beim Reranking.',
    lessonId: 'bi-cross-encoder-rag',
    sourceId: 'D6-05',
  },
  {
    id: 'fc-relevanz-zustimmung',
    stage: 'dqr6',
    category: 'Prüfungsfalle',
    pruefungsrelevant: true,
    front: 'Warum gilt im Reranking „Relevanz ≠ Zustimmung“?',
    back: 'Ein Dokument, das einer Aussage ausdrücklich widerspricht (z. B. veraltete Sicherheitsregel widerruft), ist semantisch hochrelevant! Der Cross-Encoder darf nicht blind nur Zustimmung ranken.',
    lessonId: 'bi-cross-encoder-rag',
    sourceId: 'D6-05',
  },
  {
    id: 'fc-faithfulness-vs-rel',
    stage: 'dqr6',
    category: 'Begriff',
    pruefungsrelevant: true,
    front: 'Kann eine RAG-Antwort 100 % Faithfulness haben und trotzdem falsch sein?',
    back: 'Ja! Wenn das Retrieval veraltete oder falsche Dokumente liefert und das LLM diese treu wiedergibt (Garbage in, faithful garbage out).',
    lessonId: 'rag-llm-evaluation',
    sourceId: 'D6-05',
  },
  {
    id: 'fc-hybrid-rag',
    stage: 'dqr6',
    category: 'Architektur',
    pruefungsrelevant: true,
    front: 'Wann schlägt Hybrid-RAG (BM25 + Dense Embeddings) reine Vektorsuche?',
    back: 'Immer bei exakten Schlüsselwörtern, Artikelnummern, Paragraphen, Normcodes oder Eigennamen — dort findet BM25 exakt, während Embeddings die Bedeutung erfassen.',
    lessonId: 'rag-llm-evaluation',
    sourceId: 'D6-05',
  },
  {
    id: 'fc-dsgvo-ai-act',
    stage: 'dqr6',
    category: 'Begriff',
    pruefungsrelevant: true,
    front: 'Welche 4 Punkte solltest du bei § 6 Recht (DSGVO / KI-Betrieb) immer prüfen?',
    back: '1. Zweckbindung & Datensparsamkeit\n2. Rechtsgrundlage / personenbezogene Daten anonymisieren\n3. Zugriffsrechte & Löschfristen (auch im Vektorindex!)\n4. Menschliche Aufsicht, Transparenz & Risiko-Klassifizierung (EU AI Act).',
    sourceId: '§ 6',
  },
  {
    id: 'fc-perzeptron-summe',
    stage: 'dqr5',
    category: 'Formel',
    pruefungsrelevant: true,
    front: 'Wie rechnet ein Perzeptron seine Ausgabe? (Formel + Heaviside-Regel)',
    back: 'Σ = w_A·x_A + w_B·x_B + bias\nHeaviside: out = 1 wenn Σ > 0, sonst out = 0.\nPizza-Beispiel: 0,6 − 0,3 + 0,4 + 0 + 0,1 = 0,8 → out 1.',
    hint: 'Bias und negative Gewichte nicht vergessen!',
    lessonId: 'perzeptron-neuron',
    sourceId: 'D5-13',
  },
  {
    id: 'fc-xor-perzeptron',
    stage: 'dqr5',
    category: 'Prüfungsfalle',
    pruefungsrelevant: true,
    front: 'Warum scheitert ein einzelnes Perzeptron an XOR?',
    back: 'Ein Neuron zieht nur eine Gerade (Σ = 0) als Entscheidungsgrenze. Bei XOR gibt es keine Gerade, die (0,1) und (1,0) von (0,0) und (1,1) trennt. Lösung: versteckte Schicht – 2 Neuronen für die Geraden + 1 zum Kombinieren.',
    lessonId: 'perzeptron-neuron',
    sourceId: 'D5-13',
  },
  {
    id: 'fc-bias-drei-begriffe',
    stage: 'dqr5',
    category: 'Begriff',
    pruefungsrelevant: true,
    front: 'Welche 3 verschiedenen „Bias“-Bedeutungen gibt es im ML/DL?',
    back: '1. Bias beim Neuron = Vorspannung/Empfindlichkeit (verschiebt die Schwelle).\n2. Bias im Bias-Varianz-Tradeoff = systematischer Fehler zu einfacher Modelle.\n3. Verzerrter Datensatz.',
    lessonId: 'perzeptron-neuron',
    sourceId: 'D5-13',
  },
  {
    id: 'fc-verschachtelte-verzweigung',
    stage: 'dqr5',
    category: 'Prüfungsfalle',
    pruefungsrelevant: true,
    front: 'Was ist der Bug bei zwei getrennten if-Blöcken statt einer if/elif/else-Kette (Sicherheits-Beispiel, sicherheit = 50)?',
    back: 'Beide Blöcke laufen unabhängig: „verwerfen“ (erster Block) UND „Mensch pruefen“ (else des zweiten Blocks) – zwei widersprüchliche Ausgaben. Die Kette lässt genau einen Ast laufen.',
    hint: 'Stichwort: genau ein Ast',
    lessonId: 'verzweigungen-verschachtelt',
    sourceId: 'D5-11',
  },
];

// Automatically append concise formula flashcards so every key equation can be drilled.
const AUTO_FORMULA_CARDS: Flashcard[] = ALL_FORMULAS.slice(0, 18).map((f) => ({
  id: `fc-formula-${f.id}`,
  stage: f.stage,
  category: 'Formel',
  pruefungsrelevant: true,
  front: `Wie lautet die Formel für: ${f.name}?`,
  back: `${f.equation}\n\n${f.symbols}\nBeispiel: ${f.example}`,
  sourceId: f.sourceId,
}));

export const ALL_FLASHCARDS: Flashcard[] = [
  ...CURATED_FLASHCARDS,
  ...AUTO_FORMULA_CARDS.filter((c) => !CURATED_FLASHCARDS.some((existing) => existing.id === c.id)),
];
