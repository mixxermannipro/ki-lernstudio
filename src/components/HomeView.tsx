import { useMemo } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  FlaskConical,
  GraduationCap,
  RefreshCw,
  Search,
} from 'lucide-react';
import {
  ALL_LESSONS,
  ALL_MODULES,
  LAB_CATALOG,
  LEVEL_LABELS,
  SOURCE_KIND_LABELS,
  STAGE_SHORT,
} from '../data/catalog';
import { ALL_EXAM_CASES, ALL_PYTHON_EXERCISES, IHK_AREAS } from '../data/referenceAndExam';
import { activeMistakes, ERROR_TYPE_META } from '../lib/adaptive';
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
  lastCaseId = null,
  lastPythonId = null,
  saveStatus = 'saved',
  mistakes,
  migratedLegacyCount,
  onStageChange,
  onLevelChange,
  onNavigate,
  onOpenSearch,
}: HomeViewProps) {
  const doneSet = useMemo(() => new Set(doneLessons), [doneLessons]);
  const openMistakes = useMemo(() => activeMistakes(mistakes), [mistakes]);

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

  const featuredLabs = LAB_CATALOG.filter((l) => l.featured);

  const resumeItems = [
    ...(lastCaseId && ALL_EXAM_CASES.some((c) => c.id === lastCaseId)
      ? [{ route: `#/fall/${lastCaseId}`, label: 'Fall fortsetzen', title: ALL_EXAM_CASES.find((c) => c.id === lastCaseId)!.title }]
      : []),
    ...(lastPythonId && ALL_PYTHON_EXERCISES.some((e) => e.id === lastPythonId)
      ? [{ route: `#/python/${lastPythonId}`, label: 'Python-Aufgabe fortsetzen', title: ALL_PYTHON_EXERCISES.find((e) => e.id === lastPythonId)!.title }]
      : []),
    ...(lastLessonId && ALL_LESSONS.some((l) => l.id === lastLessonId)
      ? [{ route: `#/lektion/${lastLessonId}`, label: 'Lektion fortsetzen', title: ALL_LESSONS.find((l) => l.id === lastLessonId)!.title }]
      : []),
  ];

  return (
    <div className="space-y-10">
      {resumeItems.length > 0 && (
        <section aria-label="Weiterlernen" className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Weiter geht&apos;s</h2>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {resumeItems.map((item) => (
              <button key={item.route} type="button" onClick={() => onNavigate(item.route)}
                className="text-left rounded-2xl p-4 border border-sky-500/40 bg-sky-500/5 dark:bg-sky-500/10 min-h-[44px]">
                <span className="block text-xs font-semibold text-sky-700 dark:text-sky-300">{item.label}</span>
                <span className="block text-sm font-semibold text-slate-900 dark:text-white mt-1 leading-snug">{item.title}</span>
              </button>
            ))}
          </div>
          {saveStatus === 'error' && (
            <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-300">
              Der letzte Stand konnte im Browser nicht gespeichert werden – Änderungen bleiben nur in dieser Sitzung.
            </p>
          )}
        </section>
      )}
      <section aria-label="Lernpfad wählen" className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Wohin willst du?</h2>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { title: 'Ich lerne Grundlagen', sub: 'Einstieg: Lernarten, Daten prüfen, erste Rechnung – ZQ A–D nur als Orientierung, kein amtlicher ZQ-Weg', route: '#/lektion/landkarte', cta: 'Grundlagen starten' },
            { title: 'Ich trainiere für DQR 5', sub: 'Berufsspezialist/in: erst Daten & Lernarten, dann Metriken, Fehlerkosten, Modelle im Betrieb', route: '#/lektion/landkarte', cta: 'DQR 5 starten' },
            { title: 'Ich trainiere für DQR 6', sub: 'Bachelor Professional: Transformer, RAG, Transferfälle', route: '#/lektion/rag-llm-evaluation', cta: 'DQR 6 starten' },
            { title: 'Ich will etwas nachschlagen', sub: 'Formeln und Begriffe – ohne Kurszwang', route: '#/wissen', cta: 'Nachschlagen' },
          ].map((card) => (
            <button key={card.title} type="button" onClick={() => onNavigate(card.route)}
              className="text-left rounded-2xl p-4 border border-slate-200/80 dark:border-slate-700/70 bg-white/70 dark:bg-slate-900/50 min-h-[44px]">
              <span className="block text-sm font-semibold text-slate-900 dark:text-white">{card.title}</span>
              <span className="block text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{card.sub}</span>
              <span className="block text-xs font-semibold text-sky-700 dark:text-sky-400 mt-2">{card.cta} →</span>
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">Die Wahl ist nur ein Einstieg – du kannst jederzeit wechseln. Fortschritt bleibt lokal im Browser.</p>
      </section>

      {/* Hero Section: Fast 2-click entry into DQR 5, DQR 6, or Fehlerwiederholung */}
      <section className="glass-panel rounded-[2rem] p-6 sm:p-9">
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
              Bachelor Professional KI & ML · IHK Region Stuttgart · DQR 5 & DQR 6
            </p>
            {migratedLegacyCount > 0 && (
              <span className="text-xs text-emerald-700 dark:text-emerald-300">
                {migratedLegacyCount} erledigte Lektionen aus v1 übernommen
              </span>
            )}
          </div>

          <div className="grid gap-6 lg:grid-cols-12 items-end">
            <div className="lg:col-span-7 min-w-0 space-y-3">
              <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-slate-900 dark:text-white leading-[1.12] text-balance">
                Sicher rechnen, verstehen und die KI-Prüfung bestehen.
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
                Von den Grundlagen für Einsteiger bis zu DQR-6-Architekturen, RAG-Evaluation und
                betrieblichen Entscheidungsfällen – vollständig lokal im Browser und ohne Anmeldung.
              </p>
            </div>

            {/* Inline Spotlight Trigger */}
            <div className="lg:col-span-5 min-w-0">
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.985 }}
                transition={{ type: 'spring', stiffness: 450, damping: 26 }}
                onClick={onOpenSearch}
                className="w-full min-w-0 min-h-[46px] flex items-center gap-3 rounded-2xl px-4 py-3 bg-white/85 dark:bg-slate-900/75 border border-slate-200/80 dark:border-slate-700/80 shadow-sm hover:border-sky-400/70 transition-colors text-left"
              >
                <Search className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                <span className="text-sm text-slate-500 dark:text-slate-400 truncate flex-1 min-w-0">
                  Suche Thema, Formel, Aufgabe oder Synonym…
                </span>
                <kbd className="hidden sm:inline-block font-mono text-[11px] px-2 py-0.5 rounded-lg bg-slate-900/6 dark:bg-white/10 text-slate-500 dark:text-slate-400 shrink-0">
                  ⌘K
                </kbd>
              </motion.button>
            </div>
          </div>

          {/* 3 Direct Entry Cards (2-click rule) */}
          <div className="grid gap-3.5 md:grid-cols-3 pt-1">
            <motion.button
              type="button"
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.985 }}
              transition={{ type: 'spring', stiffness: 420, damping: 25 }}
              onClick={() => {
                onStageChange('dqr5');
                const firstD5 = dqr5Lessons.find((l) => !doneSet.has(l.id)) ?? dqr5Lessons[0];
                onNavigate(`#/lektion/${firstD5.id}`);
              }}
              className="text-left rounded-2xl p-4 sm:p-5 bg-white/75 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700/70 hover:border-sky-500/50 transition-colors flex flex-col justify-between gap-3.5"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-medium text-sky-700 dark:text-sky-400">
                  <span>DQR 5 · Berufsspezialist</span>
                  <span className="font-mono tabular-nums">
                    {dqr5Done}/{dqr5Lessons.length}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-sky-500 transition-all duration-300"
                    style={{
                      width: `${Math.round((dqr5Done / Math.max(1, dqr5Lessons.length)) * 100)}%`,
                    }}
                  />
                </div>
                <div className="text-base font-semibold text-slate-900 dark:text-white pt-0.5">
                  Daten, Boxplot, Metriken & CNNs
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Anfänger bis Fortgeschritten · {dqr5Lessons.length} Lektionen inkl. BatchNorm &
                  Ensembles.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-400">
                Mit DQR 5 starten <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.985 }}
              transition={{ type: 'spring', stiffness: 420, damping: 25 }}
              onClick={() => {
                onStageChange('dqr6');
                const firstD6 = dqr6Lessons.find((l) => !doneSet.has(l.id)) ?? dqr6Lessons[0];
                onNavigate(`#/lektion/${firstD6.id}`);
              }}
              className="text-left rounded-2xl p-4 sm:p-5 bg-white/75 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700/70 hover:border-indigo-500/50 transition-colors flex flex-col justify-between gap-3.5"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-medium text-indigo-700 dark:text-indigo-400">
                  <span>DQR 6 · Bachelor Professional</span>
                  <span className="font-mono tabular-nums">
                    {dqr6Done}/{dqr6Lessons.length}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-indigo-500 transition-all duration-300"
                    style={{
                      width: `${Math.round((dqr6Done / Math.max(1, dqr6Lessons.length)) * 100)}%`,
                    }}
                  />
                </div>
                <div className="text-base font-semibold text-slate-900 dark:text-white pt-0.5">
                  Transformer, LoRA, Reranking & RAG
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Fortgeschritten bis Profi · {dqr6Lessons.length} Lektionen inkl. Bi-/Cross-Encoder
                  & Fälle.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-400">
                Zu DQR 6 wechseln <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </motion.button>

            {openMistakes.length > 0 ? (
              <motion.button
                type="button"
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.985 }}
                transition={{ type: 'spring', stiffness: 420, damping: 25 }}
                onClick={() => onNavigate('#/pruefung?tab=fehler')}
                className="text-left rounded-2xl p-4 sm:p-5 bg-amber-500/12 border border-amber-500/40 hover:border-amber-500/70 transition-colors flex flex-col justify-between gap-3.5"
              >
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-800 dark:text-amber-300">
                    <RefreshCw className="w-3.5 h-3.5" />
                    Fehlerwiederholung · {openMistakes.length} offen
                  </div>
                  <div className="text-base font-semibold text-slate-900 dark:text-white">
                    Gezielt mit neuen Zahlen üben
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    Zuletzt: {ERROR_TYPE_META[openMistakes[0].errorType]?.label ?? openMistakes[0].errorType}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
                  Jetzt wiederholen <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </motion.button>
            ) : (
              <motion.button
                type="button"
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.985 }}
                transition={{ type: 'spring', stiffness: 420, damping: 25 }}
                onClick={() => onNavigate(`#/lektion/${continueLesson.id}`)}
                className="text-left rounded-2xl p-4 sm:p-5 bg-sky-500/10 border border-sky-500/30 hover:border-sky-500/60 transition-colors flex flex-col justify-between gap-3.5"
              >
                <div className="space-y-1.5">
                  <div className="text-xs font-medium text-sky-700 dark:text-sky-300">
                    {lastLessonId ? 'Zuletzt gelernt' : 'Empfohlener Einstieg'} · {STAGE_SHORT[continueLesson.stage]}
                  </div>
                  <div className="text-base font-semibold text-slate-900 dark:text-white">
                    {continueLesson.title}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {continueLesson.intro}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-300">
                  Weiterlernen <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </motion.button>
            )}
          </div>
        </div>
      </section>

      {/* Lernweg in vier Schritten – immer derselbe Ablauf, überall in der App. */}
      <section className="space-y-4" aria-label="So lernst du hier">
        <div>
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400">Der Lernweg</p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5 text-balance">
            In vier Schritten zur Prüfung
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl leading-relaxed">
            Jede Lektion folgt demselben Ablauf. Du musst nichts raten: Lies, rechne,
            probiere aus – und prüfe dich selbst, bevor du zur nächsten Lektion gehst.
          </p>
        </div>
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { n: '1', title: 'Lektion lesen', body: 'Erklärung, Beispielrechnung und typischer Fehler – in wenigen Minuten.', route: `#/lektion/${continueLesson.id}`, cta: 'Lektion öffnen' },
            { n: '2', title: 'Aufgabe rechnen', body: 'Eigene Zahlen, sofortige Rückmeldung mit Rechenweg und Diagnose.', route: '#/pruefung?tab=fehler', cta: 'Fehlerwiederholung' },
            { n: '3', title: 'Im Labor ausprobieren', body: 'Werte ziehen und sehen, wie sich Metriken, Kurven und Netze verändern.', route: '#/labor/metrik-kosten', cta: 'Labor öffnen' },
            { n: '4', title: 'Prüfung simulieren', body: 'Kurztest mit Timer oder Betriebsfälle mit Begründung – wie in der echten Prüfung.', route: '#/pruefung', cta: 'Prüfung starten' },
          ].map((step) => (
            <li key={step.n} className="glass-panel rounded-3xl p-5 flex flex-col gap-3">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-sky-600 text-sm font-semibold text-white">
                {step.n}
              </span>
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">{step.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-1">{step.body}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(step.route)}
                className="mt-auto inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline self-start min-h-[32px]"
              >
                {step.cta} <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </li>
          ))}
        </ol>
      </section>

      {/* Featured Interactive Labs Strip (Balanced 2x2 grid for 4 featured labs) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
              Handlungsorientiert verstehen
            </p>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5 text-balance">
              Vier zentrale Prüfungs-Werkbänke
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('#/labor/metrik-kosten')}
            className="text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline inline-flex items-center gap-1 min-h-[36px]"
          >
            Alle {LAB_CATALOG.length} Labore ansehen <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {featuredLabs.map((lab) => (
            <motion.button
              key={lab.id}
              type="button"
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.985 }}
              transition={{ type: 'spring', stiffness: 420, damping: 25 }}
              onClick={() => onNavigate(`#/labor/${lab.id}`)}
              className="text-left glass-panel rounded-3xl p-5 flex flex-col justify-between gap-3 hover:border-sky-500/45 transition-colors"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    {STAGE_SHORT[lab.stage]} · {LEVEL_LABELS[lab.level]} · {lab.sourceId}
                  </span>
                  <FlaskConical className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                </div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  {lab.title}
                </h3>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {lab.summary}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-400">
                Werkbank öffnen <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </motion.button>
          ))}
        </div>
      </section>

      {/* Full Curriculum Map with Stage & Difficulty Filters */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
              Strukturierter Lernpfad · {doneLessons.length} von {ALL_LESSONS.length} Lektionen erledigt
            </p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5 text-balance">
              Alle Themen von Anfänger bis Profi
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Stage Segmented Control */}
            <div role="tablist" aria-label="Stufe wählen" className="inline-flex rounded-2xl p-1 glass-subtle isolate">
              {(
                [
                  { id: 'alle', label: 'Alle' },
                  { id: 'dqr5', label: 'DQR 5' },
                  { id: 'dqr6', label: 'DQR 6' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={stage === tab.id}
                  onClick={() => onStageChange(tab.id)}
                  className={`relative px-3.5 py-2 text-xs font-medium rounded-xl transition-colors ${
                    stage === tab.id
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {stage === tab.id && (
                    <motion.span
                      layoutId="homeStagePill"
                      transition={{ type: 'spring', stiffness: 450, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-white dark:bg-slate-800 shadow-sm z-0"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Level Segmented Control */}
            <div role="tablist" aria-label="Niveau wählen" className="inline-flex flex-wrap rounded-2xl p-1 glass-subtle isolate">
              {(
                [
                  { id: 'alle', label: 'Alle Niveaus' },
                  { id: 'anfaenger', label: 'Anfänger' },
                  { id: 'fortgeschritten', label: 'Fortgeschritten' },
                  { id: 'profi', label: 'Profi' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={level === tab.id}
                  onClick={() => onLevelChange(tab.id)}
                  className={`relative px-3 py-2 text-xs font-medium rounded-xl transition-colors ${
                    level === tab.id
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {level === tab.id && (
                    <motion.span
                      layoutId="homeLevelPill"
                      transition={{ type: 'spring', stiffness: 450, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-white dark:bg-slate-800 shadow-sm z-0"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {visibleModules.map(({ mod, lessons }) => (
            <div key={mod.id} className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
                    {mod.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {STAGE_SHORT[mod.stage]} · {mod.sourceIds.join(', ')} · {mod.summary}
                  </p>
                </div>
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  {lessons.filter((l) => doneSet.has(l.id)).length}/{lessons.length} erledigt
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {lessons.map((lesson) => {
                  const isDone = doneSet.has(lesson.id);
                  const hasPractice = (lesson.practiceTasks?.length ?? 0) > 0;
                  return (
                    <motion.button
                      key={lesson.id}
                      type="button"
                      whileHover={{ y: -2.5 }}
                      whileTap={{ scale: 0.985 }}
                      transition={{ type: 'spring', stiffness: 450, damping: 26 }}
                      onClick={() => onNavigate(`#/lektion/${lesson.id}`)}
                      className="text-left glass-panel rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3 hover:border-sky-500/45 transition-colors"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="truncate">
                            {STAGE_SHORT[lesson.stage]} · {LEVEL_LABELS[lesson.level]} · {lesson.sourceId}
                          </span>
                          {isDone && (
                            <CheckCircle2
                              className="w-4 h-4 text-emerald-500 shrink-0"
                              aria-label="Erledigt"
                            />
                          )}
                        </div>
                        <h4 className="text-base font-semibold text-slate-900 dark:text-white leading-snug">
                          {lesson.title}
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                          {lesson.intro}
                        </p>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200/60 dark:border-slate-800/70">
                        <span>
                          {SOURCE_KIND_LABELS[lesson.sourceKind]}
                          {hasPractice ? ` · ${lesson.practiceTasks!.length} Rechenaufgaben` : ''}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Honest IHK §§ 4–9 Overview Card (Hairline grid, no nested box soup) */}
      <section className="glass-panel rounded-3xl p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
              Ehrliche IHK-Einordnung · Region Stuttgart §§ 4–9
            </p>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-0.5 text-balance">
              Was diese App abdeckt – und was du zusätzlich lernen solltest
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('#/pruefung?tab=ihk')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline min-h-[36px]"
          >
            <GraduationCap className="w-4 h-4" />
            Zur Prüfungsstruktur & Fällen
          </button>
        </div>

        <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3 pt-4 border-t border-slate-200/70 dark:border-slate-800/80">
          {IHK_AREAS.map((area) => (
            <div key={area.paragraph} className="space-y-1">
              <div className="text-xs font-semibold text-slate-900 dark:text-white">
                {area.paragraph} · {area.title}
              </div>
              <div
                className={`text-[11px] font-medium ${
                  area.coverage === 'stark'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : area.coverage === 'teilweise'
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {area.coverage === 'stark'
                  ? 'Stark abgedeckt'
                  : area.coverage === 'teilweise'
                    ? 'Teilweise abgedeckt (Berührungspunkte)'
                    : 'Kaum abgedeckt – separat vorbereiten'}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {area.note}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
