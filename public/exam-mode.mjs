// Prüfungsmodus: gemischte Quizfragen aus allen Lektionen, Auswertung nach Themen.
// Stand: Kurztest mit Zeitlimit (10 Minuten) oder Üben ohne Zeitdruck.
// Antworten können offen bleiben (null) – offen zählt nie als richtig.

export const EXAM_MINUTES = 10;
export const EXAM_STORAGE_KEY = 'ki-lernstudio:pruefung:v1';
export const EXAM_MODES = { kurztest: 'kurztest', ueben: 'ueben' };

export function examQuestion(lesson) {
  return {
    id: lesson.id, title: lesson.title, module: lesson.module?.title ?? '',
    prompt: lesson.quiz.prompt, choices: lesson.quiz.choices,
    correct: lesson.quiz.correct, feedback: lesson.quiz.feedback,
  };
}

export function buildExam(lessons, count = 10, random = Math.random) {
  const pool = lessons.map(examQuestion);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(count, pool.length));
}

// Eine Antwort ist nur eine ganze Zahl im Bereich der Auswahlmöglichkeiten.
// Alles andere (null von FormData, -1, Text, zu groß) heißt: offen.
export function normalizeAnswer(value, choiceCount) {
  if (value === null || value === undefined || value === '') return null;
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isInteger(n) || n < 0) return null;
  if (typeof choiceCount === 'number' && n >= choiceCount) return null;
  return n;
}

export function gradeExam(questions, answers) {
  const byTopic = new Map();
  const details = questions.map((q, i) => {
    const chosen = normalizeAnswer(answers?.[i], q.choices.length);
    const status = chosen === null ? 'offen' : chosen === q.correct ? 'richtig' : 'falsch';
    return {
      id: q.id, title: q.title, module: q.module, prompt: q.prompt, choices: q.choices,
      correct: q.correct, chosen, status, feedback: q.feedback,
    };
  });
  for (const d of details) {
    const entry = byTopic.get(d.module) ?? { total: 0, right: 0, open: 0 };
    entry.total++;
    if (d.status === 'richtig') entry.right++;
    if (d.status === 'offen') entry.open++;
    byTopic.set(d.module, entry);
  }
  const score = details.filter(d => d.status === 'richtig').length;
  const wrong = questions.filter((q, i) => details[i].status !== 'richtig');
  return {
    score, total: questions.length, wrong, details,
    open: details.filter(d => d.status === 'offen'),
    byTopic: [...byTopic.entries()].map(([topic, v]) => ({ topic, ...v })),
  };
}

// Aktiver Versuch als reine Daten (wird lokal gespeichert und beim
// Wiederaufrufen unverändert fortgesetzt).
export function createAttempt(questionIds, mode, now = Date.now(), minutes = EXAM_MINUTES) {
  const m = mode === EXAM_MODES.ueben ? EXAM_MODES.ueben : EXAM_MODES.kurztest;
  return {
    questionIds: [...questionIds],
    answers: questionIds.map(() => null),
    mode: m,
    startedAt: now,
    endsAt: m === EXAM_MODES.ueben ? null : now + minutes * 60000,
  };
}

export function attemptExpired(attempt, now = Date.now()) {
  return Boolean(attempt && typeof attempt.endsAt === 'number' && now >= attempt.endsAt);
}

export function sanitizeAttempt(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.questionIds) || !raw.questionIds.length) return null;
  if (!raw.questionIds.every(id => typeof id === 'string' && id)) return null;
  if (new Set(raw.questionIds).size !== raw.questionIds.length) return null;
  const mode = raw.mode === EXAM_MODES.ueben ? EXAM_MODES.ueben : EXAM_MODES.kurztest;
  return {
    questionIds: [...raw.questionIds],
    answers: raw.questionIds.map((_, i) => normalizeAnswer(raw.answers?.[i])),
    mode,
    startedAt: typeof raw.startedAt === 'number' ? raw.startedAt : null,
    endsAt: mode === EXAM_MODES.ueben ? null : (typeof raw.endsAt === 'number' ? raw.endsAt : null),
  };
}
