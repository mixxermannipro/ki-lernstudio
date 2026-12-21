export type DqrStage = 'dqr5' | 'dqr6';
export type DifficultyLevel = 'anfaenger' | 'fortgeschritten' | 'profi';
export type SourceKind = 'dozentenstoff' | 'konzeptentwurf' | 'zusatzmaterial' | 'eigene-uebung';
export type ThemeMode = 'system' | 'light' | 'dark';

export type ErrorTypeId =
  | 'precision-recall-verwechselt'
  | 'skalierung-leakage'
  | 'fehlerkosten-gewichtung'
  | 'pca-varianz'
  | 'regression-residuum'
  | 'zeitreihe-drift'
  | 'cnn-dimension'
  | 'autoencoder-mse'
  | 'kosinus-norm'
  | 'attention-maske'
  | 'lora-parameter'
  | 'rag-evaluation'
  | 'baum-gini'
  | 'distanz-knn'
  | 'statistik-streuung'
  | 'batch-norm'
  | 'boxplot-iqr'
  | 'bi-cross-encoder'
  | 'cross-entropy-loss'
  | 'grundlagen-konzept';

export interface SourceProvenance {
  repo: 'DQR5_Material' | 'DQR6_Material' | 'PDF';
  paths: string[];
  ihkStatus: string;
  ownPracticeNote: string;
}

export interface DiagnosticRule {
  /** If the student's numeric answer is close to this distractor value, explain the exact misconception */
  wrongValue: number;
  tolerance?: number;
  message: string;
}

export interface NumericPracticeTask {
  id: string;
  prompt: string;
  answer: number;
  unit: string;
  tolerance: number;
  roundingNote: string;
  hint: string;
  solutionSteps: string[];
  errorType: ErrorTypeId;
  diagnostics?: DiagnosticRule[];
}

export interface QuizQuestion {
  prompt: string;
  choices: string[];
  correct: number;
  feedback: string;
  errorType: ErrorTypeId;
}

export interface WorkedExample {
  title: string;
  given: string;
  steps: string[];
  result: string;
  pitfall: string;
}

export interface LessonUnit {
  id: string;
  title: string;
  stage: DqrStage;
  level: DifficultyLevel;
  moduleId: string;
  sourceId: string; // e.g. 'D5-02', 'D6-05'
  sourceKind: SourceKind;
  sourceNote: string;
  provenance?: SourceProvenance;
  ihkArea: string; // e.g. '§ 4 KI und Daten'
  intro: string;
  formula?: string;
  formulaSymbols?: string;
  commonMistake: string;
  steps: Array<{ title: string; body: string }>;
  workedExample?: WorkedExample;
  practiceTasks?: NumericPracticeTask[]; // multiple deterministic variants for adaptive retry!
  quiz: QuizQuestion;
  labId?: string;
  pythonExerciseId?: string;
  keywords?: string[];
}

export interface LearningModule {
  id: string;
  stage: DqrStage;
  title: string;
  summary: string;
  order: number;
  sourceIds: string[];
}

export interface MistakeRecord {
  id: string;
  errorType: ErrorTypeId;
  lessonId: string;
  taskId?: string;
  wrongCount: number;
  resolvedCount: number;
  lastWrongAt: number;
  lastWrongNote: string;
  nextVariantIndex: number;
}

export interface ExamAttempt {
  questionIds: string[];
  answers: Array<number | null>;
  mode: 'kurztest' | 'ueben';
  stageFilter: 'alle' | DqrStage;
  startedAt: number;
  endsAt: number | null;
  /** Display order per question id: display position -> original choice index. */
  choiceOrders?: Record<string, number[]>;
  /** Seed used to build this attempt (for reproducibility in tests). */
  seed?: number;
}

export interface ExamReasoningSection {
  title: string;
  prompt: string;
  ihkRef?: string;
  checklist: string[];
  alternative?: string;
  followUps?: Array<{ question: string; direction: string }>;
}

export interface ExamCaseTask {
  question: string;
  answer: number;
  unit: string;
  tolerance?: number;
  explanation: string;
  errorType: ErrorTypeId;
  diagnostics?: DiagnosticRule[];
}

export interface ExamCase {
  id: string;
  title: string;
  stage: DqrStage;
  level: DifficultyLevel;
  sourceIds: string[];
  sourceLabel: string;
  ihkAreas: string[];
  labId: string;
  context: string;
  hint: string;
  tasks: ExamCaseTask[];
  transfer: string;
  reasoning?: ExamReasoningSection[];
  provenance?: SourceProvenance;
  sources?: Array<{ label: string; url: string }>;
}

export interface FormulaItem {
  id: string;
  name: string;
  stage: DqrStage;
  sourceId?: string;
  equation: string;
  symbols: string;
  example: string;
  labId?: string;
}

export interface GlossaryItem {
  term: string;
  stage: DqrStage;
  definition: string;
  sourceId?: string;
}

/** Extra check case: starter variables are replaced, then the code must still produce `expected`. */
export interface PythonCheckCase {
  label: string;
  assignments: Record<string, string | number>;
  expected: string[];
}

export interface PythonExercise {
  id: string;
  title: string;
  stage: DqrStage;
  level: DifficultyLevel;
  topic: string;
  sourceId?: string;
  steps: Array<[string, string]>;
  task: string;
  starter: string;
  solution: string;
  hint: string;
  expected: string[];
  /** When present, "Prüfen" also runs these changed-input cases, so a fixed print() cannot pass. */
  testCases?: PythonCheckCase[];
  lessonId?: string;
}

export interface PythonExample {
  id: string;
  title: string;
  code: string;
}
