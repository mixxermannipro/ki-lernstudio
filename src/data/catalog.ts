import { DQR5_LESSONS, DQR5_MODULES } from './curriculumDqr5';
import { DQR6_LESSONS, DQR6_MODULES } from './curriculumDqr6';
import { EXPANSION_DQR5_LESSONS, EXPANSION_DQR5_MODULES } from './courseExpansionDqr5';
import { EXPANSION_DQR6_LESSONS, EXPANSION_DQR6_MODULES } from './courseExpansionDqr6';
import {
  ALL_EXAM_CASES,
  ALL_FORMULAS,
  ALL_GLOSSARY,
  ALL_PYTHON_EXERCISES,
} from './referenceAndExam';
import { EXTRA_EXAM_QUESTIONS } from './examQuestionsExtra';
import type {
  DifficultyLevel,
  DqrStage,
  LearningModule,
  LessonUnit,
  SourceKind,
} from '../types/learning';
import type { SearchDocument } from '../lib/search';
import { lessonToExamQuestion, type ExamQuestion } from '../lib/examEngine';

export interface LabDescriptor {
  id: string;
  title: string;
  shortTitle: string;
  stage: DqrStage;
  level: DifficultyLevel;
  sourceId: string;
  sourceKind: SourceKind;
  summary: string;
  featured?: boolean;
  keywords: string[];
}

export const LAB_CATALOG: LabDescriptor[] = [
  {
    id: 'metrik-kosten',
    title: 'Metrik- & Fehlerkosten-Labor',
    shortTitle: 'Metrik & Kosten',
    stage: 'dqr5',
    level: 'fortgeschritten',
    sourceId: 'D5-02',
    sourceKind: 'dozentenstoff',
    summary:
      'Schwellenwert verschieben, FN-/FP-Kosten anpassen und Konfusionsmatrix, Precision, Recall, F1 sowie Fehlerkosten live beobachten.',
    featured: true,
    keywords: [
      'schwellenwert',
      'threshold',
      'confusion matrix',
      'verwechslungsmatrix',
      'precision',
      'recall',
      'f1',
      'fehlerkosten',
      'fn',
      'fp',
    ],
  },
  {
    id: 'rag-werkbank',
    title: 'RAG-Evaluation & Two-Stage Reranker',
    shortTitle: 'RAG & Reranker',
    stage: 'dqr6',
    level: 'profi',
    sourceId: 'D6-05',
    sourceKind: 'dozentenstoff',
    summary:
      'Top-4-Treffer & Faithfulness getrennt messen und im Two-Stage-Modus Bi-Encoder-Recall vs. Cross-Encoder-Reranking (Latenz & Relevanz ≠ Zustimmung) live vergleichen.',
    featured: true,
    keywords: [
      'rag',
      'retrieval',
      'precision@k',
      'recall@k',
      'mrr',
      'reciprocal rank',
      'faithfulness',
      'halluzination',
      'gold-set',
      'bi-encoder',
      'cross-encoder',
      'reranker',
      'two-stage',
      'colbert',
    ],
  },
  {
    id: 'attention-werkbank',
    title: 'Attention, Next-Token-Loss & ViT-Werkbank',
    shortTitle: 'Attention, Loss & ViT',
    stage: 'dqr6',
    level: 'profi',
    sourceId: 'D6-03',
    sourceKind: 'dozentenstoff',
    summary:
      'QKᵀ/√dₖ-Scores und kausale Maske live testen, Next-Token Cross-Entropy Loss −ln(p) & Perplexity erkunden sowie ViT-Patch-Tokens berechnen.',
    featured: true,
    keywords: [
      'attention',
      'transformer',
      'softmax',
      'kausale maske',
      'decoder',
      'vit',
      'vision transformer',
      'patches',
      'cls',
      'cross-entropy',
      'loss',
      'perplexity',
    ],
  },
  {
    id: 'lora-rechner',
    title: 'LoRA-Parameter & Autoencoder-MSE',
    shortTitle: 'LoRA & Autoencoder',
    stage: 'dqr6',
    level: 'fortgeschritten',
    sourceId: 'D6-04',
    sourceKind: 'dozentenstoff',
    summary:
      'ΔW = B·A für beliebige Matrixmaße und Rang r berechnen und Parameteranteil am Basisgewicht W sowie Autoencoder-Rekonstruktionsfehler prüfen.',
    keywords: ['lora', 'rang', 'adapter', 'autoencoder', 'mse', 'rekonstruktion', 'schwellenwert'],
  },
  {
    id: 'langgraph-sim',
    title: 'Lokale LangGraph-Zustandssimulation',
    shortTitle: 'LangGraph-Graph',
    stage: 'dqr6',
    level: 'profi',
    sourceId: 'D6-07',
    sourceKind: 'zusatzmaterial',
    summary:
      'Fiktive Eingaben durch „Daten lesen → Plausibilität prüfen → Ergebnis / Fehlerpfad“ laufen lassen und bedingte Kanten im Zustand beobachten.',
    keywords: ['langgraph', 'agent', 'graph', 'zustand', 'werkzeug', 'fehlerpfad', 'zusatzmaterial'],
  },
  {
    id: 'sigmoid',
    title: 'Sigmoid & Entscheidungsschwelle',
    shortTitle: 'Sigmoid-Kurve',
    stage: 'dqr5',
    level: 'anfaenger',
    sourceId: 'D5-01',
    sourceKind: 'dozentenstoff',
    summary:
      'Logit z = w·x + b und Schwellenwert direkt verändern und die Wahrscheinlichkeitskurve σ(z) live erkunden.',
    keywords: ['sigmoid', 'logistische regression', 'logit', 'wahrscheinlichkeit', 'schwellenwert'],
  },
  {
    id: 'gini',
    title: 'Entscheidungsbaum: Gini & Entropie',
    shortTitle: 'Gini & Split',
    stage: 'dqr5',
    level: 'anfaenger',
    sourceId: 'D5-01',
    sourceKind: 'dozentenstoff',
    summary:
      'Zwei Klassen auf linken und rechten Kindknoten aufteilen und gewichtete Unreinheit sowie Informationsgewinn sofort vergleichen.',
    keywords: ['gini', 'entropie', 'entscheidungsbaum', 'split', 'unreinheit', 'overfitting'],
  },
  {
    id: 'knn-scaler',
    title: 'kNN-Distanzen & Skalierungseffekt',
    shortTitle: 'kNN & Scaler',
    stage: 'dqr5',
    level: 'anfaenger',
    sourceId: 'D5-01',
    sourceKind: 'dozentenstoff',
    summary:
      'Sehen, wie unskalierte Gehalts- vs. Altersachsen die nächsten Nachbarn dominieren und wie z-Score-Skalierung das Bild kippt.',
    keywords: ['knn', 'skalierung', 'standardisierung', 'z-score', 'euklidisch', 'manhattan', 'robust'],
  },
  {
    id: 'fehler',
    title: 'Regressionsfehler: MAE, MSE & R²',
    shortTitle: 'MAE, MSE & R²',
    stage: 'dqr5',
    level: 'fortgeschritten',
    sourceId: 'D5-04',
    sourceKind: 'dozentenstoff',
    summary:
      'Istwerte und Vorhersagen verschieben und beobachten, wie Ausreißer MSE und R² stärker treffen als MAE.',
    keywords: ['regression', 'residuum', 'mae', 'mse', 'rmse', 'r2', 'ausreisser'],
  },
  {
    id: 'boxplot-batchnorm',
    title: 'Boxplot (Tukey-Zäune) & Batch Normalization',
    shortTitle: 'Boxplot & BatchNorm',
    stage: 'dqr5',
    level: 'fortgeschritten',
    sourceId: 'D5-06',
    sourceKind: 'dozentenstoff',
    summary:
      'Live-Boxplot mit Q₁/Q₂/Q₃, Tukey-Zäunen, Whisker-Regel und Ausreißern sowie interaktiver 4-Schritt-Rechner für BatchNorm1d (μ, σ², ẑ, γ·ẑ+β).',
    featured: true,
    keywords: ['boxplot', 'quartil', 'iqr', 'tukey', 'whisker', 'ausreisser', 'batchnorm', 'batch normalization', 'gamma', 'beta', 'running stats'],
  },
  {
    id: 'pca-cnn-ts',
    title: 'PCA-Varianz, CNN-Maße & Zeitreihen-Drift',
    shortTitle: 'PCA · CNN · Zeitreihe',
    stage: 'dqr5',
    level: 'fortgeschritten',
    sourceId: 'D5-06',
    sourceKind: 'dozentenstoff',
    summary:
      'Kompakte Rechenwerkbank für Eigenwert-Varianzanteile, CNN-Ausgabedimensionen inkl. Batches und Zeitreihen-Driftprognosen.',
    keywords: ['pca', 'eigenwert', 'varianz', 'cnn', 'kernel', 'padding', 'stride', 'batch', 'zeitreihe', 'drift'],
  },
];

export const ALL_MODULES: LearningModule[] = [
  ...DQR5_MODULES,
  ...DQR6_MODULES,
  ...EXPANSION_DQR5_MODULES,
  ...EXPANSION_DQR6_MODULES,
].sort((a, b) => a.order - b.order || (a.id < b.id ? -1 : 1));
export const ALL_LESSONS: LessonUnit[] = [
  ...DQR5_LESSONS,
  ...DQR6_LESSONS,
  ...EXPANSION_DQR5_LESSONS,
  ...EXPANSION_DQR6_LESSONS,
];

export const MODULE_BY_ID = new Map<string, LearningModule>(
  ALL_MODULES.map((m) => [m.id, m])
);

export const LESSON_BY_ID = new Map<string, LessonUnit>(
  ALL_LESSONS.map((l) => [l.id, l])
);

export const VALID_LESSON_IDS = new Set<string>(ALL_LESSONS.map((l) => l.id));

export const LAB_BY_ID = new Map<string, LabDescriptor>(
  LAB_CATALOG.map((lab) => [lab.id, lab])
);

export const ALL_EXAM_QUESTIONS: ExamQuestion[] = [
  ...ALL_LESSONS.map((lesson) => {
    const mod = MODULE_BY_ID.get(lesson.moduleId);
    return lessonToExamQuestion(lesson, mod ? mod.title : lesson.stage.toUpperCase());
  }),
  ...EXTRA_EXAM_QUESTIONS,
];

export const STAGE_LABELS: Record<DqrStage, string> = {
  dqr5: 'DQR 5 · Berufsspezialist',
  dqr6: 'DQR 6 · Bachelor Professional',
};

export const STAGE_SHORT: Record<DqrStage, string> = {
  dqr5: 'DQR 5',
  dqr6: 'DQR 6',
};

export const LEVEL_LABELS: Record<DifficultyLevel, string> = {
  anfaenger: 'Anfänger',
  fortgeschritten: 'Fortgeschritten',
  profi: 'Profi',
};

export const SOURCE_KIND_LABELS: Record<SourceKind, string> = {
  dozentenstoff: 'Dozentenstoff',
  konzeptentwurf: 'Konzeptentwurf',
  zusatzmaterial: 'Zusatzmaterial',
  'eigene-uebung': 'Eigene Übung',
};

/**
 * Full unified search index across lessons, individual practice calculations,
 * interactive labs, exam cases, formulas, glossary items, and Python exercises.
 */
export const SEARCH_DOCUMENTS: SearchDocument[] = [
  ...ALL_LESSONS.map((lesson): SearchDocument => {
    const mod = MODULE_BY_ID.get(lesson.moduleId);
    return {
      id: `lesson:${lesson.id}`,
      kind: 'lektion',
      title: lesson.title,
      subtitle: `${STAGE_SHORT[lesson.stage]} · ${LEVEL_LABELS[lesson.level]} · ${mod?.title ?? ''}`,
      body: [
        lesson.intro,
        lesson.formula ?? '',
        lesson.commonMistake,
        lesson.ihkArea,
        ...lesson.steps.map((s) => `${s.title} ${s.body}`),
      ].join(' '),
      stage: lesson.stage,
      level: lesson.level,
      sourceId: lesson.sourceId,
      route: `#/lektion/${lesson.id}`,
      keywords: [
        ...(lesson.keywords ?? []),
        lesson.sourceId,
        SOURCE_KIND_LABELS[lesson.sourceKind],
        lesson.ihkArea,
      ],
    };
  }),
  ...ALL_LESSONS.flatMap((lesson) =>
    (lesson.practiceTasks ?? []).map(
      (task, idx): SearchDocument => ({
        id: `task:${lesson.id}:${task.id}`,
        kind: 'aufgabe',
        title: `Rechenaufgabe: ${lesson.title}${idx > 0 ? ` (Variante ${idx + 1})` : ''}`,
        subtitle: `${STAGE_SHORT[lesson.stage]} · ${LEVEL_LABELS[lesson.level]} · ${lesson.sourceId}`,
        body: `${task.prompt} ${task.hint} ${task.solutionSteps.join(' ')}`,
        stage: lesson.stage,
        level: lesson.level,
        sourceId: lesson.sourceId,
        route: `#/lektion/${lesson.id}`,
        keywords: [...(lesson.keywords ?? []), task.errorType, 'rechnen', 'aufgabe', 'übung'],
      })
    )
  ),
  ...LAB_CATALOG.map(
    (lab): SearchDocument => ({
      id: `lab:${lab.id}`,
      kind: 'labor',
      title: lab.title,
      subtitle: `${STAGE_SHORT[lab.stage]} · ${LEVEL_LABELS[lab.level]} · Interaktives Labor`,
      body: lab.summary,
      stage: lab.stage,
      level: lab.level,
      sourceId: lab.sourceId,
      route: `#/labor/${lab.id}`,
      keywords: lab.keywords,
    })
  ),
  ...ALL_EXAM_CASES.map(
    (c): SearchDocument => ({
      id: `case:${c.id}`,
      kind: 'fall',
      title: c.title,
      subtitle: `${STAGE_SHORT[c.stage]} · ${LEVEL_LABELS[c.level]} · ${c.ihkAreas.join(' · ')}`,
      body: `${c.context} ${c.transfer} ${c.tasks.map((t) => t.question).join(' ')}`,
      stage: c.stage,
      level: c.level,
      sourceId: c.sourceIds.join(', '),
      route: `#/fall/${c.id}`,
      keywords: [...c.sourceIds, ...c.ihkAreas, 'betriebsfall', 'situationsklausur', 'prüfung'],
    })
  ),
  ...ALL_FORMULAS.map(
    (f): SearchDocument => ({
      id: `formula:${f.id}`,
      kind: 'formel',
      title: f.name,
      subtitle: `${STAGE_SHORT[f.stage]} · ${f.equation}`,
      body: `${f.symbols} ${f.example}`,
      stage: f.stage,
      sourceId: f.sourceId,
      route: f.labId ? `#/wissen?q=${encodeURIComponent(f.name)}` : '#/wissen',
      keywords: [f.equation, f.sourceId ?? '', 'formel'],
    })
  ),
  ...ALL_GLOSSARY.map(
    (g): SearchDocument => ({
      id: `glossary:${g.term}`,
      kind: 'glossar',
      title: g.term,
      subtitle: `${STAGE_SHORT[g.stage]} · Fachbegriff`,
      body: g.definition,
      stage: g.stage,
      sourceId: g.sourceId,
      route: `#/wissen?tab=glossar&q=${encodeURIComponent(g.term)}`,
      keywords: [g.term, g.sourceId ?? '', 'glossar', 'definition'],
    })
  ),
  ...ALL_PYTHON_EXERCISES.map(
    (ex): SearchDocument => ({
      id: `python:${ex.id}`,
      kind: 'python',
      title: `Python: ${ex.title}`,
      subtitle: `${STAGE_SHORT[ex.stage]} · ${LEVEL_LABELS[ex.level]} · ${ex.topic}`,
      body: `${ex.task} ${ex.hint}`,
      stage: ex.stage,
      level: ex.level,
      sourceId: ex.sourceId,
      route: `#/python/${ex.id}`,
      keywords: [ex.topic, ex.sourceId ?? '', 'python', 'code', 'programmieraufgabe'],
    })
  ),
];
