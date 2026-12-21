import { useMemo } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BookMarked,
  CheckCircle2,
  Code2,
  GraduationCap,
  Layers,
  RefreshCw,
} from 'lucide-react';
import {
  ALL_LESSONS,
  ALL_MODULES,
  LEVEL_LABELS,
  STAGE_SHORT,
} from '../data/catalog';
import { ALL_FLASHCARDS, ALL_STUDY_NOTES } from '../data/studyNotesAndFlashcards';
import { activeMistakes } from '../lib/adaptive';
import { LIST_VARIANTS, ITEM_VARIANTS, SPRING_BOUNCY, SPRING_SNAPPY } from '../lib/motion';
import type { DifficultyLevel, DqrStage, MistakeRecord } from '../types/learning';

interface HomeViewProps {
  stage: 'alle' | DqrStage;
  level: 'alle' | DifficultyLevel;
  doneLessons: string[];
  lastLessonId: string | null;
  lastCaseId?: string | null;
  lastPythonId?: string | null;
  saveStatus?: 'saved' | 'error';
  mistakes: MistakeRecord[];
  migratedLegacyCount: number;
  onStageChange: (stage: 'alle' | DqrStage) => void;
  onLevelChange: (level: 'alle' | DifficultyLevel) => void;
  onNavigate: (route: string) => void;
  onOpenSearch: () => void;
}

export function HomeView({
  stage,
  level,
  doneLessons,
  lastLessonId,
  saveStatus = 'saved',
  mistakes,
  onStageChange,
  onLevelChange,
  onNavigate,
}: HomeViewProps) {
  const doneSet = useMemo(() => new Set(doneLessons), [doneLessons]);
  const openMistakes = useMemo(() => activeMistakes(mistakes), [mistakes]);

  const totalLessons = ALL_LESSONS.length;
  const totalDone = doneLessons.length;
  const totalPct = Math.round((totalDone / Math.max(1, totalLessons)) * 100);

  const dqr5Lessons = useMemo(() => ALL_LESSONS.filter((l) => l.stage === 'dqr5'), []);
  const dqr6Lessons = useMemo(() => ALL_LESSONS.filter((l) => l.stage === 'dqr6'), []);
  const dqr5Done = dqr5Lessons.filter((l) => doneSet.has(l.id)).length;
  const dqr6Done = dqr6Lessons.filter((l) => doneSet.has(l.id)).length;

  const continueLesson = useMemo(() => {
    if (lastLessonId) {
      const found = ALL_LESSONS.find((l) => l.id === lastLessonId);
      if (found) return found;
    }
    return ALL_LESSONS.find((l) => !doneSet.has(l.id)) ?? ALL_LESSONS[0];
  }, [lastLessonId, doneSet]);

  const visibleModules = useMemo(() => {
    return ALL_MODULES.filter((m) => stage === 'alle' || m.stage === stage)
      .map((mod) => {
        const lessons = ALL_LESSONS.filter(
          (l) => l.moduleId === mod.id && (level === 'alle' || l.level === level)
        );
        return { mod, lessons };
      })
      .filter((entry) => entry.lessons.length > 0);
  }, [stage, level]);

  return (
    <div className="space-y-12 sm:space-y-14">
      {/* Minimalist Borderless Apple Hero */}
      <section className="pt-4 sm:pt-8 space-y-6 text-center max-w-3xl mx-auto">
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={SPRING_SNAPPY}
          className="text-xs font-semibold tracking-wide uppercase text-sky-600 dark:text-sky-400"
        >
          Bachelor Professional KI &amp; ML · DQR 5 &amp; DQR 6
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={SPRING_BOUNCY}
          className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-950 dark:text-white leading-[1.08] text-balance"
        >
          Ruhig lernen. Sicher bestehen.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...SPRING_BOUNCY, delay: 0.05 }}
          className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto"
        >
          Hefteinträge, Karteikarten, Rechenlabore, Python Studio und IHK-Prüfungssimulation — klar strukturiert und komplett lokal im Browser.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...SPRING_BOUNCY, delay: 0.08 }}
          className="flex flex-wrap items-center justify-center gap-3 pt-1"
        >
          <motion.button
            type="button"
            whileHover={{ scale: 1.03, y: -1 }}
            whileTap={{ scale: 0.96 }}
            transition={SPRING_SNAPPY}
            onClick={() => onNavigate(`#/lektion/${continueLesson.id}`)}
            className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold bg-[#0071e3] text-white hover:bg-[#0077ed] shadow-sm transition-colors"
          >
            {lastLessonId ? 'Weiterlernen' : 'Lernen starten'}
            <ArrowRight className="w-4 h-4" />
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03, y: -1 }}
            whileTap={{ scale: 0.96 }}
            transition={SPRING_SNAPPY}
            onClick={() => onNavigate('#/pruefung')}
            className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold glass-panel text-slate-900 dark:text-white hover:border-sky-500/40 transition-colors"
          >
            <GraduationCap className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            Prüfung simulieren
          </motion.button>
        </motion.div>

        {/* Compact Progress Strip */}
        <div className="pt-3 max-w-md mx-auto space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>
              Gesamtfortschritt: <strong className="text-slate-900 dark:text-white">{totalDone}/{totalLessons}</strong> Lektionen
            </span>
            <span>{totalPct} %</span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-200/80 dark:bg-white/10 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${totalPct}%` }}
              transition={SPRING_BOUNCY}
              className="h-full rounded-full bg-[#0071e3] dark:bg-[#0a84ff]"
            />
          </div>
          <div className="flex items-center justify-center gap-5 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            <span>DQR 5: {dqr5Done}/{dqr5Lessons.length}</span>
            <span>DQR 6: {dqr6Done}/{dqr6Lessons.length}</span>
            {lastLessonId && (
              <span className="truncate max-w-[180px]">Zuletzt: {continueLesson.title}</span>
            )}
          </div>
        </div>

        {saveStatus === 'error' && (
          <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
            Hinweis: Fortschritt konnte lokal nicht gespeichert werden.
          </p>
        )}
      </section>

      {/* 4 Airy Bouncy Quick-Access Tiles */}
      <motion.section
        aria-label="Direktzugänge"
        variants={LIST_VARIANTS}
        initial="hidden"
        animate="show"
        className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4"
      >
        {[
          {
            title: 'Lernheft',
            subtitle: `${ALL_STUDY_NOTES.length} Hefteinträge & Merksätze`,
            route: '#/heft',
            Icon: BookMarked,
            accent: 'text-sky-600 dark:text-sky-400 bg-sky-500/10',
          },
          {
            title: 'Karteikarten',
            subtitle: `${ALL_FLASHCARDS.length} Karten zum schnellen Merken`,
            route: '#/karten',
            Icon: Layers,
            accent: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10',
          },
          {
            title: openMistakes.length > 0 ? `Fehler (${openMistakes.length})` : 'Prüfung',
            subtitle:
              openMistakes.length > 0
                ? 'Gezielt mit neuen Zahlen üben'
                : 'Probeklausur, Kurztest & Fälle',
            route: openMistakes.length > 0 ? '#/pruefung?tab=fehler' : '#/pruefung',
            Icon: openMistakes.length > 0 ? RefreshCw : GraduationCap,
            accent:
              openMistakes.length > 0
                ? 'text-amber-700 dark:text-amber-300 bg-amber-500/12'
                : 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10',
          },
          {
            title: 'Python Studio',
            subtitle: 'Echte Python + Autovervollständigung',
            route: '#/python',
            Icon: Code2,
            accent: 'text-violet-600 dark:text-violet-400 bg-violet-500/10',
          },
        ].map(({ title, subtitle, route, Icon, accent }) => (
          <motion.button
            key={title}
            type="button"
            variants={ITEM_VARIANTS}
            whileHover={{ y: -3, scale: 1.015 }}
            whileTap={{ scale: 0.97 }}
            transition={SPRING_BOUNCY}
            onClick={() => onNavigate(route)}
            className="text-left liquid-card rounded-3xl p-5 space-y-3 hover:border-sky-500/35 transition-colors"
          >
            <span className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl ${accent}`}>
              <Icon className="w-5 h-5" />
            </span>
            <div className="space-y-0.5">
              <div className="text-base font-semibold text-slate-900 dark:text-white">{title}</div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {subtitle}
              </p>
            </div>
          </motion.button>
        ))}
      </motion.section>

      {/* Clean Lernpfad with Apple Segmented Control & Grouped Module Cards */}
      <section aria-label="Lernpfad" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Lernpfad
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Alle Module von Anfänger bis Profi — Schritt für Schritt aufgebaut.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Stage Segmented Control */}
            <div role="tablist" aria-label="DQR-Stufe" className="inline-flex rounded-full p-1 glass-subtle isolate">
              {(['alle', 'dqr5', 'dqr6'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  role="tab"
                  aria-selected={stage === s}
                  onClick={() => onStageChange(s)}
                  className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    stage === s
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {stage === s && (
                    <motion.span
                      layoutId="homeStagePill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-full bg-white dark:bg-zinc-800 shadow-xs z-0"
                    />
                  )}
                  <span className="relative z-10">{s === 'alle' ? 'Alle' : STAGE_SHORT[s]}</span>
                </button>
              ))}
            </div>

            {/* Level Pills */}
            <div className="flex flex-wrap items-center gap-1">
              {(['alle', 'anfaenger', 'fortgeschritten', 'profi'] as const).map((lv) => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => onLevelChange(lv)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                    level === lv
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-zinc-950'
                      : 'bg-slate-900/5 dark:bg-white/6 text-slate-600 dark:text-slate-300 hover:bg-slate-900/10 dark:hover:bg-white/12'
                  }`}
                >
                  {lv === 'alle' ? 'Alle Niveaus' : LEVEL_LABELS[lv]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {visibleModules.map(({ mod, lessons }) => {
            const doneCount = lessons.filter((l) => doneSet.has(l.id)).length;
            return (
              <div
                key={mod.id}
                className="glass-panel rounded-3xl p-5 sm:p-6 flex flex-col gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-sky-600 dark:text-sky-400">
                      {STAGE_SHORT[mod.stage]}
                    </span>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white leading-snug">
                      {mod.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {mod.summary}
                    </p>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0 pt-0.5">
                    {doneCount}/{lessons.length}
                  </span>
                </div>

                <ul className="divide-y divide-slate-200/70 dark:divide-white/8 border-t border-slate-200/70 dark:border-white/8">
                  {lessons.map((lesson) => {
                    const done = doneSet.has(lesson.id);
                    return (
                      <li key={lesson.id}>
                        <motion.button
                          type="button"
                          whileHover={{ x: 2 }}
                          whileTap={{ scale: 0.99 }}
                          transition={SPRING_SNAPPY}
                          onClick={() => onNavigate(`#/lektion/${lesson.id}`)}
                          className="w-full py-2.5 flex items-center justify-between gap-3 text-left group"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {done ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                            ) : (
                              <span className="w-4 h-4 rounded-full border border-slate-300 dark:border-zinc-600 shrink-0 group-hover:border-sky-500 transition-colors" />
                            )}
                            <span
                              className={`text-sm truncate transition-colors ${
                                done
                                  ? 'text-slate-500 dark:text-slate-400'
                                  : 'text-slate-900 dark:text-slate-100 group-hover:text-sky-600 dark:group-hover:text-sky-400'
                              }`}
                            >
                              {lesson.title}
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-400 dark:text-slate-500 shrink-0">
                            {LEVEL_LABELS[lesson.level]}
                          </span>
                        </motion.button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
