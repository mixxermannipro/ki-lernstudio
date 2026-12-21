import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookMarked,
  CheckCircle2,
  Code2,
  FlaskConical,
  HelpCircle,
  Layers,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import {
  ALL_LESSONS,
  LEVEL_LABELS,
  MODULE_BY_ID,
  SOURCE_KIND_LABELS,
  STAGE_SHORT,
} from '../data/catalog';
import { ALL_STUDY_NOTES } from '../data/studyNotesAndFlashcards';
import { evaluateNumericAnswer, pickPracticeVariant, type NumericEvaluation } from '../lib/adaptive';
import { createSeededRandom, hashSeed, shuffleIndices } from '../lib/examEngine';
import { fmt } from '../lib/math';
import type { ErrorTypeId, LessonUnit } from '../types/learning';

interface LessonViewProps {
  lesson: LessonUnit;
  isDone: boolean;
  initialVariantIndex?: number;
  onToggleDone: (lessonId: string) => void;
  onRecordMistake: (errorType: ErrorTypeId, lessonId: string, taskId: string | undefined, note: string) => void;
  onResolveMistake: (lessonId: string, errorType: ErrorTypeId) => void;
  onNavigate: (route: string) => void;
}

export function LessonView({
  lesson,
  isDone,
  initialVariantIndex = 0,
  onToggleDone,
  onRecordMistake,
  onResolveMistake,
  onNavigate,
}: LessonViewProps) {
  const [variantIdx, setVariantIdx] = useState(initialVariantIndex);
  const [inputValue, setInputValue] = useState('');
  const [evaluation, setEvaluation] = useState<NumericEvaluation | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  const [quizChoice, setQuizChoice] = useState<number | null>(null);

  useEffect(() => {
    setVariantIdx(initialVariantIndex);
    setInputValue('');
    setEvaluation(null);
    setShowHint(false);
    setShowSolution(false);
    setQuizChoice(null);
  }, [lesson.id, initialVariantIndex]);

  const moduleInfo = MODULE_BY_ID.get(lesson.moduleId);
  const studyNote = useMemo(
    () => ALL_STUDY_NOTES.find((n) => n.lessonId === lesson.id) ?? null,
    [lesson.id]
  );
  const lessonIndex = ALL_LESSONS.findIndex((l) => l.id === lesson.id);
  const prevLesson = lessonIndex > 0 ? ALL_LESSONS[lessonIndex - 1] : null;
  const nextLesson = lessonIndex >= 0 && lessonIndex < ALL_LESSONS.length - 1 ? ALL_LESSONS[lessonIndex + 1] : null;

  const quizOrder = useMemo(
    () => shuffleIndices(lesson.quiz.choices.length, createSeededRandom(hashSeed(`${lesson.id}:${variantIdx}`))),
    [lesson.id, lesson.quiz.choices.length, variantIdx]
  );
  const displayedChoices = quizOrder.map((origIdx) => lesson.quiz.choices[origIdx]);
  const displayedCorrect = quizOrder.indexOf(lesson.quiz.correct);

  const activeTask = useMemo(() => {
    if (!lesson.practiceTasks || lesson.practiceTasks.length === 0) return null;
    return pickPracticeVariant(lesson.practiceTasks, variantIdx);
  }, [lesson.practiceTasks, variantIdx]);

  const handleCheckPractice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTask) return;
    const res = evaluateNumericAnswer(inputValue, activeTask);
    setEvaluation(res);
    if (res.status === 'wrong') {
      onRecordMistake(activeTask.errorType, lesson.id, activeTask.id, res.message);
    } else if (res.status === 'right') {
      onResolveMistake(lesson.id, activeTask.errorType);
    }
  };

  const handleNextVariant = () => {
    setVariantIdx((v) => v + 1);
    setInputValue('');
    setEvaluation(null);
    setShowHint(false);
    setShowSolution(false);
  };

  const handleQuizSelect = (displayIdx: number) => {
    setQuizChoice(displayIdx);
    if (displayIdx === displayedCorrect) {
      onResolveMistake(lesson.id, lesson.quiz.errorType);
    } else {
      onRecordMistake(lesson.quiz.errorType, lesson.id, undefined, lesson.quiz.feedback);
    }
  };

  const jumpItems = useMemo(() => {
    const items: Array<{ id: string; label: string }> = [
      { id: 'sec-verstehen', label: '1. Verstehen' },
    ];
    if (lesson.workedExample) {
      items.push({ id: 'sec-beispiel', label: '2. Beispiel' });
    }
    if (activeTask) {
      items.push({ id: 'sec-rechnen', label: '3. Selbst rechnen' });
    }
    items.push({
      id: 'sec-check',
      label: activeTask ? '4. Verständnis-Check' : '3. Verständnis-Check',
    });
    items.push({ id: 'sec-quellen', label: 'Quellen & Einordnung' });
    return items;
  }, [lesson.workedExample, activeTask]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <article className="space-y-6 min-w-0 max-w-full">
      {/* Top Breadcrumb & Mobile Done Action */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate('#/')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 min-h-[36px]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Zurück zum Lernpfad
        </button>

        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => onToggleDone(lesson.id)}
          className={`lg:hidden inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-semibold transition-colors min-h-[40px] ${
            isDone
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35'
              : 'bg-sky-500 text-white shadow-sm hover:bg-sky-600'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          {isDone ? 'Erledigt' : 'Als erledigt markieren'}
        </motion.button>
      </div>

      {/* Desktop 2-Column Layout: 8-col Reading Canvas + 4-col Sticky Lektions-Navigator */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-8 space-y-6 min-w-0">
          {/* Header Card */}
          <header className="glass-panel rounded-3xl p-6 sm:p-8 space-y-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {STAGE_SHORT[lesson.stage]} · {LEVEL_LABELS[lesson.level]} · {moduleInfo?.title} ·{' '}
              <span
                className={
                  lesson.sourceKind === 'konzeptentwurf' || lesson.sourceKind === 'zusatzmaterial'
                    ? 'text-amber-700 dark:text-amber-400 font-medium'
                    : 'text-sky-700 dark:text-sky-400 font-medium'
                }
              >
                {SOURCE_KIND_LABELS[lesson.sourceKind]} {lesson.sourceId}
              </span>{' '}
              · {lesson.ihkArea}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
              {lesson.title}
            </h1>
            <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300">
              {lesson.intro}
            </p>

            {studyNote && (
              <div className="rounded-2xl p-4 bg-sky-500/8 dark:bg-sky-500/12 border border-sky-500/20 space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-sky-700 dark:text-sky-300">
                  <Sparkles className="w-3.5 h-3.5" />
                  Hefteintrag-Merksatz
                </div>
                <p className="text-sm font-medium text-slate-900 dark:text-white leading-relaxed">
                  {studyNote.merksatz}
                </p>
              </div>
            )}

            {lesson.formula && (
              <div className="formula-box rounded-2xl p-4 space-y-1 max-w-full overflow-x-auto">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Kernformel
                </div>
                <div className="font-mono text-sm sm:text-base font-semibold text-slate-900 dark:text-white break-words">
                  {lesson.formula}
                </div>
                {lesson.formulaSymbols && (
                  <div className="text-xs text-slate-600 dark:text-slate-400">
                    {lesson.formulaSymbols}
                  </div>
                )}
              </div>
            )}

            {/* Mobile Quick Links to Lab/Python */}
            {(lesson.labId || lesson.pythonExerciseId) && (
              <div className="flex flex-wrap gap-2.5 pt-1 lg:hidden">
                {lesson.labId && (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onNavigate(`#/labor/${lesson.labId}`)}
                    className="inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold bg-sky-500/12 text-sky-700 dark:text-sky-300 border border-sky-500/30"
                  >
                    <FlaskConical className="w-4 h-4" />
                    Passendes Labor öffnen
                  </motion.button>
                )}
                {lesson.pythonExerciseId && (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onNavigate(`#/python/${lesson.pythonExerciseId}`)}
                    className="inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30"
                  >
                    <Code2 className="w-4 h-4" />
                    Python-Übung
                  </motion.button>
                )}
              </div>
            )}
          </header>

          {/* Mobile Horizontal Jump Strip */}
          <nav
            aria-label="Lektionsabschnitte"
            className="lg:hidden flex items-center gap-1.5 w-full max-w-full overflow-x-auto pb-1"
          >
            {jumpItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="shrink-0 rounded-xl px-3 py-2 text-xs font-medium glass-subtle text-slate-700 dark:text-slate-300 hover:text-sky-700 dark:hover:text-sky-300"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Step-by-Step Explanation (clean hairline dividers instead of nested box soup) */}
          <section
            id="sec-verstehen"
            className="glass-panel rounded-3xl p-6 sm:p-7 space-y-5 scroll-mt-24"
          >
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              1. Schritt-für-Schritt verstehen
            </h2>
            <div className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
              {lesson.steps.map((step, idx) => (
                <div key={step.title} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    {idx + 1}. {step.title}
                  </div>
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {step.body}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl p-4 bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
              <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                <strong className="font-semibold">Häufiger Prüfungsfehler: </strong>
                {lesson.commonMistake}
              </div>
            </div>
          </section>

          {/* Worked Example */}
          {lesson.workedExample && (
            <section
              id="sec-beispiel"
              className="glass-panel rounded-3xl p-6 sm:p-7 space-y-4 scroll-mt-24"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  2. Vorgerechnetes Beispiel
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {lesson.workedExample.title}
                </span>
              </div>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Gegeben: {lesson.workedExample.given}
              </p>
              <ol className="space-y-2 list-decimal list-inside text-sm text-slate-700 dark:text-slate-300 font-mono">
                {lesson.workedExample.steps.map((st) => (
                  <li key={st} className="leading-relaxed">
                    {st}
                  </li>
                ))}
              </ol>
              <div className="rounded-2xl p-3.5 bg-emerald-500/10 border border-emerald-500/30 text-sm font-semibold text-emerald-800 dark:text-emerald-200">
                Ergebnis: {lesson.workedExample.result}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                <strong>Stolperstein:</strong> {lesson.workedExample.pitfall}
              </p>
            </section>
          )}

          {/* Self-Practice Numeric Exercise with Diagnostics & Fresh Variants */}
          {activeTask && (
            <section
              id="sec-rechnen"
              className="glass-panel rounded-3xl p-6 sm:p-7 space-y-4 scroll-mt-24"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    3. Selbst rechnen (fiktive Übung)
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Komma und Punkt erlaubt (z. B. 0,75 oder 0.75) · {activeTask.roundingNote}
                  </p>
                </div>
                {(lesson.practiceTasks?.length ?? 0) > 1 && (
                  <button
                    type="button"
                    onClick={handleNextVariant}
                    className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium bg-slate-900/5 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:bg-sky-500/15 transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Neue Zahlenvariante ({(Math.abs(variantIdx) % lesson.practiceTasks!.length) + 1}/
                    {lesson.practiceTasks!.length})
                  </button>
                )}
              </div>

              <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-white leading-relaxed">
                {activeTask.prompt}
              </p>

              <form onSubmit={handleCheckPractice} className="flex flex-wrap items-center gap-2.5">
                <div className="relative flex-1 min-w-[200px]">
                  <input
                    type="text"
                    inputMode="decimal"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder={activeTask.unit ? `Antwort in ${activeTask.unit}` : 'Zahl eingeben…'}
                    aria-label="Dein Rechenergebnis"
                    className="w-full min-h-[44px] rounded-2xl bg-white/85 dark:bg-slate-900/75 border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm font-mono tabular-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                  {activeTask.unit && (
                    <span className="absolute right-3.5 top-3 text-xs font-mono text-slate-400">
                      {activeTask.unit}
                    </span>
                  )}
                </div>
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  className="min-h-[44px] rounded-2xl px-5 py-2.5 text-sm font-semibold bg-sky-500 text-white hover:bg-sky-600 shadow-sm transition-colors"
                >
                  Prüfen
                </motion.button>
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="min-h-[44px] inline-flex items-center gap-1 rounded-2xl px-3.5 py-2.5 text-xs font-medium bg-slate-900/5 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-900/10"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  Hinweis
                </button>
                {evaluation && (
                  <button
                    type="button"
                    onClick={() => setShowSolution((s) => !s)}
                    className="min-h-[44px] rounded-2xl px-3.5 py-2.5 text-xs font-medium bg-slate-900/5 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-900/10"
                  >
                    {showSolution ? 'Lösung verbergen' : 'Lösung & Rechenweg'}
                  </button>
                )}
              </form>

              {showHint && (
                <motion.p
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-200/70 dark:border-slate-800/80"
                >
                  <strong>Hinweis:</strong> {activeTask.hint}
                </motion.p>
              )}

              {evaluation && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  role="status"
                  className={`rounded-2xl p-4 text-sm border ${
                    evaluation.status === 'right'
                      ? 'bg-emerald-500/12 border-emerald-500/40 text-emerald-900 dark:text-emerald-200'
                      : evaluation.status === 'wrong'
                        ? 'bg-rose-500/12 border-rose-500/40 text-rose-900 dark:text-rose-200'
                        : 'bg-amber-500/12 border-amber-500/40 text-amber-900 dark:text-amber-200'
                  }`}
                >
                  <p className="font-medium">{evaluation.message}</p>
                  {evaluation.status === 'wrong' && (
                    <p className="text-xs mt-1.5 opacity-85">
                      Dieser Fehlertyp wurde in deiner Fehlerwiederholung vorgemerkt – dort warten neue Zahlen zum Festigen.
                    </p>
                  )}
                </motion.div>
              )}

              {showSolution && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="pt-3 border-t border-slate-200/70 dark:border-slate-800/80 space-y-2"
                >
                  <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                    Vollständiger Rechenweg · Sollwert {fmt(activeTask.answer)} {activeTask.unit}
                  </div>
                  <ol className="list-decimal list-inside space-y-1 font-mono text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                    {activeTask.solutionSteps.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ol>
                </motion.div>
              )}
            </section>
          )}

          {/* Self-Check Multiple Choice Quiz */}
          <section
            id="sec-check"
            className="glass-panel rounded-3xl p-6 sm:p-7 space-y-4 scroll-mt-24"
          >
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {activeTask ? '4. Verständnis-Check' : '3. Verständnis-Check'}
            </h2>
            <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-white leading-relaxed">
              {lesson.quiz.prompt}
            </p>

            <div className="space-y-2.5">
              {displayedChoices.map((choice, idx) => {
                const selected = quizChoice === idx;
                const isCorrect = idx === displayedCorrect;
                return (
                  <motion.button
                    key={choice}
                    type="button"
                    whileTap={{ scale: 0.99 }}
                    onClick={() => handleQuizSelect(idx)}
                    className={`w-full min-h-[46px] text-left rounded-2xl p-3.5 text-sm border transition-colors ${
                      selected
                        ? isCorrect
                          ? 'bg-emerald-500/14 border-emerald-500/50 text-slate-900 dark:text-white font-medium'
                          : 'bg-rose-500/14 border-rose-500/50 text-slate-900 dark:text-white'
                        : 'bg-white/60 dark:bg-slate-900/50 border-slate-200/80 dark:border-slate-700/70 text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800/70'
                    }`}
                  >
                    {choice}
                  </motion.button>
                );
              })}
            </div>

            {quizChoice !== null && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                role="status"
                className={`rounded-2xl p-4 text-sm border ${
                  quizChoice === displayedCorrect
                    ? 'bg-emerald-500/12 border-emerald-500/40 text-emerald-900 dark:text-emerald-200'
                    : 'bg-rose-500/12 border-rose-500/40 text-rose-900 dark:text-rose-200'
                }`}
              >
                <strong>{quizChoice === displayedCorrect ? 'Richtig! ' : 'Noch nicht: '}</strong>
                {lesson.quiz.feedback}
              </motion.div>
            )}
          </section>

          {/* Structured Source Transparency Block */}
          <footer id="sec-quellen" className="space-y-4 scroll-mt-24">
            <div className="glass-panel rounded-3xl p-5 sm:p-6 space-y-3 text-xs">
              <div className="font-semibold text-slate-900 dark:text-white">
                Quellen & Einordnung ({lesson.sourceId} · {SOURCE_KIND_LABELS[lesson.sourceKind]})
              </div>

              {lesson.provenance ? (
                <dl className="grid gap-3 sm:grid-cols-3 pt-2 border-t border-slate-200/70 dark:border-slate-800/80">
                  <div className="space-y-1">
                    <dt className="font-semibold text-sky-700 dark:text-sky-400">
                      Dozentenstoff ({lesson.provenance.repo})
                    </dt>
                    <dd className="space-y-1 text-slate-600 dark:text-slate-300">
                      {lesson.provenance.paths.map((p) => (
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
                      {lesson.provenance.ihkStatus}
                    </dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="font-semibold text-emerald-700 dark:text-emerald-400">
                      Selbst erstellte Übung
                    </dt>
                    <dd className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      {lesson.provenance.ownPracticeNote}
                    </dd>
                  </div>
                </dl>
              ) : (
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {lesson.sourceNote} Alle Zahlenbeispiele und Übungsaufgaben in dieser App sind neu
                  erstellte fiktive Übungen, keine Originalprüfungen.
                </p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
              {prevLesson ? (
                <button
                  type="button"
                  onClick={() => onNavigate(`#/lektion/${prevLesson.id}`)}
                  className="min-h-[44px] w-full sm:w-auto sm:max-w-[48%] inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-medium glass-panel hover:border-sky-500/40 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{prevLesson.title}</span>
                </button>
              ) : (
                <span className="hidden sm:block" />
              )}

              {nextLesson && (
                <button
                  type="button"
                  onClick={() => onNavigate(`#/lektion/${nextLesson.id}`)}
                  className="min-h-[44px] w-full sm:w-auto sm:max-w-[48%] inline-flex items-center justify-between sm:justify-end gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold bg-sky-500 text-white hover:bg-sky-600 shadow-sm transition-colors"
                >
                  <span className="truncate">Weiter: {nextLesson.title}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              )}
            </div>
          </footer>
        </div>

        {/* Sticky Desktop Right Sidebar: Lektions-Navigator */}
        <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-24 space-y-4">
          <div className="glass-panel rounded-3xl p-5 space-y-4">
            <div className="space-y-1">
              <div className="text-xs font-medium text-sky-700 dark:text-sky-400">
                Lektions-Navigator
              </div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                {lesson.title}
              </div>
            </div>

            <nav aria-label="Inhalt dieser Lektion" className="space-y-1">
              {jumpItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-900/5 dark:hover:bg-white/8 hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800/80 space-y-2">
              <motion.button
                type="button"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onToggleDone(lesson.id)}
                className={`w-full min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-semibold transition-colors ${
                  isDone
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35'
                    : 'bg-sky-500 text-white shadow-sm hover:bg-sky-600'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {isDone ? 'Als erledigt markiert' : 'Lektion als erledigt markieren'}
              </motion.button>

              {lesson.labId && (
                <button
                  type="button"
                  onClick={() => onNavigate(`#/labor/${lesson.labId}`)}
                  className="w-full min-h-[40px] inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2 text-xs font-semibold bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/25 hover:bg-sky-500/18 transition-colors"
                >
                  <FlaskConical className="w-4 h-4" />
                  Passendes Labor öffnen
                </button>
              )}

              {lesson.pythonExerciseId && (
                <button
                  type="button"
                  onClick={() => onNavigate(`#/python/${lesson.pythonExerciseId}`)}
                  className="w-full min-h-[40px] inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2 text-xs font-semibold bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/25 hover:bg-indigo-500/18 transition-colors"
                >
                  <Code2 className="w-4 h-4" />
                  Passende Python-Übung
                </button>
              )}

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate(`#/wissen?tab=heft&q=${encodeURIComponent(lesson.title)}`)}
                  className="min-h-[36px] inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-medium glass-subtle text-slate-700 dark:text-slate-200 hover:bg-slate-900/8 dark:hover:bg-white/12 transition-colors"
                >
                  <BookMarked className="w-3.5 h-3.5" />
                  Lernheft
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate(`#/wissen?tab=karten&stage=${lesson.stage}`)}
                  className="min-h-[36px] inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-medium glass-subtle text-slate-700 dark:text-slate-200 hover:bg-slate-900/8 dark:hover:bg-white/12 transition-colors"
                >
                  <Layers className="w-3.5 h-3.5" />
                  Karten
                </button>
              </div>
            </div>
          </div>

          {lesson.provenance && (
            <div className="glass-subtle rounded-2xl p-4 space-y-1.5 text-xs">
              <div className="font-semibold text-slate-800 dark:text-slate-200">
                Verifizierte Quelle
              </div>
              <div className="text-sky-700 dark:text-sky-400 font-medium">
                {lesson.provenance.repo}
              </div>
              <div className="font-mono text-[11px] text-slate-600 dark:text-slate-400 break-all">
                {lesson.provenance.paths[0]}
              </div>
            </div>
          )}
        </aside>
      </div>
    </article>
  );
}
