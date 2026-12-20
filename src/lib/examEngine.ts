import type { DqrStage, ErrorTypeId, ExamAttempt, LessonUnit } from '../types/learning';

export const EXAM_MINUTES = 12;

export interface ExamQuestion {
  id: string;
  title: string;
  stage: DqrStage;
  sourceId: string;
  moduleTitle: string;
  prompt: string;
  choices: string[];
  correct: number;
  feedback: string;
  errorType: ErrorTypeId;
}

export interface GradedQuestionDetail extends ExamQuestion {
  chosen: number | null;
  status: 'richtig' | 'falsch' | 'offen';
}

export interface TopicBreakdown {
  topic: string;
  total: number;
  right: number;
  open: number;
}

export interface GradedExamResult {
  score: number;
  total: number;
  wrong: ExamQuestion[];
  open: GradedQuestionDetail[];
  details: GradedQuestionDetail[];
  byTopic: TopicBreakdown[];
}

export function lessonToExamQuestion(lesson: LessonUnit, moduleTitle: string): ExamQuestion {
  return {
    id: lesson.id,
    title: lesson.title,
    stage: lesson.stage,
    sourceId: lesson.sourceId,
    moduleTitle,
    prompt: lesson.quiz.prompt,
    choices: lesson.quiz.choices,
    correct: lesson.quiz.correct,
    feedback: lesson.quiz.feedback,
    errorType: lesson.quiz.errorType,
  };
}

/** Deterministic PRNG (mulberry32) so a stored seed reproduces the same attempt. */
export function createSeededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Stable seed from a string (question/lesson id), independent of locale. */
export function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Fisher–Yates permutation of [0, n). */
export function shuffleIndices(length: number, random: () => number): number[] {
  const order = Array.from({ length }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

/**
 * Returns a copy of `question` whose choices are displayed in `order`
 * (display position -> original index) with `correct` remapped accordingly.
 * The source question is never mutated; ids stay stable.
 */
export function applyChoiceOrder(question: ExamQuestion, order: number[]): ExamQuestion {
  if (order.length !== question.choices.length || new Set(order).size !== order.length) {
    return question;
  }
  return {
    ...question,
    choices: order.map((origIdx) => question.choices[origIdx]),
    correct: order.indexOf(question.correct),
  };
}

export function shuffleExamQuestion(
  question: ExamQuestion,
  random: () => number
): { question: ExamQuestion; choiceOrder: number[] } {
  const choiceOrder = shuffleIndices(question.choices.length, random);
  return { question: applyChoiceOrder(question, choiceOrder), choiceOrder };
}

/**
 * Builds an exam set: questions shuffled AND each question's choices shuffled
 * with a seeded RNG. `choiceOrders` maps question id -> display order, so a
 * persisted attempt can be rebuilt exactly after reload. Picking the first
 * displayed option is therefore not a winning strategy.
 */
export function buildExamSet(
  questions: ExamQuestion[],
  count = 10,
  seed: number = Date.now()
): { questions: ExamQuestion[]; choiceOrders: Record<string, number[]>; seed: number } {
  const random = createSeededRandom(seed);
  const pool = [...questions];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const chosen = pool.slice(0, Math.min(count, pool.length));
  const choiceOrders: Record<string, number[]> = {};
  const prepared = chosen.map((q) => {
    const { question, choiceOrder } = shuffleExamQuestion(q, random);
    choiceOrders[q.id] = choiceOrder;
    return question;
  });
  return { questions: prepared, choiceOrders, seed };
}

export function buildExamQuestions(
  questions: ExamQuestion[],
  count = 10,
  random: () => number = Math.random
): ExamQuestion[] {
  const pool = [...questions];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(count, pool.length)).map((q) => shuffleExamQuestion(q, random).question);
}

/**
 * Unanswered values (null, undefined, empty string, out-of-range) always normalize to null ("offen").
 * Never turns null into 0!
 */
export function normalizeChoiceAnswer(value: unknown, choiceCount?: number): number | null {
  if (value === null || value === undefined || value === '') return null;
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isInteger(n) || n < 0) return null;
  if (typeof choiceCount === 'number' && n >= choiceCount) return null;
  return n;
}

export function gradeExam(
  questions: ExamQuestion[],
  answers: Array<number | string | null | undefined>
): GradedExamResult {
  const byTopicMap = new Map<string, { total: number; right: number; open: number }>();

  const details: GradedQuestionDetail[] = questions.map((q, i) => {
    const chosen = normalizeChoiceAnswer(answers?.[i], q.choices.length);
    const status: 'richtig' | 'falsch' | 'offen' =
      chosen === null ? 'offen' : chosen === q.correct ? 'richtig' : 'falsch';
    const entry = byTopicMap.get(q.moduleTitle) ?? { total: 0, right: 0, open: 0 };
    entry.total += 1;
    if (status === 'richtig') entry.right += 1;
    if (status === 'offen') entry.open += 1;
    byTopicMap.set(q.moduleTitle, entry);

    return { ...q, chosen, status };
  });

  const score = details.filter((d) => d.status === 'richtig').length;
  const wrong = questions.filter((_, i) => details[i].status !== 'richtig');
  const open = details.filter((d) => d.status === 'offen');
  const byTopic: TopicBreakdown[] = [...byTopicMap.entries()].map(([topic, stats]) => ({
    topic,
    ...stats,
  }));

  return { score, total: questions.length, wrong, open, details, byTopic };
}

export function createExamAttempt(
  questionIds: string[],
  mode: 'kurztest' | 'ueben',
  stageFilter: 'alle' | DqrStage = 'alle',
  now = Date.now(),
  minutes = EXAM_MINUTES,
  extra: { choiceOrders?: Record<string, number[]>; seed?: number } = {}
): ExamAttempt {
  return {
    questionIds: [...questionIds],
    answers: questionIds.map(() => null),
    mode,
    stageFilter,
    startedAt: now,
    endsAt: mode === 'ueben' ? null : now + minutes * 60_000,
    ...(extra.choiceOrders ? { choiceOrders: extra.choiceOrders } : {}),
    ...(typeof extra.seed === 'number' ? { seed: extra.seed } : {}),
  };
}

/**
 * Rebuilds the display questions for a persisted attempt using its stored
 * choice orders, so a reload shows exactly the same order and grading stays
 * consistent. Falls back to the canonical order for legacy attempts without
 * stored orders (answers were recorded against that order).
 */
export function resolveAttemptQuestions(
  attempt: ExamAttempt,
  byId: Map<string, ExamQuestion>
): ExamQuestion[] {
  return attempt.questionIds.flatMap((id) => {
    const base = byId.get(id);
    if (!base) return [];
    const order = attempt.choiceOrders?.[id];
    return [order ? applyChoiceOrder(base, order) : base];
  });
}

export function isAttemptExpired(attempt: ExamAttempt | null, now = Date.now()): boolean {
  return Boolean(attempt && typeof attempt.endsAt === 'number' && now >= attempt.endsAt);
}

export function sanitizeExamAttempt(raw: unknown): ExamAttempt | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Record<string, unknown>;
  if (!Array.isArray(candidate.questionIds) || candidate.questionIds.length === 0) return null;
  const qIds = candidate.questionIds;
  if (!qIds.every((id) => typeof id === 'string' && id.length > 0)) return null;
  if (new Set(qIds).size !== qIds.length) return null;

  const mode = candidate.mode === 'ueben' ? 'ueben' : 'kurztest';
  const stageFilter =
    candidate.stageFilter === 'dqr5' || candidate.stageFilter === 'dqr6'
      ? candidate.stageFilter
      : 'alle';
  const rawAnswers = Array.isArray(candidate.answers) ? candidate.answers : [];

  // Validate stored choice orders: each must be a permutation of 0..n-1.
  let choiceOrders: Record<string, number[]> | undefined;
  if (candidate.choiceOrders && typeof candidate.choiceOrders === 'object') {
    const parsedOrders: Record<string, number[]> = {};
    for (const [qid, order] of Object.entries(candidate.choiceOrders as Record<string, unknown>)) {
      if (!Array.isArray(order) || order.length < 2) continue;
      if (!order.every((v) => Number.isInteger(v) && v >= 0 && v < order.length)) continue;
      if (new Set(order).size !== order.length) continue;
      parsedOrders[qid] = [...(order as number[])];
    }
    if (Object.keys(parsedOrders).length > 0) choiceOrders = parsedOrders;
  }

  return {
    questionIds: [...(qIds as string[])],
    answers: qIds.map((_, i) => normalizeChoiceAnswer(rawAnswers[i])),
    mode,
    stageFilter,
    startedAt: typeof candidate.startedAt === 'number' ? candidate.startedAt : Date.now(),
    endsAt: mode === 'ueben' ? null : typeof candidate.endsAt === 'number' ? candidate.endsAt : null,
    ...(choiceOrders ? { choiceOrders } : {}),
    ...(typeof candidate.seed === 'number' && Number.isFinite(candidate.seed)
      ? { seed: candidate.seed }
      : {}),
  };
}
