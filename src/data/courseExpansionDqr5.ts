import type { LearningModule, LessonUnit } from '../types/learning';

/**
 * Kursinhalts-Erweiterung DQR 5, abgeleitet aus DQR5_Material und dem
 * Wochen-ZIP (Woche 1–10). Alle Zahlen wurden vor dem Einbau nachgerechnet.
 * Eigene Übungsformulierungen, keine Originalprüfungen.
 */

export const EXPANSION_DQR5_MODULES: LearningModule[] = [
  {
    id: 'd5-grundlagen-mathe',
    stage: 'dqr5',
    order: 0,
    title: 'Statistik & Mathematik für ML',
    summary: 'Lagemaße, Varianz, Normalverteilung, Korrelation deuten und Reinforcement Learning als Zusatzmaterial.',
    sourceIds: ['D5-08'],
  },
  {
    id: 'd5-programmieren',
    stage: 'dqr5',
    order: 7,
    title: 'Python-Grundlagen & OOP',
    summary: 'Variablen, Schleifen, Verzweigungen, Funktionen und Klassen – lesen, verstehen und selbst schreiben.',
    sourceIds: ['D5-11'],
  },
];

export const EXPANSION_DQR5_LESSONS: LessonUnit[] = [
  {
    id: 'statistik-grundlagen',
    title: 'Statistik: Mittelwert, Varianz & Korrelation',
    stage: 'dqr5',
    level: 'anfaenger',
    moduleId: 'd5-grundlagen-mathe',
    sourceId: 'D5-08',
    sourceKind: 'dozentenstoff',
    sourceNote: 'Dozentenstoff D5-08 (Statistische Grundbegriffe) · Eigene Zahlenbeispiele',
    ihkArea: '§ 4 KI und Daten',
    provenance: {
      repo: 'DQR5_Material',
      paths: [
        'DQR5_Material/07_Mathematik/Dokumente/Statistische_Grundbegriffe_ML.docx',
        'DQR5_Material/07_Mathematik/Apps/Normalverteilung_Uebungen_Referenz.docx',
      ],
      ihkStatus: 'Deskriptive Statistik ist prüfungsrelevant (Stufe A); Korrelationskoeffizient nur deuten, nicht berechnen.',
      ownPracticeNote: 'Alle Übungszahlen eigens gewählt und nachgerechnet.',
    },
    intro:
      'Bevor ein Modell rechnet, beschreibst du Daten mit wenigen Zahlen: Lage (Mittelwert, Median) und Streuung (Varianz, Standardabweichung). Die Korrelation zeigt nur, wie stark zwei Merkmale gemeinsam schwanken – sie beweist keine Ursache.',
    formula: 'σ² = (1/n) · Σ (xᵢ − x̄)²   ·   s² = (1/(n−1)) · Σ (xᵢ − x̄)²',
    formulaSymbols: 'x̄: Mittelwert, n: Anzahl der Werte, σ²: Populationsvarianz, s²: Stichprobenvarianz (Bessel-Korrektur n−1).',
    commonMistake:
      'Mittelwert und Median verwechseln oder die Stichprobenvarianz mit n statt n−1 teilen. Bei Ausreißern ist der Median die robustere Lageschätzung.',
    steps: [
      {
        title: 'Lage: Mittelwert und Median',
        body: 'Der Mittelwert addiert alle Werte und teilt durch n. Der Median ist der mittlere Wert der sortierten Liste (Q₂). Ein einzelner Ausreißer zieht den Mittelwert stark, den Median kaum.',
      },
      {
        title: 'Streuung: Varianz und Standardabweichung',
        body: 'Die Varianz mittelt die quadrierten Abweichungen vom Mittelwert. Quadrieren macht alle Abweichungen positiv und bestraft große Ausreißer stärker. Die Standardabweichung σ ist die Wurzel aus der Varianz und hat wieder die Einheit der Daten.',
      },
      {
        title: 'Normalverteilung und Korrelation deuten',
        body: 'Bei der Normalverteilung liegen etwa 68 % der Werte innerhalb von ±1 σ um den Mittelwert. Der Korrelationskoeffizient r liegt zwischen −1 und +1: +1 heißt perfekte lineare Beziehung, 0 heißt keine lineare Beziehung. In der Prüfung wird r nur gedeutet, nicht berechnet.',
      },
    ],
    workedExample: {
      title: 'Varianz von 2, 4, 4, 4, 5, 5, 7, 9',
      given: 'Werte: 2, 4, 4, 4, 5, 5, 7, 9 (n = 8).',
      steps: [
        'Mittelwert: (2+4+4+4+5+5+7+9) / 8 = 40 / 8 = 5.',
        'Abweichungen: −3, −1, −1, −1, 0, 0, +2, +4 → Quadrate: 9, 1, 1, 1, 0, 0, 4, 16 → Summe 32.',
        'Populationsvarianz: 32 / 8 = 4. Standardabweichung: √4 = 2.',
      ],
      result: 'σ² = 4, σ = 2 (Median = 4,5)',
      pitfall: 'Die Quadrate der Abweichungen zuerst summieren, dann durch n teilen – nicht jede Abweichung einzeln durch n teilen.',
    },
    practiceTasks: [
      {
        id: 'varianz-v1',
        prompt: 'Berechne die Populationsvarianz der Werte 4, 6, 8, 10, 12.',
        answer: 8,
        unit: '',
        tolerance: 0.01,
        roundingNote: 'Exakt 8.',
        hint: 'Mittelwert ist 8. Abweichungen −4, −2, 0, +2, +4 → Quadrate summieren und durch 5 teilen.',
        solutionSteps: ['Mittelwert: (4+6+8+10+12) / 5 = 40 / 5 = 8.', 'Quadrierte Abweichungen: 16 + 4 + 0 + 4 + 16 = 40.', 'Varianz: 40 / 5 = 8.'],
        errorType: 'statistik-streuung',
        diagnostics: [
          { wrongValue: 10, tolerance: 0.01, message: '10 ist die Summe der Beträge der Abweichungen (4+2+0+2+4). Die Varianz braucht die Quadrate (16+4+0+4+16 = 40) geteilt durch 5.' },
        ],
      },
      {
        id: 'mittelwert-v1',
        prompt: 'Berechne den Mittelwert der Werte 4, 5, 6, 7, 18.',
        answer: 8,
        unit: '',
        tolerance: 0.01,
        roundingNote: 'Exakt 8.',
        hint: 'Alle Werte addieren und durch 5 teilen. Der Ausreißer 18 gehört dazu.',
        solutionSteps: ['Summe: 4 + 5 + 6 + 7 + 18 = 40.', 'Mittelwert: 40 / 5 = 8.'],
        errorType: 'statistik-streuung',
        diagnostics: [
          { wrongValue: 6, tolerance: 0.01, message: '6 ist der Median (mittlerer Wert der sortierten Liste). Der Mittelwert ist 40 / 5 = 8 – der Ausreißer 18 zieht ihn nach oben.' },
        ],
      },
    ],
    quiz: {
      prompt: 'Warum ist der Median bei Ausreißern robuster als der Mittelwert?',
      choices: [
        'Der Median hängt nur von der Reihenfolge ab und wird von einem einzelnen extremen Wert kaum verschoben.',
        'Der Median ignoriert alle Daten außer dem größten Wert.',
        'Der Median ist immer gleich dem Mittelwert.',
      ],
      correct: 0,
      feedback: 'Genau: Der Median sortiert zuerst. Ein Ausreißer verändert nur seine Position, nicht die Mitte.',
      errorType: 'statistik-streuung',
    },
    keywords: ['mittelwert', 'median', 'varianz', 'standardabweichung', 'normalverteilung', 'korrelation', 'bessel'],
  },
  {
    id: 'csv-preprocessing',
    title: 'CSV-Preprocessing: Fehlende Werte, Duplikate & Codierung',
    stage: 'dqr5',
    level: 'anfaenger',
    moduleId: 'd5-daten-klassifikation',
    sourceId: 'D5-08',
    sourceKind: 'dozentenstoff',
    sourceNote: 'Dozentenstoff D5-08 (CSV-Preprocessing, EDA) · Eigene Zahlenbeispiele',
    ihkArea: '§ 4 KI und Daten',
    provenance: {
      repo: 'DQR5_Material',
      paths: [
        'DQR5_Material/01_Klassifizierung/Dokumente/WannWelcherScaler.docx',
        'Künstliche Intelligenz und Maschinelles Lernen/Woche7_KW49/CSV-Preprocessing.html',
      ],
      ihkStatus: 'Datenaufbereitung ist prüfungsrelevant (Stufe A), ergänzt um Min-Max-Skalierung und One-Hot-Encoding.',
      ownPracticeNote: 'Alle Übungszahlen eigens gewählt und nachgerechnet.',
    },
    intro:
      'Rohdaten aus einer CSV sind selten modellfertig: fehlende Werte, Duplikate, gemischte Datentypen und Textkategorien müssen vor dem Training bereinigt werden – und zwar nur auf Basis der Trainingsdaten, sonst entsteht Data Leakage.',
    formula: 'x′ = (x − x_min) / (x_max − x_min)',
    formulaSymbols: 'x: Messwert, x_min / x_max: kleinster und größter Trainingswert, x′: normierter Wert im Bereich 0 bis 1.',
    commonMistake:
      'Min/Max oder Mittelwert über alle Daten inkl. Testdaten zu berechnen (Leakage) oder Textkategorien einfach als Zahlen 0, 1, 2 zu codieren, obwohl keine Ordnung gemeint ist.',
    steps: [
      {
        title: 'Zuerst prüfen (EDA)',
        body: 'Zähle Zeilen und Spalten, prüfe Datentypen (Zahl vs. Text), fehlende Werte und Duplikate. Ein fehlender Wert ist nicht automatisch eine 0 – er bedeutet „unbekannt".',
      },
      {
        title: 'Fehlende Werte und Duplikate behandeln',
        body: 'Duplikate entfernen, wenn sie denselben Fall doppelt zählen. Fehlende Zahlenwerte durch Median (robust) oder Mittelwert ersetzen, fehlende Kategorien durch einen eigenen Wert „unbekannt" – und immer nur mit Werten aus dem Training.',
      },
      {
        title: 'Kategorien codieren und Zahlen normieren',
        body: 'Ordnungslose Kategorien (z. B. Farbe) werden One-Hot-codiert: je Kategorie eine eigene 0/1-Spalte. Zahlen mit sehr verschiedenem Bereich werden Min-Max-normiert (0–1) oder standardisiert.',
      },
    ],
    workedExample: {
      title: 'Min-Max-Normierung',
      given: 'Wert x = 30, Trainingsbereich x_min = 10, x_max = 50.',
      steps: ['Abstand zum Minimum: 30 − 10 = 20.', 'Bereich: 50 − 10 = 40.', 'Normiert: 20 / 40 = 0,5.'],
      result: 'x′ = 0,5',
      pitfall: 'x_min und x_max nur aus den Trainingsdaten nehmen – nicht aus dem ganzen Datensatz.',
    },
    practiceTasks: [
      {
        id: 'minmax-v1',
        prompt: 'Normiere x = 30 mit x_min = 10 und x_max = 50 (Min-Max, 0–1).',
        answer: 0.5,
        unit: '',
        tolerance: 0.01,
        roundingNote: 'Exakt 0,5.',
        hint: '(x − x_min) / (x_max − x_min) einsetzen.',
        solutionSteps: ['(30 − 10) / (50 − 10) = 20 / 40 = 0,5.'],
        errorType: 'skalierung-leakage',
      },
      {
        id: 'minmax-v2',
        prompt: 'Normiere x = 60 mit x_min = 20 und x_max = 120 (Min-Max, 0–1).',
        answer: 0.4,
        unit: '',
        tolerance: 0.01,
        roundingNote: 'Exakt 0,4.',
        hint: 'Zuerst den Bereich 120 − 20 = 100 bilden.',
        solutionSteps: ['(60 − 20) / (120 − 20) = 40 / 100 = 0,4.'],
        errorType: 'skalierung-leakage',
      },
    ],
    quiz: {
      prompt: 'Warum darf der Min-Max-Bereich nur aus den Trainingsdaten kommen?',
      choices: [
        'Sonst fließen Informationen der Testdaten in die Vorverarbeitung ein (Data Leakage).',
        'Testdaten haben immer einen größeren Bereich.',
        'Das ist nur eine Konvention ohne fachlichen Grund.',
      ],
      correct: 0,
      feedback: 'Genau: Jede Statistik, die auf alle Daten passt, verrät dem Modell etwas über die Prüfungssituation.',
      errorType: 'skalierung-leakage',
    },
    keywords: ['csv', 'eda', 'fehlende werte', 'duplikate', 'one-hot', 'min-max', 'normalisierung', 'preprocessing'],
  },
  {
    id: 'pruning-ensembles',
    title: 'Pruning, Bagging & Boosting: Bäume begrenzen',
    stage: 'dqr5',
    level: 'fortgeschritten',
    moduleId: 'd5-daten-klassifikation',
    sourceId: 'D5-09',
    sourceKind: 'dozentenstoff',
    sourceNote: 'Dozentenstoff D5-09 (Pruning-CheatSheet, Ensembles, Prüfungsvorbereitung) · Eigene Zahlenbeispiele',
    ihkArea: '§ 4 KI und Daten',
    provenance: {
      repo: 'DQR5_Material',
      paths: [
        'DQR5_Material/05_Pytorch/Dokumente/CheatSheet_Pruning.docx',
        'DQR5_Material/12_Pruefungsvorbereitung/pruefungsvorbereitung_decision_trees_ensemblemethoden.md',
        'DQR5_Material/12_Pruefungsvorbereitung/Entscheidungsbaeume_Aufgaben.md',
      ],
      ihkStatus: 'Ensemble-Verfahren prüfungsrelevant (Stufe A); Bagging senkt Varianz, Boosting senkt Bias – die Abgrenzung ist der Kern.',
      ownPracticeNote: 'Alle Übungszahlen eigens gewählt und nachgerechnet.',
    },
    intro:
      'Ein unbeschränkter Entscheidungsbaum lernt die Trainingsdaten perfekt aus – inklusive ihrer Zufälligkeiten. Pruning beschneidet ihn, Ensembles kombinieren viele Bäume. Wer Bagging und Boosting verwechselt, wählt das falsche Gegenmittel.',
    formula: 'R_α(T) = R(T) + α · |T|',
    formulaSymbols: 'R(T): Trainingsfehler des Baums, α: Strafparameter (ccp_alpha), |T|: Anzahl der Blätter.',
    commonMistake:
      'Bagging und Boosting vertauschen: Bagging trainiert parallel auf Bootstrap-Stichproben und senkt die Varianz, Boosting trainiert nacheinander auf Vorgängerfehlern und senkt den Bias.',
    steps: [
      {
        title: 'Pre-Pruning: vorab bremsen',
        body: 'max_depth, min_samples_leaf oder min_impurity_decrease stoppen das Wachstum früh. Einfache Stellschrauben, aber grob: Ein später nützlicher Split wird vielleicht nie erreicht.',
      },
      {
        title: 'Post-Pruning: wachsen lassen, dann zurückschneiden',
        body: 'Der Baum wächst vollständig und wird danach mit Cost-Complexity-Pruning (CCP) beschnitten: Ein Teilbaum bleibt nur, wenn er den Trainingsfehler um mehr senkt, als α mal seine Blattzahl kostet.',
      },
      {
        title: 'Bagging, Random Forest und Boosting',
        body: 'Bagging zieht mit Zurücklegen Bootstrap-Stichproben und mittelt die Stimmen vieler unabhängiger Bäume (Varianz runter). Random Forest ergänzt Zufall bei den Merkmalen je Split. Boosting trainiert sequenziell und gewichtet Fehlerfälle stärker (Bias runter).',
      },
    ],
    workedExample: {
      title: 'Bagging-Abstimmung',
      given: '7 Bäume stimmen über Klasse 1 (5-mal) und Klasse 0 (2-mal) ab.',
      steps: ['Mehrheit: 5 von 7 für Klasse 1.', 'Anteil: 5 / 7 ≈ 0,714.', 'Vorhersage: Klasse 1 mit Unsicherheit 2 / 7 ≈ 0,286.'],
      result: 'Vorhersage Klasse 1 (5/7)',
      pitfall: 'Die Mehrheit entscheidet – nicht der einzelne „beste" Baum. Die Streuung der Stimmen zeigt die Unsicherheit.',
    },
    practiceTasks: [
      {
        id: 'ccp-v1',
        prompt: 'Ein Baum hat Trainingsfehler R(T) = 0,10 und 4 Blätter. Mit α = 0,03: Berechne R_α(T).',
        answer: 0.22,
        unit: '',
        tolerance: 0.01,
        roundingNote: 'Exakt 0,22.',
        hint: 'R(T) + α · Anzahl der Blätter.',
        solutionSteps: ['0,10 + 0,03 · 4 = 0,10 + 0,12 = 0,22.'],
        errorType: 'baum-gini',
      },
      {
        id: 'pruning-diff-v1',
        prompt: 'Baum A (20 Blätter) hat Validierungsfehler 22 %, Baum B (6 Blätter) 11 %. Um wie viele Prozentpunkte sinkt der Validierungsfehler?',
        answer: 11,
        unit: 'Prozentpunkte',
        tolerance: 0.01,
        roundingNote: 'Exakt 11 Prozentpunkte.',
        hint: 'Differenz der beiden Validierungsfehler bilden.',
        solutionSteps: ['22 % − 11 % = 11 Prozentpunkte.'],
        errorType: 'baum-gini',
      },
    ],
    quiz: {
      prompt: 'Welche Aussage über Bagging ist richtig?',
      choices: [
        'Bagging trainiert viele Modelle parallel auf Bootstrap-Stichproben und kombiniert ihre Vorhersagen – das senkt vor allem die Varianz.',
        'Bagging trainiert Modelle nacheinander, jedes auf den Fehlern des vorherigen.',
        'Bagging ersetzt den Entscheidungsbaum durch eine lineare Regression.',
      ],
      correct: 0,
      feedback: 'Genau: Parallel + Bootstrap + Abstimmung = Bagging. Sequenziell mit Fehlergewichtung ist Boosting.',
      errorType: 'baum-gini',
    },
    keywords: ['pruning', 'ccp', 'ccp_alpha', 'bagging', 'boosting', 'random forest', 'bootstrap', 'overfitting', 'max_depth'],
  },
  {
    id: 'backpropagation-optimierer',
    title: 'Trainingsschleife: Backpropagation & Optimierer',
    stage: 'dqr5',
    level: 'fortgeschritten',
    moduleId: 'd5-netze-testen',
    sourceId: 'D5-09',
    sourceKind: 'dozentenstoff',
    sourceNote: 'Dozentenstoff D5-09 (PyTorch-Einstieg, Optimierer-Skript, Backpropagation-Quiz) · Eigene Zahlenbeispiele',
    ihkArea: '§ 5 Projekte & Pilot',
    provenance: {
      repo: 'DQR5_Material',
      paths: [
        'DQR5_Material/05_Pytorch/Dokumente/Pytorch_Einstieg_DQR5.docx',
        'DQR5_Material/05_Pytorch/Dokumente/optimierer_DQR5skript.docx',
        'DQR5_Material/05_Pytorch/Quizzes/quiz_Backpropagation.pdf',
      ],
      ihkStatus: 'Training neuronaler Netze prüfungsrelevant (Stufe A); Optimierer nur verstehen (V), keine Update-Formeln auswendig.',
      ownPracticeNote: 'Alle Übungszahlen eigens gewählt und nachgerechnet.',
    },
    intro:
      'Training ist eine Schleife aus vier Schritten: vorwärts rechnen, Verlust messen, rückwärts die Gradienten berechnen und die Gewichte anpassen. Die Reihenfolge ist fix – und die Lernrate entscheidet, ob das Netz konvergiert oder divergiert.',
    formula: 'w_neu = w − η · g',
    formulaSymbols: 'w: Gewicht, η: Lernrate, g: Gradient (Ableitung des Verlusts nach w).',
    commonMistake:
      'Die Reihenfolge vertauschen (z. B. optimizer.step() vor loss.backward()) oder optimizer.zero_grad() vergessen – dann summieren sich alte Gradienten mit den neuen.',
    steps: [
      {
        title: 'Die vier Schritte in fester Reihenfolge',
        body: '1) forward: outputs = model(inputs). 2) loss = criterion(outputs, labels). 3) loss.backward(): Gradienten berechnen. 4) optimizer.step(): Gewichte aktualisieren. Danach optimizer.zero_grad() für den nächsten Batch.',
      },
      {
        title: 'SGD, Momentum und Adam',
        body: 'SGD aktualisiert mit festem Schritt η. Momentum trägt vergangene Gradienten mit und dämpft Schwingungen. Adam passt die Schrittweite pro Parameter an (momentan am weitesten verbreitet). Optimierer werden in der Prüfung nur beschrieben, nicht hergeleitet.',
      },
      {
        title: 'train/eval, Early Stopping und Lernrate',
        body: 'Im Trainingsmodus sind Dropout und BatchNorm aktiv, im eval-Modus nicht. Early Stopping stoppt, wenn der Validierungsverlust steigt. Zu große Lernrate: der Verlust oszilliert oder divergiert; zu klein: Training wird unnötig langsam.',
      },
    ],
    workedExample: {
      title: 'Ein SGD-Schritt von Hand',
      given: 'Gewicht w = 1,0, Gradient g = 0,4, Lernrate η = 0,1.',
      steps: ['Schrittweite: η · g = 0,1 · 0,4 = 0,04.', 'Neues Gewicht: w_neu = 1,0 − 0,04 = 0,96.'],
      result: 'w_neu = 0,96',
      pitfall: 'Das Gewicht wird vom Gradienten abgezogen – ein positiver Gradient senkt das Gewicht.',
    },
    practiceTasks: [
      {
        id: 'sgd-v1',
        prompt: 'w = 1,0, g = 0,4, η = 0,1. Berechne w_neu = w − η · g.',
        answer: 0.96,
        unit: '',
        tolerance: 0.01,
        roundingNote: 'Exakt 0,96.',
        hint: 'Erst η · g = 0,04 bilden, dann von w abziehen.',
        solutionSteps: ['w_neu = 1,0 − 0,1 · 0,4 = 1,0 − 0,04 = 0,96.'],
        errorType: 'grundlagen-konzept',
      },
      {
        id: 'sgd-v2',
        prompt: 'w = 2,0, g = −0,5, η = 0,2. Berechne w_neu = w − η · g.',
        answer: 2.1,
        unit: '',
        tolerance: 0.01,
        roundingNote: 'Exakt 2,1.',
        hint: 'Achte auf das Vorzeichen: η · (−0,5) = −0,1, also 2,0 − (−0,1).',
        solutionSteps: ['w_neu = 2,0 − 0,2 · (−0,5) = 2,0 + 0,1 = 2,1.'],
        errorType: 'grundlagen-konzept',
        diagnostics: [
          { wrongValue: 1.9, tolerance: 0.01, message: '1,9 käme heraus, wenn du den negativen Gradienten einfach abziehst. Richtig: 2,0 − (0,2 · −0,5) = 2,0 + 0,1 = 2,1.' },
        ],
      },
    ],
    quiz: {
      prompt: 'Welche Reihenfolge ist für einen Trainingsschritt korrekt?',
      choices: [
        'forward → loss → backward → step → zero_grad',
        'step → forward → loss → backward',
        'backward → forward → loss → step',
      ],
      correct: 0,
      feedback: 'Genau: Erst muss es einen Verlust geben, dann Gradienten, dann der Update – und danach Gradienten zurücksetzen.',
      errorType: 'grundlagen-konzept',
    },
    keywords: ['backpropagation', 'optimierer', 'sgd', 'adam', 'momentum', 'lernrate', 'early stopping', 'train eval', 'zero_grad'],
  },
  {
    id: 'cnn-faltung-pooling',
    title: 'CNN: Faltung per Hand, Pooling & 1D-CNN',
    stage: 'dqr5',
    level: 'fortgeschritten',
    moduleId: 'd5-netze-testen',
    sourceId: 'D5-09',
    sourceKind: 'dozentenstoff',
    sourceNote: 'Dozentenstoff D5-09 (Convolutional Filter, 1D-CNN-Merkblatt) · Zahlenbeispiel aus dem Arbeitsblatt',
    ihkArea: '§ 4 KI und Daten',
    provenance: {
      repo: 'DQR5_Material',
      paths: [
        'DQR5_Material/09_CNN/Dokumente/AB_Convolutional_Filter.docx',
        'DQR5_Material/09_CNN/Dokumente/Merkblatt_1D-CNN.docx',
      ],
      ihkStatus: 'CNN prüfungsrelevant (Stufe A). Faltung per Hand und Ausgabegrößen sind der Rechenkern.',
      ownPracticeNote: 'Faltungsbeispiel aus dem Arbeitsblatt übernommen, Lösungen nachgerechnet.',
    },
    intro:
      'Ein Convolutional Filter ist eine kleine Gewichtsmaske, die über das Bild gleitet: elementweise multiplizieren, aufsummieren, Ergebnis in die Feature Map schreiben. Pooling verkleinert danach die Karte, ohne die wichtigsten Merkmale zu verlieren.',
    formula: 'N_out = ⌊(N − K) / S⌋ + 1   (ohne Padding)',
    formulaSymbols: 'N: Eingabegröße (1D), K: Kernelgröße, S: Stride.',
    commonMistake:
      'Faltung als „Bild plus Kernel" lesen statt elementweise multiplizieren und summieren – oder Pooling mit Padding/Stride der Faltung verwechseln.',
    steps: [
      {
        title: 'Faltung: Fenster × Kernel, dann summieren',
        body: 'An jeder Position wird das Bildfenster mit dem Kernel elementweise multipliziert und die neun Produkte addiert. Ein Schärfen-Kernel (Mitte 5, Nachbarn −1) verstärkt den Mittelpunkt und zieht die Nachbarn ab.',
      },
      {
        title: 'Pooling: verkleinern, Wichtigstes behalten',
        body: 'Max-Pooling ersetzt jedes 2×2-Fenster durch sein Maximum. Die Feature Map wird um den Faktor Stride kleiner, die stärksten Aktivierungen bleiben erhalten.',
      },
      {
        title: '1D-CNN für Zeitreihen',
        body: 'Ein 1D-CNN gleitet nur entlang der Zeit statt über Höhe und Breite. Der Filter sucht Muster im Verlauf (Anstieg, Spitze, Saison) – dieselbe Idee wie beim Bild, mit einer Achse.',
      },
    ],
    workedExample: {
      title: 'Faltung mit dem Schärfen-Kernel',
      given: 'Fenster: [0,0,0; 0,1,1; 0,1,1] · Kernel: [0,−1,0; −1,5,−1; 0,−1,0].',
      steps: ['Produkte: 0·0 + 0·(−1) + 0·0 + 0·(−1) + 1·5 + 1·(−1) + 0·0 + 1·(−1) + 1·0.', 'Summe: 5 − 1 − 1 = 3.'],
      result: 'Ausgabewert = 3',
      pitfall: 'Die Nullen im Fenster tragen nichts bei – entscheidend sind die drei Einsen (Mitte 5, zwei Nachbarn −1).',
    },
    practiceTasks: [
      {
        id: 'faltung-v1',
        prompt: 'Berechne den Faltungsausgabewert für Fenster [0,0,0; 0,1,1; 0,1,1] und Kernel [0,−1,0; −1,5,−1; 0,−1,0].',
        answer: 3,
        unit: '',
        tolerance: 0.01,
        roundingNote: 'Exakt 3.',
        hint: 'Elementweise multiplizieren, dann summieren: nur die Einsen zählen (5, −1, −1).',
        solutionSteps: ['1·5 + 1·(−1) + 1·(−1) = 5 − 1 − 1 = 3.'],
        errorType: 'cnn-dimension',
      },
      {
        id: 'pooling-v1',
        prompt: 'Eine 4×4-Feature Map wird mit 2×2-Max-Pooling und Stride 2 verkleinert. Wie viele Werte hat die neue Map?',
        answer: 4,
        unit: 'Werte',
        tolerance: 0.01,
        roundingNote: 'Exakt 4 (2×2).',
        hint: '4 / 2 = 2 Zeilen und 2 Spalten.',
        solutionSteps: ['Neue Größe: 4/2 × 4/2 = 2×2 → 4 Werte.'],
        errorType: 'cnn-dimension',
      },
    ],
    quiz: {
      prompt: 'Was beschreibt ein Schärfen-Kernel mit 5 in der Mitte und −1 bei den Nachbarn?',
      choices: [
        'Er verstärkt den Mittelpunkt und zieht die Nachbarn ab – lokale Kontraste werden deutlicher.',
        'Er ersetzt jeden Pixel durch den Mittelwert seiner Nachbarn.',
        'Er dreht das Bild um 90 Grad.',
      ],
      correct: 0,
      feedback: 'Genau: Positiver Kern, negative Nachbarn = Kontrastverstärkung. Das ist die Kernidee aller Faltungsfilter.',
      errorType: 'cnn-dimension',
    },
    labId: 'pca-cnn-ts',
    keywords: ['cnn', 'faltung', 'convolution', 'kernel', 'feature map', 'pooling', '1d-cnn', 'schärfen'],
  },
  {
    id: 'sdlc-iso25010',
    title: 'SDLC, ISO 25010 & Testen von KI-Systemen',
    stage: 'dqr5',
    level: 'anfaenger',
    moduleId: 'd5-praxis',
    sourceId: 'D5-10',
    sourceKind: 'dozentenstoff',
    sourceNote: 'Dozentenstoff D5-10 (SDLC-Leitfaden, Software testen) · Eigene Zahlenbeispiele',
    ihkArea: '§ 5 Projekte & Pilot',
    provenance: {
      repo: 'DQR5_Material',
      paths: [
        'DQR5_Material/06_SDLC/SDLC_KI_Leitfaden_SDD_2026.docx',
        'DQR5_Material/06_SDLC/Software_testen.docx',
      ],
      ihkStatus: 'Software-Entwicklung für KI-Systeme prüfungsrelevant (Stufe A); Phasennamen werden vorgegeben.',
      ownPracticeNote: 'Alle Übungszahlen eigens gewählt und nachgerechnet.',
    },
    intro:
      'Ein KI-Modell ist kein Selbstzweck: Es wird in einem Software-Lebenszyklus gebaut, getestet und betrieben. ISO 25010 beschreibt, was „gute Software" heißt – und KI-Systeme testen ist schwieriger als klassische Software, weil Outputs nicht immer deterministisch sind.',
    commonMistake:
      'Glauben, grüne Tests bewiesen, dass ein KI-System fehlerfrei ist. Ein Test zeigt nur die Anwesenheit von Fehlern – nie deren Abwesenheit.',
    steps: [
      {
        title: 'Der SDLC in sieben Blöcken',
        body: 'Anforderungsanalyse, Entwurf, Implementierung, Test, Bereitstellung, Betrieb/Wartung und Rücknahme. KI-Projekte haben zwei Lebenszyklen parallel: den klassischen Software-Lebenszyklus und den ML-Lebenszyklus (Daten → Training → Bewertung → Monitoring).',
      },
      {
        title: 'ISO 25010: neun Qualitätsmerkmale',
        body: 'Funktionalität, Zuverlässigkeit, Leistungsfähigkeit, Benutzbarkeit, Sicherheit, Wartbarkeit, Übertragbarkeit, Kompatibilität und Effizienz (Fassung 2023). In der Prüfung werden sie benannt und auf ein Szenario angewendet.',
      },
      {
        title: 'Testen – klassisch und bei KI',
        body: 'Unit-, Integrations-, System- und Akzeptanztests prüfen Code und Verhalten. Bei KI kommen Datenqualität, Modellmetriken auf gehaltenen Daten, Drift-Checks und Bias-Prüfungen hinzu. Spec-Driven Development (SDD) legt fest, was „fertig" bedeutet, bevor Code entsteht.',
      },
    ],
    workedExample: {
      title: 'Fehlerquote einer Testrunde',
      given: '200 Tests ausgeführt, 12 davon fehlgeschlagen.',
      steps: ['Fehlerquote = fehlgeschlagene / alle = 12 / 200 = 0,06.', 'Als Prozent: 0,06 · 100 = 6 %.'],
      result: 'Fehlerquote = 6 %',
      pitfall: 'Fehlerquote ist nicht die gleiche Zahl wie „12 Fehler" – immer durch die Gesamtzahl teilen.',
    },
    practiceTasks: [
      {
        id: 'fehlerquote-v1',
        prompt: '200 Tests, 12 Fehlschläge. Berechne die Fehlerquote in Prozent.',
        answer: 6,
        unit: '%',
        tolerance: 0.01,
        roundingNote: 'Exakt 6 %.',
        hint: '12 / 200 = 0,06 → mal 100.',
        solutionSteps: ['12 / 200 = 0,06 → 6 %.'],
        errorType: 'grundlagen-konzept',
      },
    ],
    quiz: {
      prompt: 'Was gilt für Tests allgemein?',
      choices: [
        'Ein Test kann die Anwesenheit von Fehlern zeigen, aber nie deren Abwesenheit beweisen.',
        'Wenn alle Tests grün sind, ist das Programm fehlerfrei.',
        'Tests ersetzen die Anforderungsanalyse.',
      ],
      correct: 0,
      feedback: 'Genau – deshalb braucht KI-Software zusätzlich Metriken, Monitoring und menschliche Abnahme.',
      errorType: 'grundlagen-konzept',
    },
    keywords: ['sdlc', 'iso 25010', 'testarten', 'unit test', 'akzeptanztest', 'sdd', 'qualitätsmerkmal', 'drift'],
  },
  {
    id: 'python-grundlagen-oop',
    title: 'Python-Grundlagen & OOP: Code lesen und schreiben',
    stage: 'dqr5',
    level: 'anfaenger',
    moduleId: 'd5-programmieren',
    sourceId: 'D5-11',
    sourceKind: 'dozentenstoff',
    sourceNote: 'Dozentenstoff D5-11 (Woche 9 Notebooks, Python Code Challenge, OOP-Skript)',
    ihkArea: '§ 4 KI und Daten',
    provenance: {
      repo: 'PDF',
      paths: [
        'Künstliche Intelligenz und Maschinelles Lernen/Woche9_KW51/01_Variablen_Schleifen.ipynb',
        'Künstliche Intelligenz und Maschinelles Lernen/Woche9_KW51/02_Entscheidungen_while.ipynb',
        'DQR5_Material/08_OOP/Dokumente/Python_Code_Challenge_Skript.docx',
      ],
      ihkStatus: 'Programmiergrundlagen nur lesend (V); Code wird gelesen, analysiert oder lückengefüllt – keine eigenständigen Programmieraufgaben.',
      ownPracticeNote: 'Code-Beispiele aus den Woche-9-Notebooks; Aufgaben eigens formuliert.',
    },
    intro:
      'Python ist die Sprache, in der KI-Projekte gebaut werden: Von der CSV über Vorverarbeitung und Training bis zur Bewertung. In der Prüfung liest du Code und sagst, was er tut – im Python-Labor schreibst du ihn selbst.',
    commonMistake:
      'Einrückung als Kosmetik behandeln. In Python bestimmt die Einrückung, welche Zeilen zu einer Schleife oder Funktion gehören – falsche Einrückung ist ein Fehler.',
    steps: [
      {
        title: 'Variablen, Typen und Schleifen',
        body: 'Zuweisung (x = 5), Datentypen (int, float, str, bool, Liste), for-Schleifen mit range und while-Schleifen mit Abbruchbedingung. range(2, 7, 2) erzeugt 2, 4, 6.',
      },
      {
        title: 'Verzweigungen und Funktionen',
        body: 'if / elif / else entscheidet, def definiert eine wiederverwendbare Funktion mit return. Bedingungen lassen sich mit and, or und not verknüpfen. f-Strings geben Variablen direkt in Text ein.',
      },
      {
        title: 'OOP: Klassen, Attribute und Methoden',
        body: 'Eine Klasse bündelt Daten (Attribute) und Verhalten (Methoden). __init__ initialisiert ein neues Objekt. OOP ordnet Code nach Sachverhalten (z. B. eine Klasse Sensor mit Messwerten und einer Methode zum Mittelwert) statt in langen Prozeduren.',
      },
    ],
    workedExample: {
      title: 'Code im Kopf durchspielen',
      given: 'x = 10; for _ in range(3): x = x // 2; danach print(x).',
      steps: ['Durchlauf 1: x = 10 // 2 = 5.', 'Durchlauf 2: x = 5 // 2 = 2.', 'Durchlauf 3: x = 2 // 2 = 1.'],
      result: 'print(x) gibt 1 aus',
      pitfall: '// ist ganzzahlige Division (rundet ab): 5 // 2 = 2, nicht 2,5.',
    },
    practiceTasks: [
      {
        id: 'py-loop-v1',
        prompt: 'Was gibt print(x) aus, wenn gilt: x = 10, dann dreimal x = x // 2?',
        answer: 1,
        unit: '',
        tolerance: 0.01,
        roundingNote: 'Exakt 1.',
        hint: 'Schrittweise: 10 → 5 → 2 → 1.',
        solutionSteps: ['10 // 2 = 5; 5 // 2 = 2; 2 // 2 = 1.'],
        errorType: 'grundlagen-konzept',
      },
      {
        id: 'py-sum-v1',
        prompt: 'summe = 0; for i in range(2, 7, 2): summe = summe + i. Welchen Wert hat summe danach?',
        answer: 12,
        unit: '',
        tolerance: 0.01,
        roundingNote: 'Exakt 12.',
        hint: 'range(2, 7, 2) erzeugt 2, 4, 6.',
        solutionSteps: ['2 + 4 + 6 = 12.'],
        errorType: 'grundlagen-konzept',
      },
    ],
    quiz: {
      prompt: 'Was ist die Aufgabe von __init__ in einer Klasse?',
      choices: [
        'Ein neues Objekt zu initialisieren, z. B. mit seinen Anfangswerten.',
        'Die Klasse zu löschen.',
        'Einen Schleifenzähler zu erhöhen.',
      ],
      correct: 0,
      feedback: 'Genau: __init__ läuft beim Erzeugen eines Objekts und setzt seine Attribute.',
      errorType: 'grundlagen-konzept',
    },
    pythonExerciseId: 'for-summe',
    keywords: ['python', 'variablen', 'for', 'while', 'if', 'funktion', 'klasse', 'oop', 'range', 'f-string'],
  },
  {
    id: 'regression-multilinear',
    title: 'Multilineare Regression: Mehrere Features, ein Preis',
    stage: 'dqr5',
    level: 'fortgeschritten',
    moduleId: 'd5-vorhersagen',
    sourceId: 'D5-12',
    sourceKind: 'dozentenstoff',
    sourceNote: 'Dozentenstoff D5-12 (Woche 7–8: lineare und multilineare Regression, Eisverkäufe, Škoda) · Eigene Zahlenbeispiele',
    ihkArea: '§ 4 KI und Daten',
    provenance: {
      repo: 'PDF',
      paths: [
        'Künstliche Intelligenz und Maschinelles Lernen/Wochenzusammenfassungen/IHK_KI_ML_Woche_07_Regression_Residuen_MSE_korrigiert.pdf',
        'Künstliche Intelligenz und Maschinelles Lernen/Wochenzusammenfassungen/IHK_KI_ML_Woche_08_Multilineare_Regression_MSE_Regressionsbaum_korrigiert.pdf',
      ],
      ihkStatus: 'Regressionsverfahren prüfungsrelevant (Stufe A); R² und p-Wert nur deuten, Interaktionen und höhere Terme nur verstehen (V).',
      ownPracticeNote: 'Beispiele aus Woche 7–8 übernommen und nachgerechnet; Zahlenbeispiele eigens gewählt.',
    },
    intro:
      'Die einfache lineare Regression kennt ein Feature. Die multilineare Regression kombiniert mehrere: Der Preis eines Gebrauchten hängt von Hubraum, Verbrauch, Kilometerstand und Alter ab – jedes mit eigenem Gewicht β.',
    formula: 'ŷ = β₀ + β₁·x₁ + β₂·x₂ + … + βₙ·xₙ',
    formulaSymbols: 'β₀: Achsenabschnitt, βᵢ: Gewicht (Steigung) von Feature xᵢ, ŷ: Vorhersage.',
    commonMistake:
      'Den Residuum als Vorhersage minus Istwert rechnen (Vorzeichen falsch) oder die Korrelation r als Kausalität lesen: „Mehr Eisverkäufe bei Sonne" heißt nicht, dass die Sonne Verkäufe verursacht – beide hängen von der Temperatur ab.',
    steps: [
      {
        title: 'Vorhersage von Hand',
        body: 'Setze die Feature-Werte in die Modellgleichung ein und rechne schrittweise: Achsenabschnitt plus gewichtete Beiträge. In Woche 8 lag die Handrechnung (7547) nur knapp unter dem Orange-Wert (7553,26) – so prüft man ein Werkzeug.',
      },
      {
        title: 'Residuum und Fehler messen',
        body: 'Residuum e = Istwert − Vorhersage. MAE mittelt Beträge, MSE mittelt Quadrate und bestraft große Fehler stärker. R² vergleicht mit der Mittelwert-Basislinie und wird nur gedeutet.',
      },
      {
        title: 'Korrelation nur deuten',
        body: 'r nahe +1: stark positiv linear; r nahe 0: keine lineare Beziehung. Ein hoher |r| sagt nichts über Ursache und Wirkung und nichts über Nichtlinearität.',
      },
    ],
    workedExample: {
      title: 'Zwei-Feature-Vorhersage',
      given: 'ŷ = 5000 + 100·x₁ + 20·x₂, mit x₁ = 3 und x₂ = 10.',
      steps: ['Beitrag x₁: 100 · 3 = 300.', 'Beitrag x₂: 20 · 10 = 200.', 'Summe: 5000 + 300 + 200 = 5500.'],
      result: 'ŷ = 5500',
      pitfall: 'Jedes β gehört zu genau einem Feature – nicht alle Gewichte auf x₁ anwenden.',
    },
    practiceTasks: [
      {
        id: 'multi-v1',
        prompt: 'Berechne ŷ für ŷ = 1000 + 200·x₁ − 50·x₂ mit x₁ = 4 und x₂ = 6.',
        answer: 1500,
        unit: '',
        tolerance: 0.01,
        roundingNote: 'Exakt 1500.',
        hint: '200·4 = 800 und −50·6 = −300.',
        solutionSteps: ['1000 + 800 − 300 = 1500.'],
        errorType: 'regression-residuum',
      },
      {
        id: 'residuum-v1',
        prompt: 'Istwert 45, Vorhersage 40. Welches Residuum e = Istwert − Vorhersage ergibt sich?',
        answer: 5,
        unit: '',
        tolerance: 0.01,
        roundingNote: 'Exakt 5.',
        hint: 'Istwert minus Vorhersage.',
        solutionSteps: ['45 − 40 = 5.'],
        errorType: 'regression-residuum',
        diagnostics: [
          { wrongValue: -5, tolerance: 0.01, message: '−5 wäre Vorhersage minus Istwert. Das Residuum ist definiert als Istwert − Vorhersage = +5.' },
        ],
      },
    ],
    quiz: {
      prompt: 'Was sagt ein Korrelationskoeffizient r = 0,9 über zwei Merkmale aus?',
      choices: [
        'Es gibt eine starke lineare Beziehung, aber keine Aussage über Ursache und Wirkung.',
        'x₁ verursacht x₂ fast vollständig.',
        'Das Modell wird mit Sicherheit gut generalisieren.',
      ],
      correct: 0,
      feedback: 'Genau: Stärke und Richtung der linearen Beziehung – mehr nicht.',
      errorType: 'regression-residuum',
    },
    labId: 'fehler',
    keywords: ['multilineare regression', 'residuum', 'mse', 'mae', 'korrelation', 'eisverkäufe', 'škoda', 'beta'],
  },
  {
    id: 'reinforcement-grundlagen',
    title: 'Reinforcement Learning: Lernen durch Belohnung (Zusatzmaterial)',
    stage: 'dqr5',
    level: 'anfaenger',
    moduleId: 'd5-grundlagen-mathe',
    sourceId: 'D5-08',
    sourceKind: 'zusatzmaterial',
    sourceNote: 'Zusatzmaterial D5-08 (Reinforcement Learning: Die hungrige Maus) – nicht prüfungsrelevant für DQR 5',
    ihkArea: 'Zusatzmaterial (nicht DQR-5-Prüfungsrelevant)',
    provenance: {
      repo: 'DQR5_Material',
      paths: [
        'DQR5_Material/00_Einstieg/ReinforcmentLearning/Reinforcement3_MazeApp.docx',
      ],
      ihkStatus: 'Reinforcement Learning ist im DQR-5-Prüfungs-Handbuch ausgeschlossen (nicht prüfungsrelevant).',
      ownPracticeNote: 'Konzeptuelle Einführung, eigene Zahlenbeispiele.',
    },
    intro:
      'Beim überwachten Lernen gibt es Labels, beim bestärkenden Lernen nur Belohnungen: Ein Agent probiert Handlungen aus, die Umgebung reagiert, und das System lernt, welche Handlungen langfristig gut sind – etwa eine virtuelle Maus, die den Käse findet.',
    formula: 'γᵗ · r',
    formulaSymbols: 'γ: Diskontierungsfaktor (0 ≤ γ ≤ 1), t: Zeitschritte bis zur Belohnung, r: Belohnung.',
    commonMistake:
      'Exploration und Exploitation vertauschen: Exploration heißt Neues ausprobieren, Exploitation heißt die bisher beste Handlung wiederholen.',
    steps: [
      {
        title: 'Agent, Umgebung, State, Aktion, Belohnung',
        body: 'Der Agent sieht einen Zustand (State), wählt eine Aktion und erhält eine Belohnung. Anders als bei der Regression gibt es kein Ziel-Label pro Schritt – nur Rückmeldung über Erfolg und Misserfolg.',
      },
      {
        title: 'Exploration gegen Exploitation',
        body: 'Immer nur die bisher beste Aktion zu wiederholen (Exploitation) kann ein besseres Verhalten übersehen. Manchmal muss der Agent bewusst Neues ausprobieren (Exploration) – die Balance entscheidet über die Lernqualität.',
      },
      {
        title: 'Diskontierung: Zukunft abwerten',
        body: 'γ < 1 macht ferne Belohnungen weniger wert als sofortige. γ = 0,9 und drei Schritte Abstand: Die Belohnung zählt nur noch 0,9³ = 0,729-mal.',
      },
    ],
    workedExample: {
      title: 'Belohnung nach drei Schritten',
      given: 'Belohnung r = 10 nach t = 3 Schritten, γ = 0,5.',
      steps: ['γᵗ = 0,5³ = 0,125.', 'Abgewertete Belohnung: 0,125 · 10 = 1,25.'],
      result: 'Abgewertete Belohnung = 1,25',
      pitfall: 'γ wird t-mal multipliziert (Potenz), nicht t-mal addiert.',
    },
    practiceTasks: [
      {
        id: 'gamma-v1',
        prompt: 'Berechne γᵗ für γ = 0,9 und t = 2.',
        answer: 0.81,
        unit: '',
        tolerance: 0.01,
        roundingNote: 'Exakt 0,81.',
        hint: '0,9 · 0,9.',
        solutionSteps: ['0,9² = 0,81.'],
        errorType: 'grundlagen-konzept',
      },
    ],
    quiz: {
      prompt: 'Was bedeutet Exploration im bestärkenden Lernen?',
      choices: [
        'Bewusst neue Handlungen ausprobieren, statt nur die bisher beste zu wiederholen.',
        'Die Belohnungen aller Schritte zu ignorieren.',
        'Den Agenten nach jedem Schritt neu zu starten.',
      ],
      correct: 0,
      feedback: 'Genau: Exploration erkundet, Exploitation nutzt das Gewonnene.',
      errorType: 'grundlagen-konzept',
    },
    keywords: ['reinforcement learning', 'agent', 'belohnung', 'exploration', 'exploitation', 'diskontierung', 'gamma', 'zusatzmaterial'],
  },
  {
    id: 'perzeptron-neuron',
    title: 'Neuronale Netze Teil 1: Das Neuron & Perzeptron',
    stage: 'dqr5',
    level: 'anfaenger',
    moduleId: 'd5-netze-testen',
    sourceId: 'D5-13',
    sourceKind: 'dozentenstoff',
    sourceNote: 'Kursunterricht Woche 10 (KW 52, 21.12.2026): Neuronale Netze Teil 1 – Das Neuron · Eigene Übungszahlen nachgerechnet',
    ihkArea: '§ 4 KI und Daten',
    provenance: {
      repo: 'PDF',
      paths: [
        'Künstliche Intelligenz und Maschinelles Lernen/Woche10_KW52/21-12-26_Notiz1.pdf',
        'Künstliche Intelligenz und Maschinelles Lernen/Woche10_KW52/21-12-26_Notiz2.pdf',
      ],
      ihkStatus: 'Grundlagen neuronaler Netze sind prüfungsrelevant; das Heaviside-Perzeptron ist der anschauliche Einstieg (später Sigmoid/ReLU).',
      ownPracticeNote: 'OR/AND/NOT/XOR-Tabellen und Pizza-Beispiel aus den Kursnotizen vom 21.12.2026; alle Summen nachgerechnet.',
    },
    intro:
      'Ein künstliches Neuron ist das vereinfachte Nachbild eines biologischen Neurons: Eingaben werden gewichtet und summiert, eine Aktivierungsfunktion entscheidet über den Ausgang. Beim Perzeptron (Rosenblatt, 1956) ist alles noch von Hand nachvollziehbar – OR, AND und NOT lassen sich so exakt nachbauen, XOR nicht.',
    formula: 'Σ = w_A·x_A + w_B·x_B + bias   ·   out = 1, wenn Σ > 0, sonst 0 (Heaviside)',
    formulaSymbols: 'x: Eingabewert, w: Gewicht (lernbar), bias: Vorspannung (Empfindlichkeit), Σ: gewichtete Summe vor der Aktivierung.',
    commonMistake:
      'Den Bias vergessen oder das Vorzeichen der Gewichte falsch lesen: Positive Gewichte verstärken einen Einfluss, negative hemmen ihn. Und: Das Wissen eines Neurons steckt nur in den Gewichten und im Bias – nirgendwo sonst.',
    steps: [
      {
        title: 'Vom Bio-Neuron zum Perzeptron',
        body: 'Wie ein Computer arbeitet auch das Neuron nach dem EVA-Prinzip (Eingabe → Verarbeitung → Ausgabe), nur lernen die Verbindungen: Jedes Eingabesignal bekommt ein lernbares Gewicht. Anschaulich: Inputs sind Sinnesorgane (Augen, Ohren, Nase), der Bias ist die Empfindlichkeit des Neurons. Achtung, in ML/DL gibt es drei verschiedene „Bias“-Begriffe: (1) den Bias beim Neuron, (2) den Bias im Bias-Varianz-Tradeoff und (3) einen verzerrten Datensatz – in der Klausur genau lesen, welcher gemeint ist.',
      },
      {
        title: 'Die Rechnung: Summe + Heaviside-Schritt',
        body: 'Σ = w_A·x_A + w_B·x_B + bias. Die Heaviside-Step-Funktion macht daraus eine harte Entscheidung: Ist Σ größer als 0, feuert das Neuron (out = 1); ist Σ kleiner oder gleich 0, bleibt es aus (out = 0). Die Linie Σ = 0 ist die Entscheidungsgrenze (Decision Boundary) zwischen den Ja- und Nein-Bereichen – wie bei der logistischen Regression, nur ohne Wahrscheinlichkeiten.',
      },
      {
        title: 'OR, AND und NOT mit einem Neuron',
        body: 'OR: w_A = w_B = 0,5, bias = 0 – schon eine einzige 1 ergibt Σ = 0,5 > 0. AND: w_A = w_B = 0,5, bias = −0,5 – nur bei (1,1) wird Σ = 0,5 positiv, alle anderen Fälle bleiben bei 0 oder −0,5. NOT (ein Eingang): w = −1, bias = 1 – aus 0 wird Σ = 1 (out 1), aus 1 wird Σ = 0 (out 0). Logiktabellen sind hier einfach Trainingsdaten mit vier Zeilen.',
      },
      {
        title: 'XOR: Hier reicht ein Neuron nicht',
        body: 'Bei XOR (1 nur bei genau einer 1) gibt es keine Gerade, die die Punkte (0,1) und (1,0) von (0,0) und (1,1) trennt – beide Geraden-Versuche scheitern. Die Lösung ist die Geburtsstunde neuronaler Netze: ein Neuron für die erste Gerade, ein zweites für die zweite und ein drittes, das beide kombiniert. So entstehen Input-Layer, Hidden-Layer (versteckte Schicht) und Output-Layer. In scikit-learn heißt das Modell passend MLPClassifier (Multi-Layer-Perceptron).',
      },
    ],
    workedExample: {
      title: 'Pizza essen gehen? Das Pizza-Perzeptron',
      given: 'Inputs: A Hunger = 1 (w_A = +0,6), B Regen = 1 (w_B = −0,3), C Lust auf Pizza = 1 (w_C = +0,4), D Ich will Hamburger = 0 (w_D = −0,5), bias = +0,1.',
      steps: [
        'Beiträge: 1·0,6 = +0,6; 1·(−0,3) = −0,3; 1·0,4 = +0,4; 0·(−0,5) = 0.',
        'Summe mit Bias: 0,6 − 0,3 + 0,4 + 0 + 0,1 = 0,8.',
        'Heaviside: 0,8 > 0 → out = 1: Pizza essen gehen.',
      ],
      result: 'Σ = 0,8 → out = 1 (ja, Pizza)',
      pitfall: 'Positive Gewichte verstärken (Hunger, Pizza-Lust), negative hemmen (Regen, Hamburger-Wunsch). Wer die negativen Gewichte weglässt, überschätzt Σ deutlich.',
    },
    practiceTasks: [
      {
        id: 'perzeptron-and-v1',
        prompt: 'AND-Neuron mit w_A = w_B = 0,5 und bias = −0,5, Eingaben A = 1, B = 0. Berechne Σ.',
        answer: 0,
        unit: '',
        tolerance: 0.01,
        roundingNote: 'Exakt 0 (0,5 + 0 − 0,5).',
        hint: 'Σ = A·w_A + B·w_B + bias – der Bias gehört immer dazu.',
        solutionSteps: ['1·0,5 = 0,5 und 0·0,5 = 0.', 'Mit Bias: 0,5 + 0 − 0,5 = 0.'],
        errorType: 'grundlagen-konzept',
        diagnostics: [
          { wrongValue: 0.5, tolerance: 0.01, message: '0,5 wäre die Summe ohne Bias. Mit bias = −0,5 gilt Σ = 0,5 − 0,5 = 0 – das Neuron feuert nicht (out = 0).' },
        ],
      },
      {
        id: 'perzeptron-pizza-v1',
        prompt: 'Pizza-Perzeptron: Hunger = 1 (w = +0,6), Regen = 1 (w = −0,3), Pizza-Lust = 0 (w = +0,4), Hamburger = 1 (w = −0,5), bias = +0,1. Berechne Σ.',
        answer: -0.1,
        unit: '',
        tolerance: 0.01,
        roundingNote: 'Exakt −0,1.',
        hint: 'Beide negativen Gewichte (Regen, Hamburger) mit ihrem Vorzeichen einsetzen.',
        solutionSteps: ['0,6 − 0,3 + 0 − 0,5 = −0,2.', 'Mit Bias: −0,2 + 0,1 = −0,1.'],
        errorType: 'grundlagen-konzept',
        diagnostics: [
          { wrongValue: 0.7, tolerance: 0.01, message: '0,7 käme heraus, wenn Regen und Hamburger-Wunsch (negative Gewichte) weggelassen werden. Richtig: 0,6 − 0,3 − 0,5 + 0,1 = −0,1 → out = 0.' },
        ],
      },
    ],
    quiz: {
      prompt: 'Warum kann ein einzelnes Perzeptron das XOR-Problem nicht lösen?',
      choices: [
        'Es gibt keine Gerade, die die XOR-Punkte in Ja- und Nein-Bereich trennt – man braucht eine versteckte Schicht.',
        'Das Perzeptron hat zu wenige Eingaben.',
        'XOR hat keine Logiktabelle.',
      ],
      correct: 0,
      feedback: 'Genau: Ein Neuron zieht eine Gerade (Σ = 0). XOR braucht zwei Geraden plus ein kombinierendes Neuron – die Geburtsstunde mehrschichtiger Netze.',
      errorType: 'grundlagen-konzept',
    },
    pythonExerciseId: 'perzeptron-rechnen',
    keywords: ['neuronales netz', 'neuron', 'perzeptron', 'perceptron', 'heaviside', 'aktivierungsfunktion', 'bias', 'gewicht', 'xor', 'hidden layer', 'mlp', 'decision boundary', 'rosenblatt', 'pizza'],
  },
  {
    id: 'verzweigungen-verschachtelt',
    title: 'Verschachtelte Verzweigungen: Vom Baum zum if/else-Code',
    stage: 'dqr5',
    level: 'anfaenger',
    moduleId: 'd5-programmieren',
    sourceId: 'D5-11',
    sourceKind: 'dozentenstoff',
    sourceNote: 'Kursunterricht Woche 10 (KW 52, 21.12.2026), Teil 2: Verzweigung bei der Bilderkennung · Eigene Übungszahlen nachgerechnet',
    ihkArea: '§ 4 KI und Daten',
    provenance: {
      repo: 'PDF',
      paths: [
        'Künstliche Intelligenz und Maschinelles Lernen/Woche10_KW52/21-12-26_Notiz2.pdf',
      ],
      ihkStatus: 'Programmiergrundlagen nur lesend (V); Verzweigungen werden gelesen und durchgespielt – wie in der Lektion Python-Grundlagen & OOP.',
      ownPracticeNote: 'Sicherheits-Aufgabe (60 %/90 %) und Baum-Beispiel (hoeheZuBreite) aus den Kursnotizen vom 21.12.2026.',
    },
    intro:
      'Eine Bilderkennung liest Rechnungen ein und gibt an, wie sicher sie sich ist (0–100 %). Die Firma legt fest: ab 90 % automatisch übernehmen, ab 60 % soll ein Mensch prüfen, darunter verwerfen. Diese drei Bereiche sauber als Code zu schreiben – das ist dieselbe Denkweise wie ein Entscheidungsbaum, nur als verschachtelte if/elif/else-Kette.',
    commonMistake:
      'Zwei getrennte if-Blöcke statt einer Kette zu schreiben: Bei sicherheit = 50 würden dann zwei widersprüchliche Ausgaben erscheinen („verwerfen“ und „Mensch soll prüfen“). Oder die Grenzen falsch setzen: „ab 60 %“ heißt >= 60, nicht > 60.',
    steps: [
      {
        title: 'Drei Bereiche auf einer Skala',
        body: '0 bis unter 60: Ergebnis verwerfen (von Hand erfassen). 60 bis unter 90: Mensch soll prüfen. Ab 90 bis 100: automatisch übernehmen. Wer nur „prüfen, wenn sicherheit > 60“ schreibt, verliert den feinen Unterschied zwischen 72 % und 95 % – beide würden gleich behandelt.',
      },
      {
        title: 'Verschachteln oder elif – genau ein Ast läuft',
        body: 'Lösung als Kette: if sicherheit >= 90: übernehmen; elif sicherheit >= 60: Mensch prüfen; else: verwerfen. Oder verschachtelt: if sicherheit >= 60: (innen) if sicherheit >= 90: übernehmen, else: prüfen; else: verwerfen. Beide Formen sind richtig – entscheidend ist: Python wählt genau einen Ausgang und springt dann zum Ende der Verzweigung.',
      },
      {
        title: 'Die Falle: zwei getrennte ifs',
        body: 'Falsch: erst „if sicherheit < 60: verwerfen“, danach ein neues „if sicherheit > 90: übernehmen, else: prüfen“. Bei sicherheit = 50 ist das erste if wahr (Ausgabe 1) und das zweite if falsch, also läuft sein else (Ausgabe 2) – zwei Ausgaben für einen Fall. Eine if/elif/else-Kette (oder Verschachtelung) kann das nicht: Es läuft immer genau ein Ast.',
      },
      {
        title: 'Entscheidungsbaum = verschachtelte Verzweigungen',
        body: 'Jeder Knoten eines Entscheidungsbaums ist eine Verzweigung. Beispiel aus dem Baum: WENN hoeheZuBreite ≤ 1,410 → Klasse „Tasse“; SONST WENN hoeheZuBreite ≤ 5,050 → Klasse „Schere“; SONST → Klasse „Stift“. Als verschachteltes if/else gelesen, ist das exakt derselbe Logik-Ablauf – jeder Schritt im Baum prüft eine Bedingung und zweigt ab.',
      },
    ],
    workedExample: {
      title: 'Sicherheit = 72 durch die Kette schicken',
      given: 'Abschnitt: ab 90 % automatisch übernehmen, ab 60 % Mensch prüft, darunter verwerfen. Geprüft wird sicherheit = 72.',
      steps: [
        'Erste Bedingung: 72 >= 90? Nein → weiter zur nächsten Bedingung.',
        'Zweite Bedingung: 72 >= 60? Ja → Ast „Mensch soll prüfen“ läuft.',
        'Python springt zum Ende der Kette – keine weiteren Bedingungen werden geprüft.',
      ],
      result: 'Ausgabe: Mensch soll prüfen (Bereich 60 bis unter 90)',
      pitfall: 'Die Reihenfolge der Bedingungen zählt: Die 90er-Grenze muss vor der 60er-Grenze geprüft werden, sonst frisst der 60er-Ast die 95er-Fälle.',
    },
    practiceTasks: [
      {
        id: 'vz-bereiche-v1',
        prompt: 'Drei Testwerte: 95, 72 und 40. Wie viele davon gehören in den Bereich „Mensch soll prüfen“ (mindestens 60, aber unter 90)?',
        answer: 1,
        unit: '',
        tolerance: 0.01,
        roundingNote: 'Exakt 1 (nur die 72).',
        hint: '95 liegt ab 90 (übernehmen), 40 liegt unter 60 (verwerfen).',
        solutionSteps: ['95 ≥ 90 → automatisch übernehmen.', '72 liegt zwischen 60 und 90 → Mensch prüft.', '40 < 60 → verwerfen. Also genau 1 Wert im Prüf-Bereich.'],
        errorType: 'grundlagen-konzept',
        diagnostics: [
          { wrongValue: 2, tolerance: 0.01, message: '2 wäre die falsche „> 60 → prüfen“-Denke: Die 95 gehört ab 90 zum Übernehmen, nicht zum Prüfen. Nur die 72 fällt in den Bereich 60 bis unter 90.' },
        ],
      },
      {
        id: 'vz-ausgaben-v1',
        prompt: 'Falscher Code mit zwei getrennten ifs: (1) if sicherheit < 60: „verwerfen“ ausgeben. (2) if sicherheit > 90: „uebernehmen“, else: „pruefen“. Wie viele Ausgaben erscheinen bei sicherheit = 50?',
        answer: 2,
        unit: 'Ausgaben',
        tolerance: 0.01,
        roundingNote: 'Exakt 2 Ausgaben – genau der Bug.',
        hint: 'Beide if-Blöcke werden unabhängig geprüft; der else-Zweig gehört nur zum zweiten if.',
        solutionSteps: ['Block 1: 50 < 60 ist wahr → „verwerfen“ wird ausgegeben.', 'Block 2: 50 > 90 ist falsch → else läuft → „pruefen“ wird ausgegeben.', 'Zwei widersprüchliche Ausgaben für denselben Fall.'],
        errorType: 'grundlagen-konzept',
        diagnostics: [
          { wrongValue: 1, tolerance: 0.01, message: '1 Ausgabe wäre richtig – aber nur mit einer if/elif/else-Kette. Zwei getrennte if-Blöcke geben hier 2 Ausgaben aus.' },
        ],
      },
    ],
    quiz: {
      prompt: 'Warum ist eine if/elif/else-Kette (oder Verschachtelung) bei drei Sicherheits-Bereichen nötig?',
      choices: [
        'Damit genau ein Ast läuft und jeder Fall genau eine Ausgabe bekommt.',
        'Damit Python schneller rechnen kann.',
        'Damit die 90 %-Grenze doppelt geprüft wird.',
      ],
      correct: 0,
      feedback: 'Genau: Sobald ein Ast greift, springt Python zum Ende. Zwei getrennte ifs dagegen könnten zwei widersprüchliche Ausgaben erzeugen.',
      errorType: 'grundlagen-konzept',
    },
    pythonExerciseId: 'sicherheit-verzweigung',
    keywords: ['verzweigung', 'if', 'elif', 'else', 'verschachtelt', 'entscheidungsbaum', 'sicherheit', 'bilderkennung', 'python', 'pseudocode', 'hoeheZuBreite'],
  },
];


