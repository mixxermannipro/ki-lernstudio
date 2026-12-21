import type { ExamQuestion } from '../lib/examEngine';
import type { ExamCase } from '../types/learning';

/**
 * Additional realistic IHK-style exam questions (DQR 5 & DQR 6)
 * covering core favorites: Leakage, Bias-Variance, Fehlerkosten, Boxplot,
 * PCA, CNN, BatchNorm, Attention, LoRA, RAG, § 6 Recht, § 7 Ökonomie.
 */
export const EXTRA_EXAM_QUESTIONS: ExamQuestion[] = [
  {
    id: 'extra-ihk-accuracy-imbalance',
    title: 'Accuracy bei unausgeglichenen Klassen',
    stage: 'dqr5',
    sourceId: 'D5-02',
    moduleTitle: 'IHK-Prüfungstraining',
    prompt:
      'Ein Prüfsystem erkennt 1 % Ausschuss in einer Produktion. Ein Dummy-Modell sagt immer „OK“ und erreicht 99 % Accuracy. Welche Kennzahl deckt das Problem sofort auf?',
    choices: [
      'Recall auf der Defekt-Klasse (liegt bei 0 %)',
      'Gesamtanzahl der korrekt klassifizierten Teile (TN)',
      'Höhere Batchgröße im Training',
      'Wechsel von z-Score auf Min-Max-Skalierung',
    ],
    correct: 0,
    feedback:
      'Der Recall der Defektklasse ist TP / (TP + FN) = 0 %, obwohl die Accuracy bei 99 % liegt.',
    errorType: 'precision-recall-verwechselt',
  },
  {
    id: 'extra-ihk-leakage-scaler',
    title: 'Data Leakage bei der Standardisierung',
    stage: 'dqr5',
    sourceId: 'D5-01',
    moduleTitle: 'IHK-Prüfungstraining',
    prompt:
      'Wann entsteht beim StandardScaler in einer ML-Pipeline Data Leakage?',
    choices: [
      'Wenn fit_transform() auf dem gesamten Datensatz vor dem Train/Test-Split ausgeführt wird',
      'Wenn fit() nur auf Trainingsdaten und transform() auf Testdaten aufgerufen wird',
      'Wenn die Zielspalte y nicht standardisiert wird',
      'Wenn Mittelwert und Standardabweichung nach dem Split gespeichert werden',
    ],
    correct: 0,
    feedback:
      'Mittelwert und Standardabweichung dürfen niemals aus Testdaten mitberechnet werden — sonst sickert Information in die Trainingsphase.',
    errorType: 'skalierung-leakage',
  },
  {
    id: 'extra-ihk-bias-variance',
    title: 'Overfitting erkennen',
    stage: 'dqr5',
    sourceId: 'D5-02',
    moduleTitle: 'IHK-Prüfungstraining',
    prompt:
      'Ein Entscheidungsbaum erreicht 99,5 % auf den Trainingsdaten, aber nur 64 % auf den Validierungsdaten. Welche Maßnahme passt am besten?',
    choices: [
      'Komplexität begrenzen (z. B. max_depth, Pruning) oder Random Forest nutzen',
      'Baumtiefe weiter erhöhen, bis Training 100 % erreicht',
      'Validierungsdaten ins Training verschieben',
      'Fehlende Werte durch den Test-Mittelwert ersetzen',
    ],
    correct: 0,
    feedback:
      'Eine große Lücke zwischen Train- und Val-Score ist klassisches Overfitting (hohe Varianz).',
    errorType: 'grundlagen-konzept',
  },
  {
    id: 'extra-ihk-kosten-schwelle',
    title: 'Schwellenwert bei asymmetrischen Fehlerkosten',
    stage: 'dqr5',
    sourceId: 'D5-02',
    moduleTitle: 'IHK-Prüfungstraining',
    prompt:
      'Ein übersehener Motorschaden (FN) kostet 2.000 €, ein unnötiger Werkstattcheck (FP) kostet 80 €. Wie sollte die Alarmschwelle τ im Vergleich zu 0,50 tendenziell gewählt werden?',
    choices: [
      'Niedriger als 0,50, um FN zu minimieren und Recall zu erhöhen',
      'Höher als 0,50, um weniger Fehlalarme zu haben',
      'Exakt bei 0,50, weil das immer die geringsten Kosten ergibt',
      'Die Schwelle hat keinen Einfluss auf FN und FP',
    ],
    correct: 0,
    feedback:
      'Da FN 25-mal teurer ist als FP, lohnt sich eine empfindlichere Schwelle mit höherem Recall.',
    errorType: 'fehlerkosten-gewichtung',
  },
  {
    id: 'extra-ihk-boxplot-ausreisser',
    title: 'Boxplot & Quartile',
    stage: 'dqr5',
    sourceId: 'D5-01',
    moduleTitle: 'IHK-Prüfungstraining',
    prompt:
      'Gegeben sind Q₁ = 20 und Q₃ = 40. Wo liegt der obere Tukey-Zaun (Faktor 1,5)?',
    choices: ['70', '60', '50', '80'],
    correct: 0,
    feedback: 'IQR = 40 − 20 = 20. Oberer Zaun G₂ = Q₃ + 1,5 · IQR = 40 + 30 = 70.',
    errorType: 'boxplot-iqr',
  },
  {
    id: 'extra-ihk-pca-unsupervised',
    title: 'Eigenschaften der PCA',
    stage: 'dqr5',
    sourceId: 'D5-03',
    moduleTitle: 'IHK-Prüfungstraining',
    prompt: 'Welche Aussage zur Principal Component Analysis (PCA) ist richtig?',
    choices: [
      'PCA ist unüberwacht und maximiert die Varianz — sie berücksichtigt keine Ziel-Labels',
      'PCA trennt Klassen immer optimal nach ihrer Klassenzugehörigkeit',
      'PCA benötigt grundsätzlich keine Skalierung der Merkmale',
      'PCA vergrößert die Anzahl der Dimensionen',
    ],
    correct: 0,
    feedback:
      'PCA nutzt nur die Merkmalsmatrix X (unüberwacht) und ist skalierungsempfindlich.',
    errorType: 'pca-varianz',
  },
  {
    id: 'extra-ihk-zeitreihe-split',
    title: 'Validierung von Zeitreihen',
    stage: 'dqr5',
    sourceId: 'D5-05',
    moduleTitle: 'IHK-Prüfungstraining',
    prompt:
      'Warum ist eine klassische zufällige k-Fold Cross-Validation für Umsatzprognosen auf Tagesbasis ungeeignet?',
    choices: [
      'Zukünftige Werte würden zum Vorhersagen der Vergangenheit genutzt (Future Leakage)',
      'k-Fold funktioniert grundsätzlich nur für Textdaten',
      'Weil MSE bei Zeitreihen immer negativ ist',
      'Weil Entscheidungsbäume keine Daten verarbeiten können',
    ],
    correct: 0,
    feedback:
      'Bei Zeitreihen muss chronologisch validiert werden (Expanding / Rolling Window).',
    errorType: 'zeitreihe-drift',
  },
  {
    id: 'extra-ihk-cnn-batch',
    title: 'PyTorch DataLoader mit drop_last=False',
    stage: 'dqr5',
    sourceId: 'D5-06',
    moduleTitle: 'IHK-Prüfungstraining',
    prompt:
      'Ein Trainingsdatensatz hat 250 Bilder, batch_size = 32 und drop_last = False. Wie viele Batches entstehen pro Epoche?',
    choices: [
      '8 Batches (letzter Batch hat 26 Bilder)',
      '7 Batches (die letzten 26 Bilder verfallen)',
      '8 Batches mit jeweils exakt 32 Bildern',
      '9 Batches',
    ],
    correct: 0,
    feedback: '7 · 32 = 224 Bilder, Rest = 26 Bilder → ein 8. kleinerer Batch.',
    errorType: 'cnn-dimension',
  },
  {
    id: 'extra-ihk-attention-sqrt',
    title: 'Skalierungsfaktor in Self-Attention',
    stage: 'dqr6',
    sourceId: 'D6-03',
    moduleTitle: 'IHK-Prüfungstraining',
    prompt:
      'Warum wird das Skalarprodukt QKᵀ in der Scaled Dot-Product Attention durch √dₖ geteilt?',
    choices: [
      'Damit Softmax bei großem dₖ nicht in gesättigte Bereiche mit winzigen Gradienten kippt',
      'Um negative Zahlen vor dem Softmax zu entfernen',
      'Um die Anzahl der Attention-Heads zu halbieren',
      'Um das Modell vollständig deterministisch zu machen',
    ],
    correct: 0,
    feedback:
      'Die Varianz von QKᵀ wächst linear mit dₖ. Teilen durch √dₖ hält die Varianz stabil bei ca. 1.',
    errorType: 'attention-maske',
  },
  {
    id: 'extra-ihk-lora-vs-rag',
    title: 'RAG vs. LoRA im Unternehmen',
    stage: 'dqr6',
    sourceId: 'D6-04',
    moduleTitle: 'IHK-Prüfungstraining',
    prompt:
      'Ein Unternehmen aktualisiert wöchentlich seine Sicherheitsrichtlinien und verlangt überprüfbare Quellenangaben je Antwort. Welcher Ansatz passt am besten?',
    choices: [
      'RAG mit Vektorindex/BM25 und striktem Quellen-Prompt',
      'Wöchentliches Full Fine-Tuning ohne Quellenbezug',
      'Alleinige Erhöhung der Temperature auf 1,2',
      'Unüberwachtes Clustering mit k-Means',
    ],
    correct: 0,
    feedback:
      'Tagesaktuelle, quellenpflichtige Fakten gehören in den Retrieval-Index (RAG), nicht in die Modellgewichte.',
    errorType: 'rag-evaluation',
  },
  {
    id: 'extra-ihk-rag-faithfulness',
    title: 'Faithfulness vs. Retrieval-Qualität',
    stage: 'dqr6',
    sourceId: 'D6-05',
    moduleTitle: 'IHK-Prüfungstraining',
    prompt:
      'Ein RAG-System erreicht Faithfulness = 1,0, beantwortet die Nutzerfrage aber mit einer veralteten Regel von 2022. Wo liegt die Ursache?',
    choices: [
      'Im Retrieval/Index (veraltetes Dokument wurde geladen), nicht in der Treue des Generators',
      'Das LLM hat eindeutig halluziniert',
      'Der Kosinus-Nenner war Null',
      'LoRA-Rang r war zu hoch',
    ],
    correct: 0,
    feedback:
      'Faithfulness misst nur, ob die Antwort im gelieferten Kontext steht — nicht ob der Kontext aktuell ist.',
    errorType: 'rag-evaluation',
  },
  {
    id: 'extra-ihk-hybrid-bm25',
    title: 'Hybrid-Suche im technischen Support',
    stage: 'dqr6',
    sourceId: 'D6-05',
    moduleTitle: 'IHK-Prüfungstraining',
    prompt:
      'Servicetechniker suchen häufig nach exakten Teilenummern wie „VAL-4092-B“. Warum verbessert BM25 + Dense Retrieval die Trefferquote?',
    choices: [
      'BM25 trifft exakte Kennungen sicher, Embeddings ergänzen die semantische Bedeutung',
      'BM25 ersetzt das LLM bei der Textgenerierung',
      'Embeddings können keine Wörter speichern',
      'Hybrid-Suche halbiert automatisch die Token-Kosten der Antwort',
    ],
    correct: 0,
    feedback:
      'Reine Vektorsuche verwässert seltene Teilenummern; BM25 fängt exakte Tokens präzise ab.',
    errorType: 'bi-cross-encoder',
  },
  {
    id: 'extra-ihk-autoencoder-schwelle',
    title: 'Anomalie-Erkennung mit Autoencoder',
    stage: 'dqr6',
    sourceId: 'D6-01',
    moduleTitle: 'IHK-Prüfungstraining',
    prompt:
      'Woran erkennt ein auf Normaldaten trainierter Autoencoder im Betrieb eine potenzielle Anomalie?',
    choices: [
      'Am ungewöhnlich hohen Rekonstruktionsfehler (MSE) oberhalb einer definierten Schwelle',
      'An einem Rekonstruktionsfehler von exakt 0',
      'An der Anzahl der Neuronen in der ersten Schicht',
      'Daran, dass Softmax 100 % ausgibt',
    ],
    correct: 0,
    feedback:
      'Normale Muster werden gut rekonstruiert; ungewohnte Störungen erzeugen einen hohen MSE.',
    errorType: 'autoencoder-mse',
  },
  {
    id: 'extra-ihk-recht-dsgvo',
    title: 'IHK § 6: Datenschutz im RAG-Index',
    stage: 'dqr6',
    sourceId: '§ 6',
    moduleTitle: 'IHK-Prüfungstraining',
    prompt:
      'Ein Mitarbeiter beantragt die Löschung seiner personenbezogenen Daten. Was muss bei einem RAG-System neben der Quelldatenbank beachtet werden?',
    choices: [
      'Zugehörige Chunks und Embeddings müssen ebenfalls aus dem Vektorindex und Caches entfernt werden',
      'Nur das Frontend-Logo muss aktualisiert werden',
      'Löschen im Vektorindex ist technisch nicht nötig, weil Vektoren unlesbar sind',
      'Es reicht, die Frage in den System-Prompt zu schreiben',
    ],
    correct: 0,
    feedback:
      'Embeddings können Metadaten und den Originaltext-Chunk referenzieren — Löschkonzepte müssen den Index einschließen.',
    errorType: 'grundlagen-konzept',
  },
  {
    id: 'extra-ihk-oekonomie-pilot',
    title: 'IHK § 7: Wirtschaftlichkeit & Pilotphase',
    stage: 'dqr6',
    sourceId: '§ 7',
    moduleTitle: 'IHK-Prüfungstraining',
    prompt:
      'Was gehört vor dem breiten Rollout eines KI-Assistenzsystems in eine saubere Wirtschaftlichkeits- und Pilotbewertung?',
    choices: [
      'Messbare Abnahmekriterien, laufende Token-/Infrastrukturkosten, Pflegeaufwand und Fehlerfolgekosten',
      'Ausschließlich der höchste Benchmark-Score aus dem Labor',
      'Nur die Lizenzkosten der GPU im ersten Monat',
      'Verzicht auf menschliche Stichprobenprüfung zur Kostenersparnis',
    ],
    correct: 0,
    feedback:
      'Die IHK prüft neben Technik ausdrücklich Gesamtkosten (TCO), Risiko und Nutzen im Betrieb.',
    errorType: 'fehlerkosten-gewichtung',
  },
  {
    id: 'extra-ihk-oekonomie-rechnen',
    title: 'Perplexity aus Cross-Entropy Loss',
    stage: 'dqr6',
    sourceId: 'D6-03',
    moduleTitle: 'IHK-Prüfungstraining',
    prompt:
      'Ein Sprachmodell vergibt dem wahren nächsten Token die Wahrscheinlichkeit p = 0,25. Wie groß ist die Perplexity (e^(−ln(p)))?',
    choices: ['4', '0,25', '2', '1,39'],
    correct: 0,
    feedback: 'L = −ln(0,25) = ln(4) ≈ 1,386. Die Perplexity ist e^(ln(4)) = 4.',
    errorType: 'cross-entropy-loss',
  },
];

/** Two additional realistic IHK Betriebsfälle (1 DQR 5, 1 DQR 6). */
export const EXTRA_EXAM_CASES: ExamCase[] = [
  {
    id: 'qualitaetskontrolle-cnn-fehlerkosten-dqr5',
    title: 'Sichtprüfung am Förderband: CNN-Dimensionen, Batches & Fehlerkosten',
    stage: 'dqr5',
    level: 'fortgeschritten',
    sourceIds: ['D5-06', 'D5-02'],
    sourceLabel: 'Selbst erstellter IHK-Übungsfall (DQR 5, fiktive Produktionsdaten).',
    ihkAreas: ['§ 4 KI und Daten', '§ 7 Ökonomie'],
    labId: 'pca-cnn-ts',
    context:
      'Ein Zulieferer prüft Metallteile kamerabasiert (64 × 64 px). Die erste Schicht ist ein Conv2d-Layer mit Kernel K = 5, Padding P = 2 und Stride S = 1. Danach folgt MaxPool2d mit K = 2, P = 0 und S = 2. Zum Training liegen N = 250 Bilder vor (batch_size = 32, drop_last = False). Im Schichttest mit 200 Teilen entstehen TP = 36, FP = 12, FN = 4 und TN = 148. Ein übersehener Defekt (FN) verursacht 120 € Reklamationskosten, ein Fehlalarm (FP) 15 € Nachprüfkosten.',
    hint: 'Nutze für Conv2d und MaxPool2d nacheinander floor((N + 2·P − K) / S) + 1. Für Batches ohne drop_last rundest du auf.',
    tasks: [
      {
        question: 'Berechne die Kantenlänge der Feature-Map nach dem Conv2d-Layer (64 px, K=5, P=2, S=1).',
        answer: 64,
        unit: 'px',
        tolerance: 0.1,
        explanation: 'floor((64 + 2·2 − 5) / 1) + 1 = floor(63) + 1 = 64 px (Same-Padding).',
        errorType: 'cnn-dimension',
      },
      {
        question: 'Berechne die Kantenlänge nach dem anschließenden MaxPool2d-Layer (K=2, P=0, S=2).',
        answer: 32,
        unit: 'px',
        tolerance: 0.1,
        explanation: 'floor((64 + 0 − 2) / 2) + 1 = 31 + 1 = 32 px.',
        errorType: 'cnn-dimension',
      },
      {
        question: 'Wie viele Batches werden pro Epoche verarbeitet (N=250, batch_size=32, drop_last=False)?',
        answer: 8,
        unit: 'Batches',
        tolerance: 0.1,
        explanation: '7 volle Batches à 32 = 224 Bilder, plus 1 Rest-Batch mit 26 Bildern = 8 Batches.',
        errorType: 'cnn-dimension',
        diagnostics: [{ wrongValue: 7, message: 'Bei drop_last=False wird der Rest von 26 Bildern nicht verworfen!' }],
      },
      {
        question: 'Berechne den Recall (als Dezimalzahl, z. B. 0,9).',
        answer: 0.9,
        unit: '',
        tolerance: 0.005,
        explanation: 'Recall = TP / (TP + FN) = 36 / (36 + 4) = 36 / 40 = 0,90.',
        errorType: 'precision-recall-verwechselt',
        diagnostics: [{ wrongValue: 0.75, message: '0,75 ist Precision (36/48). Recall teilt durch TP + FN = 40.' }],
      },
      {
        question: 'Berechne die gesamten Fehlerkosten des Schichttests in Euro.',
        answer: 660,
        unit: '€',
        tolerance: 1,
        explanation: 'Kosten = 4 · 120 € + 12 · 15 € = 480 € + 180 € = 660 €.',
        errorType: 'fehlerkosten-gewichtung',
      },
    ],
    transfer:
      'Warum kann das Unternehmen trotz 92 % Accuracy (184/200) nicht allein auf die Accuracy vertrauen, und was passiert, wenn die Produktionsrate von 200 auf 20.000 Teile steigt?',
    reasoning: [
      {
        title: 'Technische & wirtschaftliche Einordnung',
        prompt: 'Begründe, ob das Modell freigegeben werden sollte oder ob die Schwelle angepasst werden muss.',
        ihkRef: '§ 4 & § 7',
        checklist: [
          'Asymmetrische Kosten benannt (FN ist 8× teurer als FP: 120 € vs. 15 €).',
          'Schwellenwert absenken empfohlen, um FN weiter zu drücken — auch wenn FP leicht steigt.',
          'Hinweis auf laufendes Monitoring (Drift durch Licht/Materialwechsel) gegeben.',
        ],
      },
    ],
  },
  {
    id: 'enterprise-llm-rag-lora-dqr6',
    title: 'Internes KI-Wissenssystem: LoRA, Token-Loss & TCO-Rechnung',
    stage: 'dqr6',
    level: 'profi',
    sourceIds: ['D6-04', 'D6-03', 'D6-05'],
    sourceLabel: 'Selbst erstellter IHK-Übungsfall (DQR 6, fiktive Unternehmensdaten).',
    ihkAreas: ['§ 4 KI und Daten', '§ 6 Recht', '§ 7 Ökonomie'],
    labId: 'lora-rechner',
    context:
      'Eine Versicherung plant einen internen Assistenten für 1.000 Fachanfragen pro Monat. Für ein einheitliches Antwortformat wird ein LoRA-Adapter auf einer Gewichtsmatrix W der Größe 1024 × 512 mit Rang r = 8 evaluiert. In einem Next-Token-Test liegt die Wahrscheinlichkeit des wahren Tokens bei p = 0,25. Die RAG-Architektur verursacht 0,08 € Betriebskosten pro Anfrage plus 300 € monatliche Index-Pflege. Bei 3 % fehlerhaften Antworten entstehen je 45 € manuelle Nacharbeitskosten.',
    hint: 'LoRA: r · (Zeilen + Spalten). Cross-Entropy-Loss: −ln(p). TCO = Betriebskosten + Pflege + Fehlerfolgekosten.',
    tasks: [
      {
        question: 'Wie viele trainierbare Parameter hat der LoRA-Adapter (W: 1024 × 512, Rang r = 8)?',
        answer: 12288,
        unit: 'Parameter',
        tolerance: 1,
        explanation: 'ΔW = B · A mit B (1024×8) und A (8×512): 8 · (1024 + 512) = 8 · 1536 = 12.288 Parameter.',
        errorType: 'lora-parameter',
      },
      {
        question: 'Wie groß ist der Anteil der LoRA-Parameter an W in Prozent (auf 2 Nachkommastellen)?',
        answer: 2.34,
        unit: '%',
        tolerance: 0.05,
        explanation: 'Basisparameter W = 1024 · 512 = 524.288. Anteil = 12.288 / 524.288 ≈ 0,0234375 = 2,34 %.',
        errorType: 'lora-parameter',
      },
      {
        question: 'Berechne den Next-Token Cross-Entropy Loss L = −ln(0,25) (auf 3 Nachkommastellen).',
        answer: 1.386,
        unit: '',
        tolerance: 0.01,
        explanation: '−ln(0,25) = ln(4) = 2 · ln(2) ≈ 1,386.',
        errorType: 'cross-entropy-loss',
      },
      {
        question: 'Berechne die monatlichen Gesamtkosten (Betrieb + Index-Pflege + Nacharbeit) bei 1.000 Anfragen in Euro.',
        answer: 1730,
        unit: '€',
        tolerance: 1,
        explanation: 'Betrieb: 1.000 · 0,08 € = 80 €. Pflege: 300 €. Fehlerfolgekosten: 30 · 45 € = 1.350 €. Summe: 1.730 €.',
        errorType: 'fehlerkosten-gewichtung',
      },
    ],
    transfer:
      'Welche Rolle spielen Quellenpflicht, Löschkonzept im Vektorindex (§ 6) und menschliche Abnahme bei den 3 % Fehlerfällen?',
    reasoning: [
      {
        title: 'Architektur-, Rechts- und Wirtschaftlichkeitsentscheidung',
        prompt: 'Entscheide begründet zwischen reinem Prompting, RAG, LoRA und einer Kombination (RAG + LoRA).',
        ihkRef: '§ 4, § 6 & § 7',
        checklist: [
          'Faktenwissen über RAG abgebildet (aktuell, überprüfbare Quellen).',
          'Format/Tonfall optional über schlankes LoRA statt Full Fine-Tuning.',
          'DSGVO/Löschpflicht auch für Chunks im Vektorindex erwähnt.',
          'Wirtschaftlichkeitshebel erkannt: Senkung der Fehlerquote bringt mehr Einsparung als billigere Token.',
        ],
      },
    ],
  },
];
