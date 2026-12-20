import type { LearningModule, LessonUnit } from '../types/learning';

/**
 * Kursinhalts-Erweiterung DQR 6, abgeleitet aus DQR6_Material (M00–M8).
 * Alle Zahlen wurden vor dem Einbau nachgerechnet.
 * Eigene Übungsformulierungen, keine Originalprüfungen.
 */

export const EXPANSION_DQR6_MODULES: LearningModule[] = [
  {
    id: 'd6-agenten',
    stage: 'dqr6',
    order: 5,
    title: 'Agenten, Skills & Dokumenten-Pipeline',
    summary: 'Vom Chat zum Agenten: Skills, Tools, MCP, LangGraph-State und die PDF-Aufbereitungs-Pipeline.',
    sourceIds: ['D6-13', 'D6-14'],
  },
];

export const EXPANSION_DQR6_LESSONS: LessonUnit[] = [
  {
    id: 'vae-elbo',
    title: 'VAE: ELBO, KL-Divergenz & Reparameterisierungstrick',
    stage: 'dqr6',
    level: 'fortgeschritten',
    moduleId: 'd6-repraesentationen',
    sourceId: 'D6-09',
    sourceKind: 'dozentenstoff',
    sourceNote: 'Dozentenstoff D6-09 (M1b VAE-Notebooks) · Eigene Zahlenbeispiele',
    ihkArea: '§ 4 KI und Daten',
    provenance: {
      repo: 'DQR6_Material',
      paths: [
        'DQR6_Material/M1b_AutonecoderVAE/NN_Vautoencoder_MNIST.ipynb',
        'DQR6_Material/M1b_AutonecoderVAE/VAE_MNIST_14x14_tf2170.ipynb',
      ],
      ihkStatus: 'Variational Autoencoder vertieft den DQR-6-Stoff zu Autoencodern (M1a/M1b).',
      ownPracticeNote: 'Alle Übungszahlen eigens gewählt und nachgerechnet.',
    },
    intro:
      'Ein Variational Autoencoder (VAE) lernt keine einzelne Zwischenrepräsentation, sondern eine Verteilung: Der Encoder liefert Lage μ und Streuung σ, der Decoder sampelt aus dieser Verteilung. Die KL-Divergenz zieht die Verteilung zum Standard-Prior N(0,1).',
    formula: 'KL = ½ · Σ (μ² + σ² − 1 − ln σ²)   ·   z = μ + σ · ε',
    formulaSymbols: 'μ, σ: Encoder-Ausgaben je Dimension, ε ~ N(0,1): zufällige Standard-Normalzahl, KL: Kullback-Leibler-Divergenz zum Prior.',
    commonMistake:
      'σ mit σ² verwechseln (in der KL-Formel steht σ², aber der Reparameterisierungstrick multipliziert mit σ) oder glauben, der VAE speichere eine feste Kodierung wie ein normaler Autoencoder.',
    steps: [
      {
        title: 'Encoder gibt eine Verteilung aus',
        body: 'Statt eines Punktes liefert der Encoder je Dimension μ und σ. Das macht den latenten Raum glatt: Nachbarpunkte erzeugen ähnliche Ausgaben.',
      },
      {
        title: 'Reparameterisierungstrick',
        body: 'z = μ + σ·ε trennt den Zufall (ε) von den lernbaren Parametern (μ, σ). So kann der Gradient durch den Sampling-Schritt hindurchfließen.',
      },
      {
        title: 'ELBO: Rekonstruktion gegen Regularisierung',
        body: 'Das Trainingsziel maximiert die Evidenzuntergrenze ELBO = Rekonstruktion − KL. Ein kleiner Rekonstruktionsfehler ohne KL würde den latenten Raum beliebig auseinanderziehen; die KL hält ihn geordnet.',
      },
    ],
    workedExample: {
      title: 'KL für eine Dimension mit μ = 2, σ = 1',
      given: 'μ = 2, σ = 1 (also σ² = 1, ln 1 = 0).',
      steps: ['KL = ½ · (μ² + σ² − 1 − ln σ²) = ½ · (4 + 1 − 1 − 0) = ½ · 4 = 2.'],
      result: 'KL = 2',
      pitfall: 'Bei μ = 0, σ = 1 ist KL = 0 – die Verteilung stimmt exakt mit dem Prior überein.',
    },
    practiceTasks: [
      {
        id: 'kl-v1',
        prompt: 'Berechne die KL-Divergenz für eine Dimension mit μ = 2 und σ = 1.',
        answer: 2,
        unit: '',
        tolerance: 0.01,
        roundingNote: 'Exakt 2.',
        hint: '½ · (4 + 1 − 1 − ln 1).',
        solutionSteps: ['ln 1 = 0 → ½ · (4 + 1 − 1 − 0) = ½ · 4 = 2.'],
        errorType: 'autoencoder-mse',
      },
      {
        id: 'kl-v2',
        prompt: 'Berechne die KL-Divergenz für μ = 0 und σ = 1.',
        answer: 0,
        unit: '',
        tolerance: 0.01,
        roundingNote: 'Exakt 0.',
        hint: 'Alle Terme: μ² = 0, σ² = 1, ln σ² = 0.',
        solutionSteps: ['½ · (0 + 1 − 1 − 0) = 0.'],
        errorType: 'autoencoder-mse',
      },
      {
        id: 'reparam-v1',
        prompt: 'μ = 1,5, σ = 0,5, ε = 2. Berechne z = μ + σ · ε.',
        answer: 2.5,
        unit: '',
        tolerance: 0.01,
        roundingNote: 'Exakt 2,5.',
        hint: 'σ·ε = 0,5 · 2 = 1.',
        solutionSteps: ['z = 1,5 + 0,5 · 2 = 1,5 + 1 = 2,5.'],
        errorType: 'autoencoder-mse',
      },
    ],
    quiz: {
      prompt: 'Warum braucht der VAE den Reparameterisierungstrick?',
      choices: [
        'Er trennt den Zufall ε von den lernbaren Parametern μ und σ, sodass der Gradient durchlaufen kann.',
        'Er macht den Decoder überflüssig.',
        'Er garantiert fehlerfreie Rekonstruktionen.',
      ],
      correct: 0,
      feedback: 'Genau: Ohne Trennung wäre der Sampling-Schritt für das Training undurchlässig.',
      errorType: 'autoencoder-mse',
    },
    keywords: ['vae', 'elbo', 'kl-divergenz', 'reparameterisierung', 'prior', 'latent', 'encoder'],
  },
  {
    id: 'word2vec-skipgram',
    title: 'Word2Vec: Skip-Gram, CBOW & Negative Sampling',
    stage: 'dqr6',
    level: 'anfaenger',
    moduleId: 'd6-repraesentationen',
    sourceId: 'D6-10',
    sourceKind: 'dozentenstoff',
    sourceNote: 'Dozentenstoff D6-10 (M2b Word2Vec-Lernhilfe, Skip-Gram) · Eigene Zahlenbeispiele',
    ihkArea: '§ 4 KI und Daten',
    provenance: {
      repo: 'DQR6_Material',
      paths: [
        'DQR6_Material/M2b_Word2Vec/Apps/Word2Vec/README.md',
        'DQR6_Material/M2b_Word2Vec/Apps/WordEmbeddingsDeutsch/02_handreichung_embeddings.pdf',
      ],
      ihkStatus: 'Word Embeddings und Word2Vec sind DQR-6-Stoff (M2b); die Lernhilfe arbeitet bewusst nur mit Skip-Gram.',
      ownPracticeNote: 'Alle Übungszahlen eigens gewählt und nachgerechnet.',
    },
    intro:
      'Word2Vec lernt Wortvektoren aus Kontext: Wörter, die in ähnlichen Umgebungen vorkommen, bekommen ähnliche Vektoren. Skip-Gram sagt Kontextwörter aus einem Zielwort voraus, CBOW umgekehrt – und Analogien wie „König − Mann + Frau ≈ Königin" entstehen fast von selbst.',
    formula: 'P(w_kontext | w_ziel) = Softmax über das Vokabular',
    formulaSymbols: 'w_ziel: Eingabewort, w_kontext: vorhergesagtes Wort im Fenster, Softmax: Wahrscheinlichkeit über alle Vokabularwörter.',
    commonMistake:
      'CBOW und Skip-Gram vertauschen oder glauben, die Analogie-Rechnung gelte immer. Sie scheitert bei seltenen Wörtern und vielen Beziehungen – Vektor Nähe ist keine Faktengarantie.',
    steps: [
      {
        title: 'Skip-Gram gegen CBOW',
        body: 'Skip-Gram: Ein Zielwort → mehrere Kontextwörter (je Fenster). CBOW: Alle Kontextwörter → ein Zielwort. Skip-Gram ist besonders bei seltenen Wörtern stärker.',
      },
      {
        title: 'Fenster und One-Hot-Kontexte',
        body: 'Fenstergröße 2 heißt: bis zu 2 Wörter links und 2 rechts. Die Kontextvektoren werden summiert; das Zielwort wird als One-Hot-Vektor eingegeben.',
      },
      {
        title: 'Negative Sampling und Analogien',
        body: 'Statt alle Vokabularwörter zu bewerten, trainiert Negative Sampling gegen wenige zufällig gezogene Negativbeispiele. Die gelernten Vektoren erlauben Rechenoperationen wie König − Mann + Frau ≈ Königin.',
      },
    ],
    workedExample: {
      title: 'Kontextpaare bei Fenstergröße 1',
      given: 'Text mit 8 Wörtern, Fenstergröße 1.',
      steps: ['Endwörter haben 1 Kontext, die 6 Innenwörter 2 Kontexte.', 'Gesamt: 2·1 + 6·2 = 2 + 12 = 14 Paare.', 'Allgemein: 2·(n − 1) = 2·7 = 14.'],
      result: '14 Kontextpaare',
      pitfall: 'Das letzte Wort hat nur einen linken Nachbarn – nicht jedes Wort hat 2 Kontexte.',
    },
    practiceTasks: [
      {
        id: 'fenster-v1',
        prompt: 'Wie viele Kontextwörter maximal pro Zielwort bei Fenstergröße 3?',
        answer: 6,
        unit: 'Wörter',
        tolerance: 0.01,
        roundingNote: 'Exakt 6 (3 links + 3 rechts).',
        hint: 'Fenster zählt in beide Richtungen.',
        solutionSteps: ['3 links + 3 rechts = 6.'],
        errorType: 'kosinus-norm',
      },
      {
        id: 'paare-v1',
        prompt: 'Ein Text hat 10 Wörter. Wie viele Kontextpaare erzeugt Skip-Gram mit Fenstergröße 1?',
        answer: 18,
        unit: 'Paare',
        tolerance: 0.01,
        roundingNote: 'Exakt 18.',
        hint: 'Allgemein: 2·(n − 1).',
        solutionSteps: ['2·(10 − 1) = 18.'],
        errorType: 'kosinus-norm',
      },
    ],
    quiz: {
      prompt: 'Was unterscheidet Skip-Gram von CBOW?',
      choices: [
        'Skip-Gram sagt Kontextwörter aus einem Zielwort voraus; CBOW sagt das Zielwort aus seinen Kontextwörtern.',
        'Skip-Gram nutzt nur Zahlen, CBOW nur Text.',
        'CBOW trainiert ausschließlich auf Negativbeispielen.',
      ],
      correct: 0,
      feedback: 'Genau: Die Vorhersage-Richtung ist vertauscht – alles Weitere folgt daraus.',
      errorType: 'kosinus-norm',
    },
    keywords: ['word2vec', 'skip-gram', 'cbow', 'negative sampling', 'fenster', 'analogie', 'one-hot', 'softmax'],
  },
  {
    id: 'transformer-vertieft',
    title: 'Transformer vertieft: Position, Köpfe & Feed-Forward',
    stage: 'dqr6',
    level: 'profi',
    moduleId: 'd6-architekturen',
    sourceId: 'D6-11',
    sourceKind: 'dozentenstoff',
    sourceNote: 'Dozentenstoff D6-11 (M2a Transformer-Lehrbuch, GuppyLM) · Eigene Zahlenbeispiele',
    ihkArea: '§ 4 KI und Daten',
    provenance: {
      repo: 'DQR6_Material',
      paths: [
        'DQR6_Material/M2a_Transformer/Dokumente/Transformer_Lehrbuch.md',
        'DQR6_Material/M2a_Transformer/Dokumente/Bachelor14November/Gruppenarbeitsphase/Arbeitsblatt_D_Lernsignal_und_Optimierer.md',
      ],
      ihkStatus: 'Transformer-Architektur ist DQR-6-Stoff (M2a); Attention-Scores werden im Labor, nicht als Herleitung, geprüft.',
      ownPracticeNote: 'Alle Übungszahlen eigens gewählt und nachgerechnet.',
    },
    intro:
      'Attention allein weiß nicht, in welcher Reihenfolge Wörter stehen – deshalb bekommt jeder Token eine Positionsinformation dazu. Mehrere Aufmerksamkeitsköpfe schauen parallel auf verschiedene Aspekte, und das Feed-Forward-Netz verarbeitet jeden Token einzeln.',
    formula: 'd_k = d_model / h   ·   PE(pos, 2i) = sin(pos / 10000^(2i/d_model))',
    formulaSymbols: 'h: Anzahl der Köpfe, d_model: Modellbreite, pos: Position des Tokens, i: Dimensionsindex.',
    commonMistake:
      'Glauben, Attention lerne die Reihenfolge automatisch, oder d_k mit d_model verwechseln. Ohne Positional Encoding sieht der Transformer „der Hund beißt den Mann" und „der Mann beißt den Hund" gleich.',
    steps: [
      {
        title: 'Positionale Kodierung',
        body: 'Sinus- und Kosinusfunktionen kodieren die Position in den Vektor hinein, sodass der Transformer Reihenfolgen unterscheiden kann. Die Frequenzen fallen mit der Dimension ab.',
      },
      {
        title: 'Multi-Head Attention',
        body: 'Jeder Kopf hat eigene Q, K, V-Projektionen mit Dimension d_k = d_model / h. Ein Kopf kann Syntax, ein anderer Fernbeziehungen verfolgen – die Ergebnisse werden konkateniert.',
      },
      {
        title: 'Residual, LayerNorm und Feed-Forward',
        body: 'Nach Attention und Feed-Forward-Netz folgen Residualverbindung und LayerNorm. Das Feed-Forward-Netz (zwei lineare Schichten mit Nichtlinearität) wird für jeden Token unabhängig angewendet.',
      },
    ],
    workedExample: {
      title: 'Kopfdimension und Score-Skalierung',
      given: 'd_model = 512, h = 8 Köpfe, Score Q·Kᵀ = 32.',
      steps: ['d_k = 512 / 8 = 64.', 'Skaliert: 32 / √64 = 32 / 8 = 4.'],
      result: 'd_k = 64, skalierter Score = 4',
      pitfall: 'Die Wurzel von d_k, nicht d_k selbst, teilt den Score – sonst werden Softmax-Wahrscheinlichkeiten zu spitz.',
    },
    practiceTasks: [
      {
        id: 'dk-v1',
        prompt: 'd_model = 256, h = 4 Köpfe. Berechne d_k.',
        answer: 64,
        unit: '',
        tolerance: 0.01,
        roundingNote: 'Exakt 64.',
        hint: 'd_model / h.',
        solutionSteps: ['256 / 4 = 64.'],
        errorType: 'attention-maske',
      },
      {
        id: 'att-score-v1',
        prompt: 'Score Q·Kᵀ = 32 und d_k = 64. Berechne den skalierten Score 32 / √d_k.',
        answer: 4,
        unit: '',
        tolerance: 0.01,
        roundingNote: 'Exakt 4.',
        hint: '√64 = 8.',
        solutionSteps: ['32 / 8 = 4.'],
        errorType: 'attention-maske',
      },
    ],
    quiz: {
      prompt: 'Warum braucht der Transformer eine Positionale Kodierung?',
      choices: [
        'Attention ist positionsunempfindlich; ohne Kodierung ist die Wortreihenfolge für das Modell unsichtbar.',
        'Sie ersetzt die Einbettungen vollständig.',
        'Sie verhindert alle Halluzinationen.',
      ],
      correct: 0,
      feedback: 'Genau: Die Kodierung injiziert die Reihenfolge in die Vektoren.',
      errorType: 'attention-maske',
    },
    labId: 'attention-werkbank',
    keywords: ['transformer', 'positional encoding', 'multi-head', 'feed-forward', 'layernorm', 'residual', 'dk'],
  },
  {
    id: 'llm-evaluation-m4',
    title: 'LLM-Evaluation (M4): Messen, wenn es kein Label gibt',
    stage: 'dqr6',
    level: 'fortgeschritten',
    moduleId: 'd6-anpassung-eval',
    sourceId: 'D6-12',
    sourceKind: 'dozentenstoff',
    sourceNote: 'Dozentenstoff D6-12 (M4-Evaluation-Modulkonzept) · Eigene Zahlenbeispiele',
    ihkArea: '§ 4 KI und Daten',
    provenance: {
      repo: 'DQR6_Material',
      paths: [
        'DQR6_Material/M4_LLMEvaluation/M4-Evaluation-Modulkonzept-v0.2.md',
      ],
      ihkStatus: 'M4-Evaluation ist DQR-6-Stoff; Gold-Set, LLM-Judge und Reliabilität sind der fachliche Kern.',
      ownPracticeNote: 'Alle Übungszahlen eigens gewählt und nachgerechnet.',
    },
    intro:
      'Bei einem Klassifikator gibt es ein Label und eine Konfusionsmatrix. Bei generativen KI-Antworten gibt es oft gar keine Referenzlösung – dann brauchst du ein Instrument: klare Bewertungsregeln, ein Gold-Set und Messen mit Misstrauen.',
    formula: 'κ = (p_o − p_e) / (1 − p_e)',
    formulaSymbols: 'p_o: beobachtete Übereinstimmung der Bewerter, p_e: Übereinstimmung durch Zufall, κ: Cohen’s Kappa.',
    commonMistake:
      'Faithfulness mit Correctness verwechseln (belegt im Kontext ≠ extern richtig) oder einem LLM-Judge blind vertrauen, ohne ihn selbst gegen menschliche Urteile zu prüfen.',
    steps: [
      {
        title: 'Objektivität, Reliabilität, Validität',
        body: 'Objektivität: hängt das Urteil vom Bewerter ab? Reliabilität: käme bei Wiederholung dasselbe heraus? Validität: misst das Kriterium, was gemeint ist? Ein Benchmark ist eine Operationalisierung, keine Wahrheit.',
      },
      {
        title: 'Gold-Set und Zufallskorrektur',
        body: 'Ein Gold-Set ist ein kuratierter, menschlich geprüfter Referenzdatensatz. Cohen’s Kappa korrigiert die Übereinstimmung zweier Bewerter um den Zufall: Hohe Übereinstimmung bei offensichtlichen Fällen kann fast durch Raten entstehen.',
      },
      {
        title: 'Der Richter ist selbst ein Prüfling',
        body: 'LLM-Judges leiden unter Position-Bias, Verbositäts-Bias und Selbstpräferenz. Deshalb: Judge gegen Menschen swap-pen, Bootstrap zur Streuungsmessung, und die Triade Zerlegen – Messen – Misstrauen.',
      },
    ],
    workedExample: {
      title: 'Kappa mit p_o = 0,85 und p_e = 0,5',
      given: 'Zwei Bewerter stimmen in 85 % der Fälle überein; Zufall läge bei 50 %.',
      steps: ['κ = (0,85 − 0,5) / (1 − 0,5) = 0,35 / 0,5 = 0,7.'],
      result: 'κ = 0,7',
      pitfall: 'Rohe Übereinstimmung (85 %) überschätzt die Qualität, wenn der Zufall schon 50 % liefert.',
    },
    practiceTasks: [
      {
        id: 'kappa-v1',
        prompt: 'p_o = 0,8 und p_e = 0,5. Berechne Cohen’s Kappa.',
        answer: 0.6,
        unit: '',
        tolerance: 0.01,
        roundingNote: 'Exakt 0,6.',
        hint: '(0,8 − 0,5) / (1 − 0,5).',
        solutionSteps: ['(0,3) / 0,5 = 0,6.'],
        errorType: 'rag-evaluation',
      },
      {
        id: 'kappa-v2',
        prompt: 'p_o = 0,9 und p_e = 0,6. Berechne Cohen’s Kappa.',
        answer: 0.75,
        unit: '',
        tolerance: 0.01,
        roundingNote: 'Exakt 0,75.',
        hint: 'Zähler 0,3, Nenner 0,4.',
        solutionSteps: ['(0,9 − 0,6) / (1 − 0,6) = 0,3 / 0,4 = 0,75.'],
        errorType: 'rag-evaluation',
      },
    ],
    quiz: {
      prompt: 'Was bedeutet „Faithfulness ≠ Correctness" bei RAG?',
      choices: [
        'Eine Aussage kann im gelieferten Kontext belegt sein und trotzdem extern falsch sein, wenn das Dokument selbst falsch ist.',
        'Faithfulness misst nur die Länge der Antwort.',
        'Correctness wird immer durch Precision ersetzt.',
      ],
      correct: 0,
      feedback: 'Genau: Faithfulness prüft die Treue zum Kontext, Correctness die Wahrheit der Welt.',
      errorType: 'rag-evaluation',
    },
    keywords: ['llm-evaluation', 'gold-set', 'cohens kappa', 'reliabilität', 'validität', 'llm-judge', 'bootstrap', 'faithfulness'],
  },
  {
    id: 'agenten-skills-mcp',
    title: 'Vom Chat zum Agenten: Skills, Tools, MCP & LangGraph',
    stage: 'dqr6',
    level: 'fortgeschritten',
    moduleId: 'd6-agenten',
    sourceId: 'D6-13',
    sourceKind: 'dozentenstoff',
    sourceNote: 'Dozentenstoff D6-13 (M7a Agenten-Grundlagen, M7 LangGraph) · Eigene Beispiele',
    ihkArea: '§ 5 Projekte & Pilot',
    provenance: {
      repo: 'DQR6_Material',
      paths: [
        'DQR6_Material/M7a_AgentenGrundlagen/Handreichungen/vom_chat_zum_agenten.md',
        'DQR6_Material/M7a_AgentenGrundlagen/Handreichungen/harness_karte.md',
        'DQR6_Material/M7_Langgraph/LanggraphSDD/Phase5_langgraph_konventionen.md',
      ],
      ihkStatus: 'Agenten und LangGraph sind DQR-6-Stoff (M7a/M7); für DQR 5 ist das Thema ausgeschlossen.',
      ownPracticeNote: 'Konzeptuelle Einführung, eigene Beispiele.',
    },
    intro:
      'Ein Chat antwortet einmal. Ein Agent plant Schritte, ruft Werkzeuge auf, beobachtet das Ergebnis und entscheidet weiter. Skills bündeln wiederverwendbare Anweisungen, Tools sind ausführbare Funktionen, MCP ist die gemeinsame Schnittstelle zu ihnen.',
    commonMistake:
      'Skills und Tools verwechseln: Ein Skill ist Wissen/Anweisung (Prompt), ein Tool ist ausführbarer Code. Oder glauben, ein Agent brauche kein Gedächtnis – ohne State wiederholt er dieselben Schritte.',
    steps: [
      {
        title: 'Chat, Skill, Tool und MCP sauber trennen',
        body: 'Ein Chat: eine Frage, eine Antwort. Ein Skill: wiederverwendbare Fachanweisung (z. B. „Kaffee zubereiten" mit Hausregeln). Ein Tool: eine Funktion, die der Agent aufruft (Datei lesen, Suche). MCP (Model Context Protocol) standardisiert den Anschluss von Tools und Datenquellen.',
      },
      {
        title: 'Der Harness: Schleife, Kontext, Werkzeuge',
        body: 'Der Harness (die Laufzeitumgebung) trägt die Schleife: beobachten → entscheiden → handeln → beobachten. Kontext-Management (Progressive Disclosure) gibt dem Modell nur die Information, die es gerade braucht.',
      },
      {
        title: 'LangGraph: Graph statt Prompt-Kette',
        body: 'LangGraph modelliert den Ablauf als Graphen: Knoten sind Schritte, Kanten Übergänge, bedingte Kanten Routen, der State trägt alle Daten weiter. ReAct kombiniert Denken (Reasoning) mit Handeln (Acting) in dieser Schleife.',
      },
    ],
    workedExample: {
      title: 'Skill gegen Tool',
      given: 'Ein Agent soll eine CSV-Analyse erstellen.',
      steps: ['Skill „numerisch": Anweisung, welche Kennzahlen zu prüfen sind (Median, Streuung, Ausreißer).', 'Tool „lese_csv": ausführbare Funktion, die die Datei lädt.', 'Agent: liest Skill, ruft Tool auf, interpretiert das Ergebnis, wiederholt bei Fehlern.'],
      result: 'Skill = Wissen, Tool = Handlung, Agent = Schleife',
      pitfall: 'Ein Skill allein führt nichts aus – ohne Tool bleibt er Text.',
    },
    quiz: {
      prompt: 'Was beschreibt MCP (Model Context Protocol) am besten?',
      choices: [
        'Eine Standard-Schnittstelle, über die Agenten Werkzeuge und Datenquellen anschließen.',
        'Ein neues Sprachmodell für Agenten.',
        'Ein Dateiformat für Prompts.',
      ],
      correct: 0,
      feedback: 'Genau: MCP standardisiert, wie Agenten an Tools und Daten kommen.',
      errorType: 'grundlagen-konzept',
    },
    keywords: ['agent', 'skill', 'tool', 'mcp', 'langgraph', 'state', 'react', 'harness', 'kontext'],
  },
  {
    id: 'pdf-pipeline',
    title: 'PDF-Aufbereitung: Von der Seite zum RAG-tauglichen Text',
    stage: 'dqr6',
    level: 'anfaenger',
    moduleId: 'd6-betrieb-vertiefung',
    sourceId: 'D6-14',
    sourceKind: 'dozentenstoff',
    sourceNote: 'Dozentenstoff D6-14 (M8 PDF-Process: Layout, OCR, Lektorat, Bilder) · Eigene Zahlenbeispiele',
    ihkArea: '§ 4 KI und Daten',
    provenance: {
      repo: 'DQR6_Material',
      paths: [
        'DQR6_Material/M8_PDFProcess/Handreichungen/PIPELINE_Dokumentenaufbereitung.md',
        'DQR6_Material/M8_PDFProcess/specSets/specset_pdf_extraction/spec.md',
      ],
      ihkStatus: 'Dokumentenaufbereitung ist DQR-6-Stoff (M8) und Voraussetzung für RAG-Gold-Sets.',
      ownPracticeNote: 'Alle Übungszahlen eigens gewählt und nachgerechnet.',
    },
    intro:
      'Ein gescanntes Buch ist für ein Sprachmodell nur dann nutzbar, wenn es in sauberen, geordneten Text verwandelt wurde. Die Pipeline tut das in vier Stufen: Layout erkennen, Text per OCR extrahieren, Markdown lektorieren und Bilder mit Metadaten anreichern.',
    formula: 'Chanks = ⌈(Tokens − Chunk) / (Chunk − Overlap)⌉ + 1',
    formulaSymbols: 'Tokens: Dokumentlänge, Chunk: Chunk-Größe, Overlap: überlappende Tokens je Chunk.',
    commonMistake:
      'Marginalien (Seitenrandnotizen) als Haupttext zu behandeln oder Chunks ohne Überlappung zu schneiden – dann zerreißt ein Satz mitten in einem Chunk, und die Suche findet ihn nicht mehr.',
    steps: [
      {
        title: 'Stufe 1–2: Layout und OCR',
        body: 'Zuerst werden Blöcke erkannt und klassifiziert (Überschrift, Fließtext, Tabelle, Bild, Marginalie). Dann liest OCR (z. B. PaddleOCR-VL) den Text je Block aus. Die Lesefolge muss zur Seite passen, sonst wandert der Text durcheinander.',
      },
      {
        title: 'Stufe 3–4: Lektorat und Bilder',
        body: 'Ein LLM-Lektorat korrigiert OCR-Fehler in Markdown, ohne Inhalte zu erfinden. Bilder werden optimiert und mit Vision-Metadaten (Beschreibung, XMP) versehen, damit auch sie durchsuchbar sind.',
      },
      {
        title: 'Chunking für RAG',
        body: 'Der saubere Text wird in Chunks zerlegt, die mit Overlap überlappen. Chunk-Größe und Overlap entscheiden, ob die Suche einen vollständigen Gedankengang findet oder nur Bruchstücke.',
      },
    ],
    workedExample: {
      title: 'Chunks für 1200 Tokens',
      given: 'Chunk-Größe 300, Overlap 50.',
      steps: ['Schrittweite: 300 − 50 = 250.', '⌈(1200 − 300) / 250⌉ + 1 = ⌈3,6⌉ + 1 = 4 + 1 = 5.'],
      result: '5 Chunks',
      pitfall: 'Overlap wird von der Chunk-Größe abgezogen (Schrittweite), nicht addiert.',
    },
    practiceTasks: [
      {
        id: 'chunk-v1',
        prompt: 'Dokument mit 1200 Tokens, Chunk-Größe 300, Overlap 50. Wie viele Chunks entstehen?',
        answer: 5,
        unit: 'Chunks',
        tolerance: 0.01,
        roundingNote: 'Exakt 5.',
        hint: 'Schrittweite 250, dann ⌈(1200−300)/250⌉ + 1.',
        solutionSteps: ['⌈900 / 250⌉ + 1 = 4 + 1 = 5.'],
        errorType: 'grundlagen-konzept',
      },
      {
        id: 'chunk-v2',
        prompt: 'Dokument mit 900 Tokens, Chunk-Größe 300, Overlap 60. Wie viele Chunks entstehen?',
        answer: 4,
        unit: 'Chunks',
        tolerance: 0.01,
        roundingNote: 'Exakt 4.',
        hint: 'Schrittweite 300 − 60 = 240.',
        solutionSteps: ['⌈(900 − 300) / 240⌉ + 1 = ⌈2,5⌉ + 1 = 3 + 1 = 4.'],
        errorType: 'grundlagen-konzept',
      },
    ],
    quiz: {
      prompt: 'Warum ist Overlap beim Chunking wichtig?',
      choices: [
        'Damit Sätze und Gedankengänge an Chunk-Grenzen nicht verloren gehen.',
        'Overlap verdoppelt die Dokumentlänge automatisch.',
        'Ohne Overlap funktioniert OCR nicht.',
      ],
      correct: 0,
      feedback: 'Genau: Die Überlappung hält Kontext an den Schnittstellen erhalten.',
      errorType: 'grundlagen-konzept',
    },
    keywords: ['pdf', 'ocr', 'layout', 'chunking', 'overlap', 'markdown', 'lektorat', 'docling', 'rag'],
  },
  {
    id: 'resnet-superposition',
    title: 'ResNet & Superposition: Wenn Netze mehr speichern als Dimensionen',
    stage: 'dqr6',
    level: 'profi',
    moduleId: 'd6-repraesentationen',
    sourceId: 'D6-15',
    sourceKind: 'dozentenstoff',
    sourceNote: 'Dozentenstoff D6-15 (M00 ResNet-Handout: Superposition im 2D-Residualstrom) · Eigene Zahlenbeispiele',
    ihkArea: '§ 4 KI und Daten',
    provenance: {
      repo: 'DQR6_Material',
      paths: [
        'DQR6_Material/M00_TheorieNuggets/Resnet/Handout Superposition im 2D-Residualstrom.md',
        'DQR6_Material/M00_TheorieNuggets/Resnet/spec_residualApp.md',
      ],
      ihkStatus: 'Residualverbindungen vertiefen den DQR-6-Stoff zu Autoencodern und Transformer-Blöcken.',
      ownPracticeNote: 'Alle Übungszahlen eigens gewählt und nachgerechnet.',
    },
    intro:
      'Tiefe Netze verlieren das Lernsignal: Jede Schicht skaliert den Gradienten, bis er verschwindet. Residualverbindungen addieren die Eingabe zur Ausgabe hinzu – das Netz lernt nur noch die Änderung. Und im latenten Raum kann es mehr Merkmale speichern, als Dimensionen vorhanden sind: Superposition.',
    formula: 'y = F(x) + x   ·   dL/dx = dL/dy · (1 + F′(x))',
    formulaSymbols: 'F(x): gelernte Änderung, x: Eingabe (Shortcut), F′(x): Ableitung von F.',
    commonMistake:
      'Die Residualverbindung als „zweite Eingabe" lesen statt als Addition: Das Netz ersetzt nicht die Darstellung, es korrigiert sie. Ohne Shortcut ist F(x) = 0 die Ausnahme, mit Shortcut ist sie der Ausgangspunkt.',
    steps: [
      {
        title: 'Das Problem: Vanishing Gradients',
        body: 'Bei vielen Schichten multiplizieren sich kleine Faktoren zu fast null. Der Gradient erreicht die frühen Schichten kaum noch – sie lernen fast nichts.',
      },
      {
        title: 'Der Shortcut löst es',
        body: 'y = F(x) + x gibt dem Gradienten einen direkten Pfad: Selbst wenn F′(x) ≈ 0 ist, fließt dL/dy über die 1 in (1 + F′) zurück. Identität wird der Default, den das Netz nur bei Bedarf korrigiert.',
      },
      {
        title: 'Superposition',
        body: 'Ein 2D-Residualstrom kann mehr als zwei Merkmale speichern, indem er sie als überlagerte Richtungen kodiert (z. B. ein Fünfeck). Bias + ReLU legen Schwellen fest, welche Merkmale aktiv sind – und wo Übersprechen entsteht.',
      },
    ],
    workedExample: {
      title: 'Residualausgabe',
      given: 'x = 3, gelernte Änderung F(x) = −1.',
      steps: ['y = F(x) + x = −1 + 3 = 2.'],
      result: 'y = 2',
      pitfall: 'Nicht F(x) allein ausgeben – die Eingabe x wird addiert.',
    },
    practiceTasks: [
      {
        id: 'residual-v1',
        prompt: 'x = 5, F(x) = −2. Berechne y = F(x) + x.',
        answer: 3,
        unit: '',
        tolerance: 0.01,
        roundingNote: 'Exakt 3.',
        hint: '−2 + 5.',
        solutionSteps: ['y = −2 + 5 = 3.'],
        errorType: 'autoencoder-mse',
      },
      {
        id: 'residual-grad-v1',
        prompt: 'F′(x) = 0,5. Berechne den Gradienten-Faktor (1 + F′(x)).',
        answer: 1.5,
        unit: '',
        tolerance: 0.01,
        roundingNote: 'Exakt 1,5.',
        hint: '1 + 0,5.',
        solutionSteps: ['1 + 0,5 = 1,5 – der Gradient wird verstärkt statt geschwächt.'],
        errorType: 'autoencoder-mse',
      },
    ],
    quiz: {
      prompt: 'Warum helfen Residualverbindungen gegen Vanishing Gradients?',
      choices: [
        'Der Gradient hat über die Addition von x einen direkten Pfad, der mindestens den Faktor 1 trägt.',
        'Sie entfernen alle Aktivierungsfunktionen.',
        'Sie machen das Training deterministisch.',
      ],
      correct: 0,
      feedback: 'Genau: Die „1" in (1 + F′(x)) ist der Shortcut, der das Signal durchreicht.',
      errorType: 'autoencoder-mse',
    },
    keywords: ['resnet', 'residualverbindung', 'vanishing gradient', 'superposition', 'shortcut', 'identity'],
  },
];

