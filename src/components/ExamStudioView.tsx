import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  FlaskConical,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import {
  ALL_EXAM_QUESTIONS,
  LESSON_BY_ID,
  LEVEL_LABELS,
  STAGE_SHORT,
} from '../data/catalog';
import {
  ALL_EXAM_CASES,
  IHK_AREAS,
  IHK_FORMAT_INFO,
  IHK_PAGE_URL,
  IHK_PDF_URL,
} from '../data/referenceAndExam';
import { COMPETENCE_MATRIX, EXAM_FORMATS } from '../data/competenceMatrix';
import {
  activeMistakes,
  ERROR_TYPE_META,
  evaluateNumericAnswer,
  isSpacedReviewDue,
  lessonForErrorType,
  type CaseDraft,
  type NumericEvaluation,
} from '../lib/adaptive';
import {
  buildExamSet,
  resolveAttemptQuestions,
  createExamAttempt,
  EXAM_MINUTES,
  gradeExam,
  isAttemptExpired,
  type ExamQuestion,
} from '../lib/examEngine';
import { fmt } from '../lib/math';
import type {
  DqrStage,
  ErrorTypeId,
  ExamAttempt,
  ExamCase,
  MistakeRecord,
} from '../types/learning';

export type ExamStudioTab = 'kurztest' | 'fehler' | 'faelle' | 'ihk';

interface ExamStudioViewProps {
  initialTab?: ExamStudioTab;
  initialCaseId?: string | null;
  examAttempt: ExamAttempt | null;
  examFinishedAttempt: ExamAttempt | null;
  mistakes: MistakeRecord[];
  caseDrafts?: Record<string, CaseDraft>;
  onSaveCaseDraft?: (caseId: string, draft: CaseDraft) => void;
  onClearCaseDraft?: (caseId: string) => void;
  onUpdateAttempt: (attempt: ExamAttempt | null) => void;
  onFinishAttempt: (finished: ExamAttempt, wrongQuestionIds: string[]) => void;
  onResetFinished: () => void;
  onRecordMistake: (
    errorType: ErrorTypeId,
    lessonId: string,
    taskId: string | undefined,
    note: string
  ) => void;
  onNavigate: (route: string) => void;
}

const QUESTION_BY_ID = new Map<string, ExamQuestion>(
  ALL_EXAM_QUESTIONS.map((q) => [q.id, q])
);

function formatRemaining(ms: number): string {
  const clamped = Math.max(0, Math.floor(ms / 1000));
  const min = Math.floor(clamped / 60);
  const sec = clamped % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

function getIhkGrade(percent: number): { note: string; label: string; color: string } {
  if (percent >= 92) return { note: '1', label: 'Sehr gut', color: 'text-emerald-700 dark:text-emerald-300 bg-emerald-500/12 border-emerald-500/35' };
  if (percent >= 81) return { note: '2', label: 'Gut', color: 'text-sky-700 dark:text-sky-300 bg-sky-500/12 border-sky-500/35' };
  if (percent >= 67) return { note: '3', label: 'Befriedigend', color: 'text-indigo-700 dark:text-indigo-300 bg-indigo-500/12 border-indigo-500/35' };
  if (percent >= 50) return { note: '4', label: 'Ausreichend', color: 'text-amber-800 dark:text-amber-300 bg-amber-500/12 border-amber-500/35' };
  return { note: '5', label: 'Nicht bestanden', color: 'text-rose-700 dark:text-rose-300 bg-rose-500/12 border-rose-500/35' };
}

export function ExamStudioView({
  initialTab = 'kurztest',
  initialCaseId = null,
  examAttempt,
  examFinishedAttempt,
  mistakes,
  caseDrafts = {},
  onSaveCaseDraft,
  onClearCaseDraft,
  onUpdateAttempt,
  onFinishAttempt,
  onResetFinished,
  onRecordMistake,
  onNavigate,
}: ExamStudioViewProps) {
  const [tab, setTab] = useState<ExamStudioTab>(initialCaseId ? 'faelle' : initialTab);
  const [stageChoice, setStageChoice] = useState<'alle' | DqrStage>('alle');
  const [selectedCaseId, setSelectedCaseId] = useState<string>(
    initialCaseId && ALL_EXAM_CASES.some((c) => c.id === initialCaseId)
      ? initialCaseId
      : ALL_EXAM_CASES[0].id
  );
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (initialCaseId && ALL_EXAM_CASES.some((c) => c.id === initialCaseId)) {
      setTab('faelle');
      setSelectedCaseId(initialCaseId);
    } else if (initialTab) {
      setTab(initialTab);
    }
  }, [initialTab, initialCaseId]);

  const openMistakes = useMemo(() => activeMistakes(mistakes), [mistakes]);

  // Live timer tick when timed Kurztest is active
  useEffect(() => {
    if (!examAttempt || examAttempt.endsAt === null) return;
    const id = window.setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (isAttemptExpired(examAttempt, t)) {
        const qs = resolveAttemptQuestions(examAttempt, QUESTION_BY_ID);
        const graded = gradeExam(qs, examAttempt.answers);
        onFinishAttempt(
          examAttempt,
          graded.wrong.map((w) => w.id)
        );
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [examAttempt, onFinishAttempt]);

  const startTest = (mode: 'kurztest' | 'ueben', count = 10, minutes = EXAM_MINUTES) => {
    const pool = ALL_EXAM_QUESTIONS.filter(
      (q) => stageChoice === 'alle' || q.stage === stageChoice
    );
    const set = buildExamSet(pool, Math.min(count, pool.length));
    const attempt = createExamAttempt(
      set.questions.map((q) => q.id),
      mode,
      stageChoice,
      Date.now(),
      minutes,
      { choiceOrders: set.choiceOrders, seed: set.seed }
    );
    setNow(Date.now());
    onResetFinished();
    onUpdateAttempt(attempt);
  };

  const handleSelectExamAnswer = (qIndex: number, choiceIndex: number) => {
    if (!examAttempt) return;
    const nextAnswers = [...examAttempt.answers];
    nextAnswers[qIndex] = choiceIndex;
    onUpdateAttempt({ ...examAttempt, answers: nextAnswers });
  };

  const handleSubmitExam = () => {
    if (!examAttempt) return;
    const graded = gradeExam(resolveAttemptQuestions(examAttempt, QUESTION_BY_ID), examAttempt.answers);
    // Record failed questions for adaptive retry (map extra exam questions to a valid lessonId)
    for (const detail of graded.details) {
      if (detail.status === 'falsch') {
        const lessonId = LESSON_BY_ID.has(detail.id)
          ? detail.id
          : (lessonForErrorType(detail.errorType) ?? 'landkarte');
        onRecordMistake(detail.errorType, lessonId, undefined, detail.feedback);
      }
    }
    onFinishAttempt(
      examAttempt,
      graded.wrong.map((w) => w.id)
    );
  };

  const activeQuestions = useMemo(() => {
    if (!examAttempt) return [];
    return resolveAttemptQuestions(examAttempt, QUESTION_BY_ID);
  }, [examAttempt]);

  const finishedGrade = useMemo(() => {
    if (!examFinishedAttempt) return null;
    return gradeExam(resolveAttemptQuestions(examFinishedAttempt, QUESTION_BY_ID), examFinishedAttempt.answers);
  }, [examFinishedAttempt]);

  const activeCase = ALL_EXAM_CASES.find((c) => c.id === selectedCaseId) ?? ALL_EXAM_CASES[0];

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
            Prüfungsstudio · Training, Fehlerwiederholung & Situationsfälle
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-1 text-balance">
            Prüfungsvorbereitung DQR 5 & DQR 6
          </h1>
        </div>

        <div role="tablist" aria-label="Prüfungsbereich" className="inline-flex flex-wrap rounded-2xl p-1 glass-subtle gap-0.5 isolate">
          {(
            [
              { id: 'kurztest', label: 'Kurztest & Üben' },
              {
                id: 'fehler',
                label: openMistakes.length > 0 ? `Fehlerwiederholung (${openMistakes.length})` : 'Fehlerwiederholung',
              },
              { id: 'faelle', label: `Betriebsfälle (${ALL_EXAM_CASES.length})` },
              { id: 'ihk', label: 'IHK §§ 4–9' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => {
                setTab(t.id);
                onNavigate(t.id === 'kurztest' ? '#/pruefung' : `#/pruefung?tab=${t.id}`);
              }}
              className={`relative px-3.5 py-1.5 text-xs font-medium rounded-xl transition-colors ${
                tab === t.id
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab === t.id && (
                <motion.span
                  layoutId="examTabPill"
                  transition={{ type: 'spring', stiffness: 450, damping: 30 }}
                  className="absolute inset-0 rounded-xl bg-white dark:bg-slate-800 shadow-sm z-0"
                />
              )}
              <span className="relative z-10">{t.label}</span>
            </button>
          ))}
        </div>
      </header>

      {/* TAB 1: KURZTEST & PRÜFUNGSMODUS */}
      {tab === 'kurztest' && (
        <div className="space-y-5">
          {!examAttempt && !finishedGrade && (
            <section className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
              <div className="space-y-2 max-w-2xl">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Prüfungsmodus getrennt vom Übungsmodus
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Im selbst erstellten <strong>Kurztest ({EXAM_MINUTES} Minuten)</strong> — eine Schnellprobe, keine amtliche Formatnachbildung — siehst du während des
                  Durchlaufs keine Lösungen oder Hinweise. Leere Antworten bleiben ehrlich als{' '}
                  <strong>offen</strong> stehen und werden nie als richtig gezählt. Der Fortschritt
                  bleibt auch beim Neuladen erhalten.
                </p>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Themenauswahl für den Durchlauf:
                </span>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'alle', label: 'Gemischt (DQR 5 + DQR 6)' },
                      { id: 'dqr5', label: 'Nur DQR 5 (Berufsspezialist)' },
                      { id: 'dqr6', label: 'Nur DQR 6 (Bachelor Professional)' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setStageChoice(opt.id)}
                      className={`rounded-2xl px-4 py-2 text-xs font-medium border transition-colors ${
                        stageChoice === opt.id
                          ? 'bg-sky-500/15 border-sky-500/50 text-sky-700 dark:text-sky-300'
                          : 'glass-subtle border-transparent text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => startTest('kurztest', 20, 30)}
                  className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold bg-[#0071e3] text-white hover:bg-[#0077ed] shadow-xs transition-colors"
                >
                  <Clock className="w-4 h-4" />
                  Probeklausur (20 Fragen · 30 Min.)
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => startTest('kurztest', 10, EXAM_MINUTES)}
                  className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold glass-subtle text-slate-900 dark:text-white hover:bg-slate-900/10 dark:hover:bg-white/15 transition-colors"
                >
                  <Clock className="w-4 h-4" />
                  Kurztest (10 Fragen · {EXAM_MINUTES} Min.)
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => startTest('ueben', 10, EXAM_MINUTES)}
                  className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold glass-subtle text-slate-800 dark:text-slate-200 hover:bg-slate-900/10 dark:hover:bg-white/15 transition-colors"
                >
                  Ohne Zeitdruck üben
                </motion.button>
              </div>
            </section>
          )}

          {examAttempt && (
            <section className="space-y-4">
              <div className="glass-panel rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 sticky top-20 z-20">
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  {examAttempt.mode === 'kurztest' ? 'Kurztest läuft' : 'Übungsdurchlauf'} ·{' '}
                  <span className="font-mono tabular-nums">
                    {examAttempt.answers.filter((a) => a !== null).length} / {activeQuestions.length} beantwortet
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  {examAttempt.endsAt !== null && (
                    <span className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold tabular-nums text-sky-600 dark:text-sky-400">
                      <Clock className="w-4 h-4" />
                      {formatRemaining(examAttempt.endsAt - now)}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={handleSubmitExam}
                    className="rounded-2xl px-4 py-2 text-xs font-semibold bg-sky-500 text-white hover:bg-sky-600 shadow-sm"
                  >
                    Abgeben & auswerten
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateAttempt(null)}
                    className="rounded-2xl px-3 py-2 text-xs font-medium bg-slate-900/5 dark:bg-white/10 text-slate-600 dark:text-slate-300"
                  >
                    Abbrechen
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {activeQuestions.map((q, qIdx) => (
                  <div key={q.id} className="glass-panel rounded-3xl p-5 sm:p-6 space-y-3">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Frage {qIdx + 1} von {activeQuestions.length} · {STAGE_SHORT[q.stage]} · {q.sourceId} ·{' '}
                      {q.moduleTitle}
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                      {q.prompt}
                    </h3>
                    {examAttempt.mode === 'ueben' && examAttempt.answers[qIdx] !== null && (
                      <p role="status" className="text-sm">
                        {examAttempt.answers[qIdx] === q.correct ? (
                          <strong>Richtig!</strong>
                        ) : (
                          <strong>Leider falsch.</strong>
                        )}{' '}
                        {q.feedback}
                      </p>
                    )}
                    <div className="space-y-2">
                      {q.choices.map((choice, cIdx) => {
                        const checked = examAttempt.answers[qIdx] === cIdx;
                        return (
                          <button
                            key={choice}
                            type="button"
                            onClick={() => handleSelectExamAnswer(qIdx, cIdx)}
                            aria-pressed={checked}
                            className={`w-full text-left rounded-2xl p-3.5 text-sm border transition-colors ${
                              checked
                                ? 'bg-sky-500/14 border-sky-500/60 text-slate-900 dark:text-white font-medium'
                                : 'bg-white/55 dark:bg-slate-900/45 border-slate-200/80 dark:border-slate-700/70 text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800/60'
                            }`}
                          >
                            {choice}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {!examAttempt && finishedGrade && (
            <section className="space-y-5">
              {(() => {
                const pct = Math.round((finishedGrade.score / Math.max(1, finishedGrade.total)) * 100);
                const grade = getIhkGrade(pct);
                return (
                  <div className="glass-panel rounded-3xl p-6 sm:p-7 flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
                        Auswertung · IHK-Notenschlüssel
                      </p>
                      <div className="flex flex-wrap items-center gap-3">
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                          {finishedGrade.score} von {finishedGrade.total} richtig ({pct} %)
                        </h2>
                        <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold border ${grade.color}`}>
                          Note {grade.note} · {grade.label}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-300">
                        {finishedGrade.open.length > 0
                          ? `${finishedGrade.open.length} Frage(n) blieben offen. `
                          : ''}
                        Falsche Antworten sind in deiner Fehlerwiederholung vorgemerkt.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onResetFinished}
                      className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold bg-[#0071e3] text-white hover:bg-[#0077ed] shadow-xs"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Neuen Durchlauf starten
                    </button>
                  </div>
                );
              })()}

              <div className="space-y-3">
                {finishedGrade.details.map((d, idx) => (
                  <div
                    key={d.id}
                    className={`rounded-3xl p-5 border space-y-2 ${
                      d.status === 'richtig'
                        ? 'bg-emerald-500/8 border-emerald-500/35'
                        : d.status === 'offen'
                          ? 'bg-amber-500/8 border-amber-500/35'
                          : 'bg-rose-500/8 border-rose-500/35'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-slate-600 dark:text-slate-400">
                        Frage {idx + 1} · {STAGE_SHORT[d.stage]} · {d.sourceId}
                      </span>
                      <span className="font-semibold">
                        {d.status === 'richtig'
                          ? 'Richtig'
                          : d.status === 'offen'
                            ? 'Offen (unbeantwortet)'
                            : 'Falsch'}
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                      {d.prompt}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                      <strong>Richtige Antwort:</strong> {d.choices[d.correct]}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{d.feedback}</p>
                    {d.status !== 'richtig' && (() => {
                      const targetLessonId = LESSON_BY_ID.has(d.id)
                        ? d.id
                        : lessonForErrorType(d.errorType);
                      if (!targetLessonId) return null;
                      return (
                        <button
                          type="button"
                          onClick={() => onNavigate(`#/lektion/${targetLessonId}`)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline pt-1"
                        >
                          Lektion „{LESSON_BY_ID.get(targetLessonId)?.title ?? d.title}“ gezielt wiederholen <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      );
                    })()}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* TAB 2: ADAPTIVE FEHLERWIEDERHOLUNG */}
      {tab === 'fehler' && (
        <section className="space-y-4">
          {openMistakes.length === 0 ? (
            <div className="glass-panel rounded-3xl p-8 text-center space-y-3">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Aktuell keine offenen Fehler vorgemerkt
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto">
                Sobald du in einer Lektion, einem Betriebsfall oder einem Kurztest eine Aufgabe
                verfehlst, sammelt die App den Fehlertyp hier transparent ein und startet beim
                Wiederholen automatisch eine frische Zahlenvariante desselben Rechenprinzips.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {openMistakes.map((m) => {
                const meta = ERROR_TYPE_META[m.errorType];
                const lesson = LESSON_BY_ID.get(m.lessonId);
                return (
                  <div key={m.id} className="glass-panel rounded-3xl p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-amber-700 dark:text-amber-300 font-medium">
                        <span className="inline-flex items-center gap-1.5">
                          <RefreshCw className="w-3.5 h-3.5" />
                          {m.wrongCount - m.resolvedCount}× noch offen
                        </span>
                        <span>{lesson ? `${STAGE_SHORT[lesson.stage]} · ${lesson.sourceId}` : ''}</span>
                      </div>
                      <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                        {meta?.label ?? m.errorType}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        <strong>Merksatz:</strong> {meta?.tip}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Letzter Hinweis: {m.lastWrongNote}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {isSpacedReviewDue(m, Date.now())
                          ? 'Jetzt fällig: einmal gelöst reicht nicht als Beweis – übe erneut ohne Hilfestellung.'
                          : 'Bereits einmal gelöst: Wiederholung nach Abstand (24 Stunden) – eine einmal gelöste Variante gilt nicht als dauerhafte Sicherheit.'}
                      </p>
                    </div>
                    {lesson ? (
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate(`#/lektion/${lesson.id}?v=${m.nextVariantIndex}`)
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold bg-sky-500 text-white hover:bg-sky-600 shadow-sm transition-colors"
                      >
                        Mit neuer Zahlenvariante üben <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Für diesen Fehlertyp ist noch keine Lektion verknüpft – bitte über die Suche nach dem Fehlertyp suchen.
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: RECHEN- & BETRIEBSFÄLLE */}
      {tab === 'faelle' && (
        <div className="space-y-5">
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {ALL_EXAM_CASES.map((c) => {
              const active = c.id === activeCase.id;
              return (
                <motion.button
                  key={c.id}
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.985 }}
                  onClick={() => {
                    setSelectedCaseId(c.id);
                    onNavigate(`#/fall/${c.id}`);
                  }}
                  className={`text-left rounded-2xl p-4 border transition-all ${
                    active
                      ? 'glass-panel border-sky-500/60 ring-1 ring-sky-500/25'
                      : 'glass-subtle border-transparent hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {STAGE_SHORT[c.stage]} · {LEVEL_LABELS[c.level]} · {c.sourceIds.join(', ')}
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white mt-1 leading-snug">
                    {c.title}
                  </div>
                </motion.button>
              );
            })}
          </div>

          <CaseWorkbench
            key={activeCase.id}
            examCase={activeCase}
            initialDraft={caseDrafts[activeCase.id] ?? null}
            onSaveDraft={onSaveCaseDraft}
            onClearDraft={onClearCaseDraft}
            onRecordMistake={onRecordMistake}
            onNavigate={onNavigate}
          />
        </div>
      )}

      {/* TAB 4: IHK §§ 4–9 EINORDNUNG */}
      {tab === 'ihk' && (
        <div className="space-y-5">
          <section className="glass-panel rounded-3xl p-6 sm:p-7 space-y-4">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Prüfungsrahmen Bachelor Professional KI & ML (IHK Region Stuttgart)
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Die folgenden Angaben stammen aus der Besonderen Rechtsvorschrift (§§ 3–9) der IHK Region
              Stuttgart. Sie sind Rahmenangaben – keine Musterprüfung und keine garantierte Themenliste.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {IHK_FORMAT_INFO.map((item) => (
                <div key={item.label} className="glass-subtle rounded-2xl p-4">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    {item.label}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                    {item.detail}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-4 pt-1 text-xs">
              <a
                href={IHK_PAGE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:underline font-medium"
              >
                IHK-Übersichtsseite öffnen <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={IHK_PDF_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:underline font-medium"
              >
                Besondere Rechtsvorschrift (PDF) <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </section>

          <section aria-label="Drei Lernpfade" className="grid gap-3 sm:grid-cols-3">
            {EXAM_FORMATS.map((f) => (
              <article key={f.profile} className="glass-panel rounded-2xl p-5 space-y-2">
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">{f.label}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300"><strong>Dauer:</strong> {f.duration}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300"><strong>Quelle:</strong> {f.source}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">{f.note}</p>
                <a href={f.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline">Primärquelle öffnen <ExternalLink className="w-3.5 h-3.5" /></a>
              </article>
            ))}
          </section>

          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {IHK_AREAS.map((area) => (
              <div key={area.paragraph} className="glass-panel rounded-2xl p-5 space-y-2">
                <div className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                  {area.paragraph}
                </div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  {area.title}
                </h3>
                <div
                  className={`text-xs font-medium ${
                    area.coverage === 'stark'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : area.coverage === 'teilweise'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  Abdeckung hier:{' '}
                  {area.coverage === 'stark'
                    ? 'Stark belegt'
                    : area.coverage === 'teilweise'
                      ? 'Teilweise belegt'
                      : 'Kaum abgedeckt (eigenständig vertiefen)'}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {area.note}
                </p>
              </div>
            ))}
          </section>

          <section className="glass-panel rounded-3xl p-6 sm:p-7 space-y-4" aria-label="Kompetenzlandkarte">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Kompetenzlandkarte: Was zählt als Beleg?</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                Pro Profil: was du tun können sollst, welcher Beleg zählt und welche Aufgabe das trainiert.
                Kein Klick-Prozentsatz – hier stehen konkrete Versuche, Lektionen und Fälle. „Angesehen“ ist kein Beleg.
              </p>
            </div>
            <div className="space-y-3">
              {(['zq', 'dqr5', 'dqr6'] as const).map((profile) => (
                <div key={profile} className="space-y-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {profile === 'zq' ? 'Grundlagen / ZQ (Einstieg, intern DQR-4-Orientierung)' : profile === 'dqr5' ? 'DQR 5 · Berufsspezialist/in' : 'DQR 6 · Bachelor Professional'}
                  </h3>
                  <ul className="divide-y divide-slate-200/70 dark:divide-slate-800/80 border-t border-b border-slate-200/70 dark:border-slate-800/80">
                    {COMPETENCE_MATRIX.filter((e) => e.profile === profile).map((e) => (
                      <li key={e.id} className="py-3 space-y-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="text-sm font-medium text-slate-900 dark:text-white">{e.area}</span>
                          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            {e.coverage === 'belegt' ? 'amtlich belegt' : e.coverage === 'kursbezogen belegt' ? 'als Kursbezug belegt' : e.coverage === 'ergaenzend' ? 'ergänzend' : 'offen'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300">{e.learningGoal}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Belege: {e.examForms.join(' · ')} · Quelle: {e.source}
                        </p>
                        {(e.lessonIds.length > 0 || (e.caseIds?.length ?? 0) > 0) && (
                          <p className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
                            {e.lessonIds.map((lid) => (
                              <button key={lid} type="button" onClick={() => onNavigate(`#/lektion/${lid}`)} className="font-semibold text-sky-600 dark:text-sky-400 hover:underline min-h-[32px]">
                                Lektion: {lid}
                              </button>
                            ))}
                            {(e.caseIds ?? []).map((cid) => (
                              <button key={cid} type="button" onClick={() => onNavigate(`#/fall/${cid}`)} className="font-semibold text-sky-600 dark:text-sky-400 hover:underline min-h-[32px]">
                                Fall: {cid}
                              </button>
                            ))}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Freitext wird hier nicht automatisch bewertet: Begründungsfälle mit Rubrik und Selbstcheck findest du im Tab „Betriebsfälle“.
            </p>
          </section>
        </div>
      )}
    </div>
  );
}

// --- Subcomponent: Interactive Exam Case Workbench (Calculations + Self-Check Reasoning) ---
function CaseWorkbench({
  examCase,
  initialDraft,
  onSaveDraft,
  onClearDraft,
  onRecordMistake,
  onNavigate,
}: {
  examCase: ExamCase;
  initialDraft: CaseDraft | null;
  onSaveDraft?: (caseId: string, draft: CaseDraft) => void;
  onClearDraft?: (caseId: string) => void;
  onRecordMistake: (
    errorType: ErrorTypeId,
    lessonId: string,
    taskId: string | undefined,
    note: string
  ) => void;
  onNavigate: (route: string) => void;
}) {
  const [inputs, setInputs] = useState<string[]>(() =>
    initialDraft ? initialDraft.inputs.slice(0, examCase.tasks.length).concat(Array(Math.max(0, examCase.tasks.length - initialDraft.inputs.length)).fill('')) : examCase.tasks.map(() => '')
  );
  const [evals, setEvals] = useState<Array<NumericEvaluation | null>>(() =>
    examCase.tasks.map(() => null)
  );
  const [notes, setNotes] = useState<Record<number, string>>(initialDraft ? { ...initialDraft.notes } : {});
  const [checkedRubric, setCheckedRubric] = useState<Record<string, boolean>>(initialDraft ? { ...initialDraft.checkedRubric } : {});
  const [showSolutionIdx, setShowSolutionIdx] = useState<Record<number, boolean>>(initialDraft ? { ...initialDraft.showSolutionIdx } : {});
  const [draftSavedAt, setDraftSavedAt] = useState<number | null>(initialDraft?.updatedAt ?? null);

  // Save debounced, but flush synchronously on unmount / case switch so a
  // fast Wechsel never loses the latest keystrokes.
  const draftRef = useRef({ inputs, notes, checkedRubric, showSolutionIdx });
  draftRef.current = { inputs, notes, checkedRubric, showSolutionIdx };
  const pendingRef = useRef(false);
  useEffect(() => {
    if (!onSaveDraft) return;
    pendingRef.current = true;
    const t = window.setTimeout(() => {
      onSaveDraft(examCase.id, { ...draftRef.current, updatedAt: Date.now() });
      pendingRef.current = false;
      setDraftSavedAt(Date.now());
    }, 300);
    return () => {
      window.clearTimeout(t);
      if (pendingRef.current && onSaveDraft) {
        onSaveDraft(examCase.id, { ...draftRef.current, updatedAt: Date.now() });
        pendingRef.current = false;
      }
    };
  }, [inputs, notes, checkedRubric, showSolutionIdx, examCase.id, onSaveDraft]);

  const resolveLessonForError = (errorType: ErrorTypeId): string => {
    // Single source of truth: every ERROR_LESSON_MAP target is a real lesson id (tested).
    return lessonForErrorType(errorType) ?? (examCase.stage === 'dqr6' ? 'rag-llm-evaluation' : 'metriken-fehlerkosten');
  };

  const checkTask = (idx: number) => {
    const task = examCase.tasks[idx];
    const res = evaluateNumericAnswer(inputs[idx], {
      answer: task.answer,
      unit: task.unit,
      tolerance: task.tolerance ?? 0.01,
      roundingNote: 'auf 2–3 Nachkommastellen',
      diagnostics: task.diagnostics,
    });
    setEvals((prev) => prev.map((e, i) => (i === idx ? res : e)));
    if (res.status === 'wrong') {
      onRecordMistake(
        task.errorType,
        resolveLessonForError(task.errorType),
        `${examCase.id}-${idx}`,
        res.message
      );
    }
  };

  return (
    <div className="space-y-5">
      <section className="glass-panel rounded-3xl p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>
            {STAGE_SHORT[examCase.stage]} · {LEVEL_LABELS[examCase.level]} · {examCase.sourceLabel} ·{' '}
            {examCase.ihkAreas.join(' · ')}
          </span>
          <button
            type="button"
            onClick={() => onNavigate(`#/labor/${examCase.labId}`)}
            className="inline-flex items-center gap-1.5 font-semibold text-sky-700 dark:text-sky-400 hover:underline min-h-[36px]"
          >
            <FlaskConical className="w-3.5 h-3.5" />
            Passendes Labor öffnen
          </button>
        </div>

        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white text-balance">
          {examCase.title}
        </h2>
        <p className="text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
          {examCase.context}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          <strong>Rechenhinweis:</strong> {examCase.hint}
        </p>

        {/* Numeric Tasks with clean hairline dividers */}
        <div className="divide-y divide-slate-200/70 dark:divide-slate-800/80 border-t border-slate-200/70 dark:border-slate-800/80">
          {examCase.tasks.map((task, idx) => {
            const ev = evals[idx];
            return (
              <div key={task.question} className="py-4 space-y-3">
                <div className="text-sm font-medium text-slate-900 dark:text-white leading-relaxed">
                  {idx + 1}. {task.question}
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative flex-1 min-w-[180px] max-w-xs">
                    <input
                      type="text"
                      inputMode="decimal"
                      value={inputs[idx]}
                      onChange={(e) =>
                        setInputs((prev) =>
                          prev.map((v, i) => (i === idx ? e.target.value : v))
                        )
                      }
                      placeholder={task.unit ? `Wert in ${task.unit}` : 'Zahl eingeben'}
                      aria-label={`Antwort zu Teilaufgabe ${idx + 1}`}
                      className="w-full min-h-[42px] rounded-xl bg-white/85 dark:bg-slate-900/75 border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                    {task.unit && (
                      <span className="absolute right-3 top-2.5 text-xs font-mono text-slate-400">
                        {task.unit}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => checkTask(idx)}
                    className="min-h-[42px] rounded-xl px-4 py-2 text-xs font-semibold bg-sky-500 text-white hover:bg-sky-600 shadow-sm"
                  >
                    Prüfen
                  </button>
                  {ev && (
                    <button
                      type="button"
                      onClick={() =>
                        setShowSolutionIdx((prev) => ({ ...prev, [idx]: !prev[idx] }))
                      }
                      className="min-h-[42px] rounded-xl px-3 py-2 text-xs font-medium bg-slate-900/5 dark:bg-white/10 text-slate-700 dark:text-slate-200"
                    >
                      {showSolutionIdx[idx] ? 'Rechenweg ausblenden' : 'Rechenweg zeigen'}
                    </button>
                  )}
                </div>

                {ev && (
                  <p
                    role="status"
                    className={`text-xs sm:text-sm font-medium ${
                      ev.status === 'right'
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : ev.status === 'wrong'
                          ? 'text-rose-700 dark:text-rose-300'
                          : 'text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {ev.message}
                  </p>
                )}

                {showSolutionIdx[idx] && (
                  <div className="text-xs font-mono text-slate-700 dark:text-slate-300 pt-1">
                    Sollwert: {fmt(task.answer)} {task.unit} · {task.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl p-4 bg-sky-500/10 border border-sky-500/25 text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
          <strong>Transferfrage:</strong> {examCase.transfer}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span role="status">{draftSavedAt ? 'Entwurf lokal gespeichert – überlebt Neuladen und Fallwechsel.' : 'Entwurf wird lokal gespeichert.'}</span>
          <button type="button" onClick={() => {
            if (!window.confirm('Entwurf für diesen Fall löschen? Rechenwerte, Begründungen und Abhaken gehen verloren.')) return;
            onClearDraft?.(examCase.id);
            setInputs(examCase.tasks.map(() => '')); setNotes({}); setCheckedRubric({}); setShowSolutionIdx({}); setDraftSavedAt(null);
          }} className="min-h-[36px] rounded-xl px-3 py-1.5 font-medium bg-slate-900/5 dark:bg-white/10 text-slate-700 dark:text-slate-200">Entwurf löschen</button>
        </div>
      </section>

      {/* Free-text Reasoning & Self-Check Rubrics (NO fake automatic text grading!) */}
      {examCase.reasoning && examCase.reasoning.length > 0 && (
        <section className="glass-panel rounded-3xl p-6 sm:p-7 space-y-5">
          <div>
            <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
              Begründen & Entscheiden · Selbsteinschätzung statt Schein-Benotung
            </p>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
              Freitext-Entwurf & Fachgespräch-Checkliste
            </h3>
          </div>

          <div className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
            {examCase.reasoning.map((section, sIdx) => (
              <div key={section.title} className="py-5 first:pt-0 last:pb-0 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-base font-semibold text-slate-900 dark:text-white">
                    {section.title}
                  </h4>
                  {section.ihkRef && (
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {section.ihkRef}
                    </span>
                  )}
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {section.prompt}
                </p>

                <textarea
                  rows={3}
                  value={notes[sIdx] ?? ''}
                  onChange={(e) => setNotes((prev) => ({ ...prev, [sIdx]: e.target.value }))}
                  placeholder="Formuliere hier deine eigene Begründung in 3–5 Sätzen (bleibt lokal im Browser)…"
                  aria-label={`Eigene Begründung zu ${section.title}`}
                  className="w-full rounded-2xl bg-white/80 dark:bg-slate-900/75 border border-slate-200 dark:border-slate-700 p-3.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                />

                <div className="space-y-2.5">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Selbstcheck-Kriterien (abhaken, wenn in deinem Entwurf klar begründet):
                  </div>
                  {section.checklist.map((item, cIdx) => {
                    const key = `${sIdx}-${cIdx}`;
                    return (
                      <label
                        key={key}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(checkedRubric[key])}
                          onChange={() =>
                            setCheckedRubric((prev) => ({ ...prev, [key]: !prev[key] }))
                          }
                          className="mt-1 accent-sky-600 rounded"
                        />
                        <span>{item}</span>
                      </label>
                    );
                  })}
                </div>

                {section.alternative && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    <strong>Vertretbare Gegenposition:</strong> {section.alternative}
                  </p>
                )}

                {section.followUps && section.followUps.length > 0 && (
                  <div className="space-y-2 pt-3 border-t border-slate-200/60 dark:border-slate-700/60">
                    <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                      Mögliche Nachfragen im Fachgespräch:
                    </div>
                    {section.followUps.map((f) => (
                      <div
                        key={f.question}
                        className="text-xs text-slate-700 dark:text-slate-300 space-y-0.5"
                      >
                        <div className="font-semibold">„{f.question}“</div>
                        <div className="text-slate-500 dark:text-slate-400">
                          Antwortrichtung: {f.direction}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Structured Provenance Block when available */}
      {examCase.provenance && (
        <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-3 text-xs">
          <div className="font-semibold text-slate-900 dark:text-white">
            Quellen & Einordnung dieses Prüfungsfalls
          </div>
          <dl className="grid gap-3 sm:grid-cols-3 pt-2 border-t border-slate-200/70 dark:border-slate-800/80">
            <div className="space-y-1">
              <dt className="font-semibold text-sky-700 dark:text-sky-400">
                Dozentenstoff ({examCase.provenance.repo})
              </dt>
              <dd className="space-y-1 text-slate-600 dark:text-slate-300">
                {examCase.provenance.paths.map((p) => (
                  <div key={p} className="font-mono text-[11px] break-all">
                    {p}
                  </div>
                ))}
              </dd>
            </div>
            <div className="space-y-1">
              <dt className="font-semibold text-slate-800 dark:text-slate-200">
                Belegte IHK-Einordnung
              </dt>
              <dd className="text-slate-600 dark:text-slate-300 leading-relaxed">
                {examCase.provenance.ihkStatus}
              </dd>
            </div>
            <div className="space-y-1">
              <dt className="font-semibold text-emerald-700 dark:text-emerald-400">
                Selbst erstellte Übung
              </dt>
              <dd className="text-slate-600 dark:text-slate-300 leading-relaxed">
                {examCase.provenance.ownPracticeNote}
              </dd>
            </div>
          </dl>
        </section>
      )}
    </div>
  );
}
