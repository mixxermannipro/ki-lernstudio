// Prüfungsmodus: gemischte Quizfragen aus allen Lektionen, Auswertung nach Themen.
export function buildExam(lessons, count = 10, random = Math.random) {
  const pool = lessons.map((lesson) => ({
    id: lesson.id, title: lesson.title, module: lesson.module?.title ?? '',
    prompt: lesson.quiz.prompt, choices: lesson.quiz.choices,
    correct: lesson.quiz.correct, feedback: lesson.quiz.feedback,
  }));
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(count, pool.length));
}
export function gradeExam(questions, answers) {
  const byTopic = new Map();
  let score = 0;
  const wrong = [];
  questions.forEach((q, i) => {
    const right = answers[i] === q.correct;
    if (right) score++;
    else wrong.push(q);
    const entry = byTopic.get(q.module) ?? { total: 0, right: 0 };
    entry.total++;
    if (right) entry.right++;
    byTopic.set(q.module, entry);
  });
  return { score, total: questions.length, wrong, byTopic: [...byTopic.entries()].map(([topic, v]) => ({ topic, ...v })) };
}
export const EXAM_MINUTES = 10;
