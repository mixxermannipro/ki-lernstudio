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
  return pool.slice(0, Math.min(count, pool.length));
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
  minutes = EXAM_MINUTES
): ExamAttempt {
  return {
    questionIds: [...questionIds],
    answers: questionIds.map(() => null),
    mode,
    stageFilter,
    startedAt: now,
    endsAt: mode === 'ueben' ? null : now + minutes * 60_000,
  };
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

  return {
    questionIds: [...(qIds as string[])],
    answers: qIds.map((_, i) => normalizeChoiceAnswer(rawAnswers[i])),
    mode,
    stageFilter,
    startedAt: typeof candidate.startedAt === 'number' ? candidate.startedAt : Date.now(),
    endsAt: mode === 'ueben' ? null : typeof candidate.endsAt === 'number' ? candidate.endsAt : null,
  };
}
