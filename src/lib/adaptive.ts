import { isAnswerClose, parseGermanNumber, fmt } from './math';
import type {
  ErrorTypeId,
  MistakeRecord,
  NumericPracticeTask,
  ThemeMode,
  ExamAttempt,
} from '../types/learning';

export interface ErrorTypeInfo {
  id: ErrorTypeId;
  label: string;
  tip: string;
}

export const ERROR_TYPE_META: Record<ErrorTypeId, ErrorTypeInfo> = {
  'precision-recall-verwechselt': {
    id: 'precision-recall-verwechselt',
    label: 'Precision, Recall oder Nenner verwechselt',
    tip: 'Precision teilt durch vorhergesagt Positiv (TP + FP), Recall durch tatsächlich Positiv (TP + FN).',
  },
  'skalierung-leakage': {
    id: 'skalierung-leakage',
    label: 'Skalierung oder Data Leakage',
    tip: 'Parameter (Mittelwert, Standardabweichung, Min/Max, Median) immer nur auf Trainingsdaten fitten.',
  },
  'fehlerkosten-gewichtung': {
    id: 'fehlerkosten-gewichtung',
    label: 'Fehlerkosten-Rechnung (FN vs. FP)',
    tip: 'Trenne FN (übersehene positive Fälle) und FP (Fehlalarme) und multipliziere jeweils mit dem eigenen Kostensatz.',
  },
  'pca-varianz': {
    id: 'pca-varianz',
    label: 'PCA & erklärte Varianz',
    tip: 'Addiere die Eigenwerte der gewählten Komponenten und teile durch die Summe aller Eigenwerte.',
  },
  'regression-residuum': {
    id: 'regression-residuum',
    label: 'Residuum, MAE/MSE oder R²',
    tip: 'Residuum = Istwert − Vorhersage. Für R² vergleiche SSE mit der Gesamtabweichung SST zur Mittelwert-Basislinie.',
  },
  'zeitreihe-drift': {
    id: 'zeitreihe-drift',
    label: 'Zeitreihen-Differenzierung & Drift',
    tip: 'Erste Differenz: Δyₜ = yₜ − yₜ₋₁. Der mittlere Drift ist der Durchschnitt aller n − 1 Differenzen.',
  },
  'cnn-dimension': {
    id: 'cnn-dimension',
    label: 'CNN-Ausgabegröße oder Batches',
    tip: 'Formel je Dimension: floor((N + 2·P − K) / S) + 1. Bei Batches ohne drop_last zählt der Rest als eigener Batch.',
  },
  'autoencoder-mse': {
    id: 'autoencoder-mse',
    label: 'Rekonstruktionsfehler (MSE) & Schwelle',
    tip: 'Differenzen zuerst quadrieren, dann durch die Anzahl der Merkmale teilen.',
  },
  'kosinus-norm': {
    id: 'kosinus-norm',
    label: 'Skalarprodukt, Norm & Kosinusähnlichkeit',
    tip: 'cos(a, b) = (a · b) / (‖a‖ · ‖b‖). Bei einem Nullvektor ist der Nenner 0 und die Formel undefiniert.',
  },
  'attention-maske': {
    id: 'attention-maske',
    label: 'Attention-Gewichte, Maskierung & ViT-Patches',
    tip: 'Maskierte Positionen bekommen vor Softmax −∞, also Gewicht 0. Die übrigen Gewichte summieren sich auf 1.',
  },
  'lora-parameter': {
    id: 'lora-parameter',
    label: 'LoRA-Faktorisierung ΔW = B · A',
    tip: 'B hat (Zeilen × r) und A hat (r × Spalten) Parameter. Summe: r · (Zeilen + Spalten).',
  },
  'rag-evaluation': {
    id: 'rag-evaluation',
    label: 'RAG-Suche (P@k, R@k, RR) vs. Faithfulness',
    tip: 'Trenne Suche (Dokumente in Top-k gegen Gold-Set) und Antwortbildung (belegte Aussagen im Kontext).',
  },
  'baum-gini': {
    id: 'baum-gini',
    label: 'Gini, Entropie & Split-Gewichtung',
    tip: 'Kinderknoten immer anteilig nach ihrer Fallzahl (n_Kind / n_gesamt) gewichten.',
  },
  'distanz-knn': {
    id: 'distanz-knn',
    label: 'Euklidische vs. Manhattan-Distanz',
    tip: 'Manhattan addiert Beträge |Δx| + |Δy|; Euklidisch zieht √(Δx² + Δy²).',
  },
  'statistik-streuung': {
    id: 'statistik-streuung',
    label: 'Quartile, Varianz & Tukey-Zäune',
    tip: 'Stichprobenvarianz teilt durch n − 1, Grundgesamtheit durch n. Oberer Zaun = Q₃ + 1,5 · IQR.',
  },
  'batch-norm': {
    id: 'batch-norm',
    label: 'Batch Normalization (Spalten-Statistik, γ/β & Inferenz)',
    tip: 'Normalisiere spaltenweise je Neuron über den Mini-Batch: erst μ und σ², dann ẑ = (z − μ)/√(σ²+ε), dann y = γ·ẑ + β. Je Neuron entstehen 2 lernbare Parameter.',
  },
  'boxplot-iqr': {
    id: 'boxplot-iqr',
    label: 'Boxplot, IQR, Tukey-Zäune & Whisker-Regel',
    tip: 'IQR = Q₃ − Q₁. Wichtig: Whisker enden beim kleinsten bzw. größten tatsächlichen Messwert innerhalb der Zäune, nicht am Zaun selbst.',
  },
  'bi-cross-encoder': {
    id: 'bi-cross-encoder',
    label: 'Two-Stage RAG: Bi-Encoder (Recall) vs. Cross-Encoder (Precision)',
    tip: 'Bi-Encoder braucht 1 Anfrage-Durchlauf + Indexsuche (hoher Recall); Cross-Encoder bewertet k Kandidaten paarweise (k Durchläufe, hohe Precision). Relevanz ≠ Zustimmung.',
  },
  'cross-entropy-loss': {
    id: 'cross-entropy-loss',
    label: 'Next-Token Cross-Entropy Loss & Perplexity',
    tip: 'Lₜ = −ln(p) nutzt den natürlichen Logarithmus der Wahrscheinlichkeit des wahren nächsten Tokens. Kleines p führt zu stark steigendem Verlust.',
  },
  'grundlagen-konzept': {
    id: 'grundlagen-konzept',
    label: 'Fachbegriff oder Einordnung',
    tip: 'Lies die Begriffsdefinition und prüfe das typische Gegenbeispiel in der Lektion.',
  },
};

export interface NumericEvaluation {
  status: 'empty' | 'invalid' | 'right' | 'wrong';
  parsed: number | null;
  message: string;
}

/**
 * Evaluates a user's numeric answer with targeted diagnostic feedback
 * (German comma/dot support, percent vs decimal detection, sign-flip detection, and task-specific misconceptions).
 */
export function evaluateNumericAnswer(
  rawInput: string,
  task: Pick<NumericPracticeTask, 'answer' | 'unit' | 'tolerance' | 'roundingNote' | 'diagnostics'>
): NumericEvaluation {
  if (!rawInput || !rawInput.trim()) {
    return {
      status: 'empty',
      parsed: null,
      message: 'Bitte gib zuerst eine Zahl ein (Komma oder Punkt, z. B. 0,75 oder 75).',
    };
  }

  const parsed = parseGermanNumber(rawInput, task.unit);
  if (parsed === null) {
    return {
      status: 'invalid',
      parsed: null,
      message: `„${rawInput.trim()}“ konnte nicht als Zahl gelesen werden. Erlaubt sind z. B. 0,75 oder 0.75${task.unit ? ` (Einheit: ${task.unit})` : ''}.`,
    };
  }

  const tol = task.tolerance ?? 0.005;
  if (isAnswerClose(parsed, task.answer, tol)) {
    return {
      status: 'right',
      parsed,
      message: `Richtig! Dein Wert ${fmt(parsed)}${task.unit ? ' ' + task.unit : ''} stimmt.`,
    };
  }

  // 1. Check task-specific misconception rules first
  if (task.diagnostics) {
    for (const rule of task.diagnostics) {
      if (isAnswerClose(parsed, rule.wrongValue, rule.tolerance ?? Math.max(tol, 0.01))) {
        return {
          status: 'wrong',
          parsed,
          message: rule.message,
        };
      }
    }
  }

  // 2. Check percent vs decimal confusion (100x off)
  if (task.unit === '%' && task.answer > 0 && isAnswerClose(parsed * 100, task.answer, Math.max(tol, 0.2))) {
    return {
      status: 'wrong',
      parsed,
      message: `Du hast den Anteil als Dezimalzahl (${fmt(parsed)}) eingegeben – gesucht ist der Wert in Prozent (${fmt(parsed * 100)} %).`,
    };
  }
  if (task.unit === '' && task.answer > 0 && task.answer <= 1 && isAnswerClose(parsed / 100, task.answer, Math.max(tol, 0.005))) {
    return {
      status: 'wrong',
      parsed,
      message: `Du hast einen Prozentwert (${fmt(parsed)}) eingegeben – hier ist der Dezimalwert zwischen 0 und 1 gefragt (durch 100 teilen).`,
    };
  }

  // 3. Sign flip check
  if (task.answer !== 0 && isAnswerClose(-parsed, task.answer, tol)) {
    return {
      status: 'wrong',
      parsed,
      message: 'Der Betrag stimmt, aber das Vorzeichen ist umgekehrt. Prüfe die Reihenfolge der Subtraktion (z. B. Ist minus Vorhersage).',
    };
  }

  // 4. Close rounding error check (within 5x tolerance or 0.05)
  if (Math.abs(parsed - task.answer) <= Math.max(tol * 6, 0.05)) {
    return {
      status: 'wrong',
      parsed,
      message: `Sehr nah dran! Prüfe die Rundung und Zwischenschritte (${task.roundingNote}).`,
    };
  }

  return {
    status: 'wrong',
    parsed,
    message: `Dein Wert ${fmt(parsed)}${task.unit ? ' ' + task.unit : ''} passt noch nicht. Nutze den Hinweis oder prüfe Ansatz und Einheit (${task.roundingNote}).`,
  };
}

export function recordMistake(
  mistakes: MistakeRecord[],
  input: {
    errorType: ErrorTypeId;
    lessonId: string;
    taskId?: string;
    note: string;
    now?: number;
  }
): MistakeRecord[] {
  const now = input.now ?? Date.now();
  const key = `${input.lessonId}::${input.errorType}`;
  const existing = mistakes.find((m) => m.id === key);
  if (existing) {
    return mistakes.map((m) =>
      m.id === key
        ? {
            ...m,
            taskId: input.taskId ?? m.taskId,
            wrongCount: m.wrongCount + 1,
            lastWrongAt: now,
            lastWrongNote: input.note,
            nextVariantIndex: m.nextVariantIndex + 1,
          }
        : m
    );
  }
  return [
    {
      id: key,
      errorType: input.errorType,
      lessonId: input.lessonId,
      taskId: input.taskId,
      wrongCount: 1,
      resolvedCount: 0,
      lastWrongAt: now,
      lastWrongNote: input.note,
      nextVariantIndex: 1,
    },
    ...mistakes,
  ];
}

export function resolveMistake(
  mistakes: MistakeRecord[],
  lessonId: string,
  errorType: ErrorTypeId
): MistakeRecord[] {
  const key = `${lessonId}::${errorType}`;
  return mistakes.map((m) =>
    m.id === key
      ? {
          ...m,
          resolvedCount: m.resolvedCount + 1,
        }
      : m
  );
}

export function activeMistakes(mistakes: MistakeRecord[]): MistakeRecord[] {
  return mistakes
    .filter((m) => m.resolvedCount < m.wrongCount)
    .sort((a, b) => b.lastWrongAt - a.lastWrongAt);
}

export function pickPracticeVariant(
  tasks: NumericPracticeTask[],
  variantIndex: number
): NumericPracticeTask {
  if (tasks.length === 0) {
    throw new Error('No practice tasks available');
  }
  return tasks[Math.abs(variantIndex) % tasks.length];
}

// --- Safe Local Storage with Non-Destructive Legacy Import ---
export const STORAGE_KEY_V2 = 'ki-lernstudio:v2';
export const LEGACY_MAIN_KEY = 'ki-lernstudio:v1';
export const LEGACY_EXAM_KEY = 'ki-lernstudio:pruefung:v1';
export const LEGACY_PYTHON_KEY = 'ki-lernstudio:python:v1';

export interface CaseDraft {
  inputs: string[];
  notes: Record<number, string>;
  checkedRubric: Record<string, boolean>;
  showSolutionIdx: Record<number, boolean>;
  updatedAt: number;
}

export function sanitizeCaseDraft(raw: unknown): CaseDraft | null {
  if (!raw || typeof raw !== 'object') return null;
  const d = raw as Record<string, unknown>;
  if (!Array.isArray(d.inputs) || !d.inputs.every((v) => typeof v === 'string')) return null;
  if (!d.notes || typeof d.notes !== 'object' || Array.isArray(d.notes)) return null;
  if (!d.checkedRubric || typeof d.checkedRubric !== 'object' || Array.isArray(d.checkedRubric)) return null;
  const notes: Record<number, string> = {};
  for (const [k, v] of Object.entries(d.notes as Record<string, unknown>)) {
    if (/^\d+$/.test(k) && typeof v === 'string') notes[Number(k)] = v;
  }
  const checkedRubric: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(d.checkedRubric as Record<string, unknown>)) {
    if (typeof v === 'boolean') checkedRubric[k] = v;
  }
  const showSolutionIdx: Record<number, boolean> = {};
  if (d.showSolutionIdx && typeof d.showSolutionIdx === 'object') {
    for (const [k, v] of Object.entries(d.showSolutionIdx as Record<string, unknown>)) {
      if (/^\d+$/.test(k) && typeof v === 'boolean') showSolutionIdx[Number(k)] = v;
    }
  }
  return {
    inputs: [...(d.inputs as string[])],
    notes,
    checkedRubric,
    showSolutionIdx,
    updatedAt: typeof d.updatedAt === 'number' ? d.updatedAt : 0,
  };
}

export interface FlashcardProgress {
  box: 1 | 2 | 3;
  lastReviewedAt: number;
}

export interface AppPersistedState {
  version: 2;
  theme: ThemeMode;
  stage: 'alle' | 'dqr5' | 'dqr6';
  level: 'alle' | 'anfaenger' | 'fortgeschritten' | 'profi';
  doneLessons: string[];
  lastLessonId: string | null;
  lastCaseId: string | null;
  lastPythonId: string | null;
  mistakes: MistakeRecord[];
  examAttempt: ExamAttempt | null;
  examFinishedAttempt: ExamAttempt | null;
  examWrongIds: string[];
  pythonDone: string[];
  pythonCode: Record<string, string>;
  caseDrafts: Record<string, CaseDraft>;
  flashcardProgress: Record<string, FlashcardProgress>;
  migratedLegacyCount: number;
}

/** Lesson that teaches the competence behind each error type. Every value must be a real lesson id (tested). */
export const ERROR_LESSON_MAP: Record<ErrorTypeId, string> = {
  'precision-recall-verwechselt': 'metriken-fehlerkosten',
  'skalierung-leakage': 'skalierung-knn',
  'fehlerkosten-gewichtung': 'metriken-fehlerkosten',
  'pca-varianz': 'pca-varianz',
  'regression-residuum': 'regression-interaktion',
  'zeitreihe-drift': 'zeitreihen-drift',
  'cnn-dimension': 'pytorch-cnn-transfer',
  'autoencoder-mse': 'autoencoder-vae-resnet',
  'kosinus-norm': 'embeddings-kosinus',
  'attention-maske': 'transformer-vit',
  'lora-parameter': 'lora-anpassung',
  'rag-evaluation': 'rag-llm-evaluation',
  'baum-gini': 'baeume-forest',
  'distanz-knn': 'skalierung-knn',
  'statistik-streuung': 'statistik-grundlagen',
  'batch-norm': 'batch-normalization',
  'boxplot-iqr': 'boxplot-ausreisser',
  'bi-cross-encoder': 'bi-cross-encoder-rag',
  'cross-entropy-loss': 'transformer-vit',
  'grundlagen-konzept': 'landkarte',
};

export function lessonForErrorType(errorType: ErrorTypeId): string | null {
  return ERROR_LESSON_MAP[errorType] ?? null;
}

/** Spaced review: a mistake solved once is due again after one day (fixed rule, timezone-independent). */
export const REVIEW_DELAY_MS = 24 * 60 * 60 * 1000;

export function isSpacedReviewDue(mistake: MistakeRecord, now: number): boolean {
  if (mistake.resolvedCount === 0) return true;
  return now >= mistake.lastWrongAt + REVIEW_DELAY_MS;
}

export function nextReviewAt(mistake: MistakeRecord): number {
  return mistake.resolvedCount === 0 ? mistake.lastWrongAt : mistake.lastWrongAt + REVIEW_DELAY_MS;
}

export function createDefaultState(): AppPersistedState {
  return {
    version: 2,
    theme: 'system',
    stage: 'alle',
    level: 'alle',
    doneLessons: [],
    lastLessonId: null,
    lastCaseId: null,
    lastPythonId: null,
    mistakes: [],
    examAttempt: null,
    examFinishedAttempt: null,
    examWrongIds: [],
    pythonDone: [],
    pythonCode: {},
    caseDrafts: {},
    flashcardProgress: {},
    migratedLegacyCount: 0,
  };
}

const KNOWN_ERROR_TYPES = new Set<string>(Object.keys(ERROR_TYPE_META));

function sanitizeMistakes(raw: unknown, validLessonIds: Set<string>): MistakeRecord[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((m): m is MistakeRecord => {
    if (!m || typeof m !== 'object') return false;
    const r = m as Record<string, unknown>;
    return (
      typeof r.id === 'string' &&
      typeof r.errorType === 'string' &&
      KNOWN_ERROR_TYPES.has(r.errorType) &&
      typeof r.lessonId === 'string' &&
      validLessonIds.has(r.lessonId) &&
      typeof r.wrongCount === 'number' &&
      typeof r.resolvedCount === 'number' &&
      typeof r.lastWrongAt === 'number'
    );
  }).map((m) => ({
    ...m,
    taskId: typeof m.taskId === 'string' ? m.taskId : undefined,
    lastWrongNote: typeof m.lastWrongNote === 'string' ? m.lastWrongNote : '',
    nextVariantIndex: typeof m.nextVariantIndex === 'number' ? m.nextVariantIndex : 1,
  }));
}

function stringRecord(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof v === 'string') out[k] = v;
  }
  return out;
}

function sanitizeFlashcardProgress(raw: unknown): Record<string, FlashcardProgress> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, FlashcardProgress> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) continue;
    const item = v as Record<string, unknown>;
    const box = item.box;
    if (box === 1 || box === 2 || box === 3) {
      out[k] = {
        box,
        lastReviewedAt: typeof item.lastReviewedAt === 'number' && Number.isFinite(item.lastReviewedAt) ? item.lastReviewedAt : 0,
      };
    }
  }
  return out;
}

/** Validates any persisted/imported state object field-by-field; never trusts the shape blindly. */
export function sanitizePersistedState(raw: unknown, validLessonIds: Set<string>): AppPersistedState {
  const fallback = createDefaultState();
  if (!raw || typeof raw !== 'object') return fallback;
  const parsed = raw as Record<string, unknown>;
  const stringList = (v: unknown) =>
    Array.isArray(v) ? v.filter((id: unknown): id is string => typeof id === 'string') : [];
  return {
    ...fallback,
    version: 2,
    theme: ['system', 'light', 'dark'].includes(parsed.theme as string) ? (parsed.theme as ThemeMode) : 'system',
    stage: ['alle', 'dqr5', 'dqr6'].includes(parsed.stage as string) ? (parsed.stage as 'alle' | 'dqr5' | 'dqr6') : 'alle',
    level: ['alle', 'anfaenger', 'fortgeschritten', 'profi'].includes(parsed.level as string)
      ? (parsed.level as AppPersistedState['level'])
      : 'alle',
    doneLessons: stringList(parsed.doneLessons).filter((id) => validLessonIds.has(id)),
    lastLessonId:
      typeof parsed.lastLessonId === 'string' && validLessonIds.has(parsed.lastLessonId)
        ? parsed.lastLessonId
        : null,
    lastCaseId: typeof parsed.lastCaseId === 'string' ? parsed.lastCaseId : null,
    lastPythonId: typeof parsed.lastPythonId === 'string' ? parsed.lastPythonId : null,
    mistakes: sanitizeMistakes(parsed.mistakes, validLessonIds),
    // Exam attempts are shape-checked by the caller via sanitizeExamAttempt;
    // pass objects through, drop anything else.
    examAttempt: parsed.examAttempt && typeof parsed.examAttempt === 'object' ? (parsed.examAttempt as ExamAttempt) : null,
    examFinishedAttempt:
      parsed.examFinishedAttempt && typeof parsed.examFinishedAttempt === 'object'
        ? (parsed.examFinishedAttempt as ExamAttempt)
        : null,
    examWrongIds: stringList(parsed.examWrongIds).filter((id) => validLessonIds.has(id)),
    pythonDone: stringList(parsed.pythonDone),
    pythonCode: stringRecord(parsed.pythonCode),
    caseDrafts: (() => {
      const drafts: Record<string, CaseDraft> = {};
      if (parsed.caseDrafts && typeof parsed.caseDrafts === 'object') {
        for (const [id, d] of Object.entries(parsed.caseDrafts as Record<string, unknown>)) {
          const draft = sanitizeCaseDraft(d);
          if (draft) drafts[id] = draft;
        }
      }
      return drafts;
    })(),
    flashcardProgress: sanitizeFlashcardProgress(parsed.flashcardProgress),
    migratedLegacyCount: typeof parsed.migratedLegacyCount === 'number' ? parsed.migratedLegacyCount : 0,
  };
}

export function loadPersistedState(validLessonIds: Set<string>): AppPersistedState {
  const fallback = createDefaultState();
  try {
    const rawV2 = localStorage.getItem(STORAGE_KEY_V2);
    if (rawV2) {
      const state = sanitizePersistedState(JSON.parse(rawV2), validLessonIds);
      // Exam attempts are sanitized by the caller (they need the question catalog).
      return state;
    }

    // Non-destructive import from v1 keys (never deletes or overwrites legacy storage!)
    const legacyMainRaw = localStorage.getItem(LEGACY_MAIN_KEY);
    const legacyPythonRaw = localStorage.getItem(LEGACY_PYTHON_KEY);
    if (legacyMainRaw || legacyPythonRaw) {
      const state = createDefaultState();
      if (legacyMainRaw) {
        const legacy = JSON.parse(legacyMainRaw);
        if (['light', 'dark', 'system'].includes(legacy?.theme)) state.theme = legacy.theme;
        if (Array.isArray(legacy?.done)) {
          state.doneLessons = legacy.done.filter(
            (id: unknown) => typeof id === 'string' && validLessonIds.has(id)
          );
          state.migratedLegacyCount = state.doneLessons.length;
        }
        if (typeof legacy?.last === 'string' && validLessonIds.has(legacy.last)) {
          state.lastLessonId = legacy.last;
        }
      }
      if (legacyPythonRaw) {
        const py = JSON.parse(legacyPythonRaw);
        state.pythonDone = Array.isArray(py?.done)
          ? py.done.filter((id: unknown): id is string => typeof id === 'string')
          : [];
        state.pythonCode = stringRecord(py?.code);
      }
      return state;
    }
  } catch {
    // Graceful fallback if storage is blocked or malformed
  }
  return fallback;
}

/** Returns false when the browser refused the write (full/blocked storage) so the UI can say so honestly. */
export function savePersistedState(state: AppPersistedState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
