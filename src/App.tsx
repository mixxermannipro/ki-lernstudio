import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  BookOpen,
  Code2,
  FlaskConical,
  GraduationCap,
  Library,
  Monitor,
  Moon,
  Search,
  Sun,
} from 'lucide-react';
import {
  LAB_BY_ID,
  LESSON_BY_ID,
  VALID_LESSON_IDS,
} from './data/catalog';
import { ALL_EXAM_CASES, ALL_PYTHON_EXERCISES } from './data/referenceAndExam';
import { parseHash, type RouteView } from './lib/routing';
import { createBackup, previewBackup, parseBackup, type BackupPreview } from './lib/backup';
import {
  loadPersistedState,
  recordMistake,
  resolveMistake,
  savePersistedState,
  type AppPersistedState,
  type CaseDraft,
} from './lib/adaptive';
import { sanitizeExamAttempt } from './lib/examEngine';
import {
  INITIAL_SCROLL_NAV_STATE,
  stepScrollNavVisibility,
  type ScrollNavState,
} from './lib/navScroll';
import type {
  DifficultyLevel,
  DqrStage,
  ErrorTypeId,
  ExamAttempt,
  ThemeMode,
} from './types/learning';
import { HomeView } from './components/HomeView';
import { LessonView } from './components/LessonView';
const LabsView = lazy(() => import('./components/labs/LabsView').then((m) => ({ default: m.LabsView })));
const ExamStudioView = lazy(() => import('./components/ExamStudioView').then((m) => ({ default: m.ExamStudioView })));
const PythonLabView = lazy(() => import('./components/PythonLabView').then((m) => ({ default: m.PythonLabView })));
const KnowledgeView = lazy(() => import('./components/KnowledgeView').then((m) => ({ default: m.KnowledgeView })));
import { SmartSearchModal } from './components/SmartSearchModal';
import { LiquidNavDock } from './components/LiquidNavDock';

const ROUTE_CATALOG = {
  lessonIds: VALID_LESSON_IDS,
  labIds: new Set(LAB_BY_ID.keys()),
  caseIds: new Set(ALL_EXAM_CASES.map((c) => c.id)),
  pythonIds: new Set(ALL_PYTHON_EXERCISES.map((e) => e.id)),
};

const NAV_ITEMS = [
  { id: 'home', label: 'Lernpfad', route: '#/', Icon: BookOpen },
  { id: 'lab', label: 'Labore', route: '#/labor/metrik-kosten', Icon: FlaskConical },
  { id: 'exam', label: 'Prüfung', route: '#/pruefung', Icon: GraduationCap },
  { id: 'python', label: 'Python', route: '#/python', Icon: Code2 },
  { id: 'wissen', label: 'Wissen', route: '#/wissen', Icon: Library },
] as const;

export default function App() {
  const [state, setState] = useState<AppPersistedState>(() => {
    const loaded = loadPersistedState(VALID_LESSON_IDS);
    return {
      ...loaded,
      examAttempt: sanitizeExamAttempt(loaded.examAttempt),
      examFinishedAttempt: sanitizeExamAttempt(loaded.examFinishedAttempt),
    };
  });

  const [route, setRoute] = useState<RouteView>(() => parseHash(window.location.hash, ROUTE_CATALOG));
  const [saveStatus, setSaveStatus] = useState<'saved' | 'error'>('saved');
  const [importPreview, setImportPreview] = useState<{ preview: BackupPreview; raw: unknown } | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [dockScrubbing, setDockScrubbing] = useState(false);
  const [navFocusWithin, setNavFocusWithin] = useState(false);
  const [navVisible, setNavVisible] = useState(true);
  const scrollNavRef = useRef<ScrollNavState>(INITIAL_SCROLL_NAV_STATE);
  const navLockRef = useRef(false);
  const importFileRef = useRef<HTMLInputElement>(null);

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(createBackup(state), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ki-lernstudio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (file: File) => {
    setImportError(null);
    setImportPreview(null);
    try {
      const raw = JSON.parse(await file.text());
      const preview = previewBackup(raw, VALID_LESSON_IDS);
      if (!preview) {
        setImportError('Diese Datei ist kein gültiges KI-Lernstudio-Backup (Format oder Version unbekannt). Dein aktueller Stand wurde nicht verändert.');
        return;
      }
      setImportPreview({ preview, raw });
    } catch {
      setImportError('Die Datei konnte nicht gelesen werden. Dein aktueller Stand wurde nicht verändert.');
    }
  };

  const handleConfirmImport = () => {
    if (!importPreview) return;
    const restored = parseBackup(importPreview.raw, VALID_LESSON_IDS);
    if (!restored) {
      setImportError('Die Datei wurde beim Prüfen abgelehnt. Dein aktueller Stand wurde nicht verändert.');
      setImportPreview(null);
      return;
    }
    setState(restored);
    setImportPreview(null);
  };

  // Sync persisted state to localStorage (v2 key only; v1 keys remain untouched).
  // The return value drives an honest status: a refused write must be visible.
  useEffect(() => {
    const ok = savePersistedState(state);
    setSaveStatus((prev) => (prev === (ok ? 'saved' : 'error') ? prev : ok ? 'saved' : 'error'));
  }, [state]);

  // Apply light/dark/system theme class on <html>
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = state.theme === 'dark' || (state.theme === 'system' && mq.matches);
      document.documentElement.classList.toggle('dark', dark);
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) metaTheme.setAttribute('content', dark ? '#0b1120' : '#f5f7fb');
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [state.theme]);

  // Hash routing listener
  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash(window.location.hash, ROUTE_CATALOG));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Global Cmd+K / Ctrl+K Spotlight shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigate = useCallback((targetHash: string) => {
    if (window.location.hash === targetHash) {
      setRoute(parseHash(targetHash, ROUTE_CATALOG));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.location.hash = targetHash;
    }
  }, []);

  // Track last visited lesson & always reveal navigation on route change
  useEffect(() => {
    scrollNavRef.current = {
      visible: true,
      lastScrollY: typeof window !== 'undefined' ? Math.max(0, window.scrollY) : 0,
      accumulatedDelta: 0,
    };
    setNavVisible(true);
    if (route.view === 'lesson' && LESSON_BY_ID.has(route.id)) {
      setState((prev) =>
        prev.lastLessonId === route.id ? prev : { ...prev, lastLessonId: route.id }
      );
    }
    if (route.view === 'exam' && route.caseId) {
      setState((prev) => (prev.lastCaseId === route.caseId ? prev : { ...prev, lastCaseId: route.caseId }));
    }
    if (route.view === 'python' && route.id) {
      setState((prev) => (prev.lastPythonId === route.id ? prev : { ...prev, lastPythonId: route.id }));
    }
  }, [route]);

  // Keep nav locked visible while searching, scrubbing, or focused via keyboard
  useEffect(() => {
    const locked = searchOpen || dockScrubbing || navFocusWithin;
    navLockRef.current = locked;
    if (locked) {
      scrollNavRef.current = {
        ...scrollNavRef.current,
        visible: true,
        accumulatedDelta: 0,
      };
      setNavVisible(true);
    }
  }, [searchOpen, dockScrubbing, navFocusWithin]);

  // iOS-style scroll listener: hide smoothly on downward scroll, spring back on upward scroll
  useEffect(() => {
    let rafId: number | null = null;
    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        const next = stepScrollNavVisibility(scrollNavRef.current, {
          scrollY: window.scrollY,
          viewportHeight: window.innerHeight,
          documentHeight: document.documentElement.scrollHeight,
          lockedVisible: navLockRef.current,
        });
        scrollNavRef.current = next;
        setNavVisible((prev) => (prev === next.visible ? prev : next.visible));
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleToggleDone = useCallback((lessonId: string) => {
    setState((prev) => {
      const exists = prev.doneLessons.includes(lessonId);
      const doneLessons = exists
        ? prev.doneLessons.filter((id) => id !== lessonId)
        : [...prev.doneLessons, lessonId];
      return { ...prev, doneLessons };
    });
  }, []);

  const handleRecordMistake = useCallback(
    (errorType: ErrorTypeId, lessonId: string, taskId: string | undefined, note: string) => {
      setState((prev) => ({
        ...prev,
        mistakes: recordMistake(prev.mistakes, { errorType, lessonId, taskId, note }),
      }));
    },
    []
  );

  const handleResolveMistake = useCallback((lessonId: string, errorType: ErrorTypeId) => {
    setState((prev) => ({
      ...prev,
      mistakes: resolveMistake(prev.mistakes, lessonId, errorType),
    }));
  }, []);

  const handleUpdateAttempt = useCallback((attempt: ExamAttempt | null) => {
    setState((prev) => ({ ...prev, examAttempt: attempt }));
  }, []);

  const handleFinishAttempt = useCallback(
    (finished: ExamAttempt, wrongQuestionIds: string[]) => {
      setState((prev) => ({
        ...prev,
        examAttempt: null,
        examFinishedAttempt: finished,
        examWrongIds: Array.from(new Set([...prev.examWrongIds, ...wrongQuestionIds])),
      }));
    },
    []
  );

  const handleResetFinished = useCallback(() => {
    setState((prev) => ({ ...prev, examFinishedAttempt: null }));
  }, []);

  const handleSavePythonCode = useCallback((exerciseId: string, code: string) => {
    setState((prev) => ({
      ...prev,
      pythonCode: { ...prev.pythonCode, [exerciseId]: code },
    }));
  }, []);

  const handleSaveCaseDraft = useCallback((caseId: string, draft: CaseDraft) => {
    setState((prev) =>
      prev.caseDrafts[caseId]?.updatedAt === draft.updatedAt && JSON.stringify(prev.caseDrafts[caseId]) === JSON.stringify(draft)
        ? prev
        : { ...prev, caseDrafts: { ...prev.caseDrafts, [caseId]: draft } }
    );
  }, []);

  const handleClearCaseDraft = useCallback((caseId: string) => {
    setState((prev) => {
      if (!prev.caseDrafts[caseId]) return prev;
      const next = { ...prev.caseDrafts };
      delete next[caseId];
      return { ...prev, caseDrafts: next };
    });
  }, []);

  const handleMarkPythonDone = useCallback((exerciseId: string) => {
    setState((prev) => ({
      ...prev,
      pythonDone: prev.pythonDone.includes(exerciseId)
        ? prev.pythonDone
        : [...prev.pythonDone, exerciseId],
    }));
  }, []);

  const activeNavId =
    route.view === 'lesson' ? 'home' : route.view;

  const activeLesson =
    route.view === 'lesson' ? (LESSON_BY_ID.get(route.id) ?? null) : null;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col">
        <button
          type="button"
          onClick={() => {
            const main = document.getElementById('main-content');
            if (main) { main.focus(); main.scrollIntoView(); }
          }}
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-sky-600 focus:px-4 focus:py-2 focus:text-white focus:text-sm"
        >
          Zum Inhalt springen
        </button>

        {/* Strictly 3-Zone Apple Liquid Glass Top Bar (hides on downward scroll, springs back on upward scroll) */}
        <motion.header
          data-testid="top-nav-header"
          data-nav-hidden={navVisible ? 'false' : 'true'}
          initial={false}
          animate={navVisible ? { y: 0, opacity: 1 } : { y: '-108%', opacity: 0.92 }}
          transition={
            navVisible
              ? { type: 'spring', stiffness: 410, damping: 32, mass: 0.8 }
              : { type: 'spring', stiffness: 340, damping: 34, mass: 0.85 }
          }
          onFocus={() => setNavFocusWithin(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setNavFocusWithin(false);
            }
          }}
          className={`sticky top-0 z-30 glass-bar border-x-0 border-t-0 will-change-transform ${
            navVisible ? '' : 'pointer-events-none'
          }`}
        >
          <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-3 lg:gap-6">
            {/* Zone 1: Brand Wordmark */}
            <a
              href="#/"
              onClick={(e) => {
                e.preventDefault();
                navigate('#/');
              }}
              className="inline-flex items-center gap-2.5 shrink-0 group"
            >
              <img
                src="/favicon.svg"
                alt=""
                width={30}
                height={30}
                className="rounded-lg shadow-xs transition-transform duration-300 group-hover:scale-105"
              />
              <span className="font-bold tracking-tight text-base text-slate-900 dark:text-white whitespace-nowrap">
                KI-Lernstudio
              </span>
            </a>

            {/* Zone 2: Apple Liquid Glass Draggable Pill Dock (Desktop) */}
            <LiquidNavDock
              items={NAV_ITEMS}
              activeId={activeNavId}
              onNavigate={navigate}
              variant="desktop"
              ariaLabel="Hauptnavigation"
              onScrubbingChange={setDockScrubbing}
            />

            {/* Zone 3: 1 Primary Action (Spotlight Search ⌘K) */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 460, damping: 28 }}
              onClick={() => setSearchOpen(true)}
              aria-label="Suche öffnen"
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center gap-2 rounded-full px-3 sm:px-3.5 py-2 text-sm font-medium liquid-dock-shell text-slate-700 dark:text-slate-200 hover:border-sky-400/70 transition-colors shrink-0"
            >
              <Search className="w-4 h-4 text-[#0071e3] dark:text-[#55acff]" />
              <span className="hidden sm:inline">Suche</span>
              <kbd className="hidden sm:inline-block font-mono text-[11px] px-1.5 py-0.5 rounded-full bg-slate-900/6 dark:bg-white/10 text-slate-500 dark:text-slate-300">
                ⌘K
              </kbd>
            </motion.button>
          </div>
        </motion.header>

        {/* Main Content Canvas */}
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-24 md:pb-14 focus:outline-none"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={`${route.view}-${route.view === 'lesson' ? route.id : ''}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            >
              {route.view === 'home' && (
                <HomeView
                  stage={state.stage}
                  level={state.level}
                  doneLessons={state.doneLessons}
                  lastLessonId={state.lastLessonId}
                  mistakes={state.mistakes}
                  migratedLegacyCount={state.migratedLegacyCount}
                  onStageChange={(stage: 'alle' | DqrStage) =>
                    setState((prev) => ({ ...prev, stage }))
                  }
                  onLevelChange={(level: 'alle' | DifficultyLevel) =>
                    setState((prev) => ({ ...prev, level }))
                  }
                  onNavigate={navigate}
                  onOpenSearch={() => setSearchOpen(true)}
                  lastCaseId={state.lastCaseId}
                  lastPythonId={state.lastPythonId}
                  saveStatus={saveStatus}
                />
              )}

              {route.view === 'lesson' && activeLesson && (
                <LessonView
                  lesson={activeLesson}
                  isDone={state.doneLessons.includes(activeLesson.id)}
                  initialVariantIndex={route.variant}
                  onToggleDone={handleToggleDone}
                  onRecordMistake={handleRecordMistake}
                  onResolveMistake={handleResolveMistake}
                  onNavigate={navigate}
                />
              )}

              <Suspense fallback={<p className="text-sm text-slate-500" role="status">Wird geladen …</p>}>
              {route.view === 'lab' && (
                <LabsView
                  activeLabId={route.id}
                  onSelectLab={(labId) => navigate(`#/labor/${labId}`)}
                />
              )}

              {route.view === 'exam' && (
                <ExamStudioView
                  initialTab={route.tab}
                  initialCaseId={route.caseId}
                  examAttempt={state.examAttempt}
                  examFinishedAttempt={state.examFinishedAttempt}
                  mistakes={state.mistakes}
                  caseDrafts={state.caseDrafts}
                  onSaveCaseDraft={handleSaveCaseDraft}
                  onClearCaseDraft={handleClearCaseDraft}
                  onUpdateAttempt={handleUpdateAttempt}
                  onFinishAttempt={handleFinishAttempt}
                  onResetFinished={handleResetFinished}
                  onRecordMistake={handleRecordMistake}
                  onNavigate={navigate}
                />
              )}

              {route.view === 'python' && (
                <PythonLabView
                  initialExerciseId={route.id}
                  doneIds={state.pythonDone}
                  savedCode={state.pythonCode}
                  onSaveCode={handleSavePythonCode}
                  onMarkDone={handleMarkPythonDone}
                  onNavigate={navigate}
                />
              )}

              {route.view === 'not-found' && (
                <section className="glass-panel rounded-3xl p-8 space-y-4 max-w-2xl mx-auto" role="status">
                  <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Diese Seite gibt es nicht</h1>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Die Adresse „{route.path}“ ist unbekannt oder die ID existiert nicht. Deine bisherigen Fortschritte sind unberührt.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => navigate('#/')} className="rounded-xl px-4 py-2 text-sm font-semibold bg-sky-500 text-white">Zur Startseite</button>
                    <button type="button" onClick={() => setSearchOpen(true)} className="rounded-xl px-4 py-2 text-sm font-medium glass-subtle">Suchen</button>
                    <button type="button" onClick={() => navigate('#/pruefung')} className="rounded-xl px-4 py-2 text-sm font-medium glass-subtle">Prüfungsstudio</button>
                  </div>
                </section>
              )}

              {route.view === 'wissen' && (
                <KnowledgeView
                  initialTab={route.tab}
                  initialQuery={route.query}
                  initialStage={route.stage}
                  onNavigate={navigate}
                />
              )}
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </main>

        {saveStatus === 'error' && (
          <p role="alert" className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 text-sm font-medium text-rose-700 dark:text-rose-300">
            Dein Fortschritt konnte im Browser gerade nicht gespeichert werden (Speicher voll oder gesperrt). Änderungen sind nur in dieser Sitzung sichtbar.
          </p>
        )}

        <section aria-label="Sicherung" className="max-w-5xl mx-auto px-4 sm:px-6 pb-6">
          <div className="rounded-2xl border border-slate-200/70 dark:border-slate-700/70 p-4 flex flex-wrap items-center gap-3">
            <div className="min-w-56 flex-1">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Dein Stand sichern</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Fortschritt bleibt lokal in diesem Browser. Export und Import sind freiwillig – es gibt kein Konto und keinen Geräteabgleich.
              </p>
            </div>
            <button type="button" onClick={handleExportBackup} className="min-h-[44px] rounded-xl px-4 py-2 text-sm font-medium bg-slate-900/5 dark:bg-white/10 text-slate-700 dark:text-slate-200">
              Stand exportieren
            </button>
            <button type="button" onClick={() => importFileRef.current?.click()} className="min-h-[44px] rounded-xl px-4 py-2 text-sm font-medium bg-slate-900/5 dark:bg-white/10 text-slate-700 dark:text-slate-200">
              Stand importieren …
            </button>
            <input ref={importFileRef} type="file" accept="application/json,.json" className="sr-only" aria-label="Backup-Datei wählen"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleImportFile(f); e.target.value = ''; }} />
          </div>
          {importError && <p role="alert" className="pt-3 text-sm font-medium text-rose-700 dark:text-rose-300">{importError}</p>}
          {importPreview && (
            <div className="mt-3 rounded-2xl border border-sky-500/40 bg-sky-500/5 p-4 space-y-3" role="dialog" aria-label="Backup-Vorschau">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Import prüfen – erst bestätigen, dann wird ersetzt</p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Exportiert am {new Date(importPreview.preview.exportedAt).toLocaleString('de-DE')} · {importPreview.preview.doneLessons} erledigte Lektionen · {importPreview.preview.mistakes} Fehler-Einträge · {importPreview.preview.caseDrafts} Fallentwürfe · {importPreview.preview.pythonDone} Python-Aufgaben · {importPreview.preview.pythonCodeEntries} gespeicherte Code-Einträge · {importPreview.preview.hasRunningExam ? 'laufender Kurztest vorhanden · ' : ''}{importPreview.preview.hasFinishedExam ? 'abgeschlossener Kurztest vorhanden' : ''}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Beim Bestätigen wird der aktuelle lokale Stand durch die Datei ersetzt. Exportiere vorher, wenn du den aktuellen Stand behalten willst.</p>
              <div className="flex gap-2">
                <button type="button" onClick={handleConfirmImport} className="min-h-[44px] rounded-xl px-4 py-2 text-sm font-semibold bg-sky-500 text-white">Wiederherstellen</button>
                <button type="button" onClick={() => setImportPreview(null)} className="min-h-[44px] rounded-xl px-4 py-2 text-sm font-medium bg-slate-900/5 dark:bg-white/10 text-slate-700 dark:text-slate-200">Abbrechen</button>
              </div>
            </div>
          )}
        </section>

        {/* Quiet Footer with Appearance Control */}
        <footer className="border-t border-slate-200/70 dark:border-slate-800/80 py-6 pb-24 md:pb-6">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
            <div>
              KI-Lernstudio · DQR 5 & DQR 6 · 100 % statisch, lokal im Browser gespeichert · Keine Originalprüfungen
            </div>
            <div className="inline-flex items-center gap-1 rounded-xl p-1 glass-subtle">
              {(
                [
                  { id: 'system', label: 'System', Icon: Monitor },
                  { id: 'light', label: 'Hell', Icon: Sun },
                  { id: 'dark', label: 'Dunkel', Icon: Moon },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setState((prev) => ({ ...prev, theme: id as ThemeMode }))}
                  aria-pressed={state.theme === id}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg transition-colors ${
                    state.theme === id
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs font-medium'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="max-w-5xl mx-auto px-4 sm:px-6 mt-4 pt-4 border-t border-slate-200/60 dark:border-slate-800/60 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium text-slate-700 dark:text-slate-200">Deine Daten (nur in diesem Browser):</span>
            <button
              type="button"
              onClick={() => {
                const blob = new Blob([JSON.stringify(createBackup(state), null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'ki-lernstudio-sicherung.json';
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="rounded-xl px-3 py-2 min-h-[36px] glass-subtle font-medium text-slate-700 dark:text-slate-200"
            >
              Fortschritt exportieren
            </button>
            <label className="rounded-xl px-3 py-2 min-h-[36px] glass-subtle font-medium text-slate-700 dark:text-slate-200 cursor-pointer inline-flex items-center">
              Sicherung importieren
              <input
                type="file"
                accept="application/json,.json"
                className="sr-only"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (!file) return;
                  setImportError(null);
                  try {
                    const parsed = JSON.parse(await file.text());
                    const preview = previewBackup(parsed, VALID_LESSON_IDS);
                    if (!preview) {
                      setImportError('Diese Datei ist keine gültige KI-Lernstudio-Sicherung. Es wurde nichts geändert.');
                      setImportPreview(null);
                    } else {
                      setImportPreview({ preview, raw: parsed });
                    }
                  } catch {
                    setImportError('Die Datei konnte nicht gelesen werden. Es wurde nichts geändert.');
                    setImportPreview(null);
                  }
                }}
              />
            </label>
            {importError && <span role="alert" className="text-rose-700 dark:text-rose-300 font-medium">{importError}</span>}
            {importPreview && (
              <span className="flex flex-wrap items-center gap-2 rounded-xl bg-sky-500/10 border border-sky-500/30 px-3 py-2 text-slate-700 dark:text-slate-200">
                <span>
                  Vorschau: {importPreview.preview.doneLessons} erledigte Lektionen, {importPreview.preview.mistakes} Fehler, {importPreview.preview.caseDrafts} Fallentwürfe, {importPreview.preview.pythonDone} Python-Aufgaben
                  {importPreview.preview.hasRunningExam ? ', laufende Prüfung' : ''}. Übernehmen ersetzt den aktuellen Stand.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const imported = parseBackup(importPreview.raw, VALID_LESSON_IDS);
                    if (imported) setState(imported);
                    setImportPreview(null);
                  }}
                  className="rounded-xl px-3 py-1.5 min-h-[36px] bg-sky-500 text-white font-semibold"
                >
                  Übernehmen
                </button>
                <button type="button" onClick={() => setImportPreview(null)} className="rounded-xl px-3 py-1.5 min-h-[36px] glass-subtle font-medium">
                  Abbrechen
                </button>
              </span>
            )}
          </div>
        </footer>

        {/* Floating iPhone iOS 26 Liquid Glass Bottom Tab Dock (auto-hides on downward scroll, springs back on upward scroll) */}
        <LiquidNavDock
          items={NAV_ITEMS}
          activeId={activeNavId}
          onNavigate={navigate}
          variant="mobile"
          ariaLabel="Mobile Navigation"
          hidden={!navVisible}
          onScrubbingChange={setDockScrubbing}
        />

        {/* Spotlight Smart Search Modal */}
        <SmartSearchModal
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          onNavigate={navigate}
          theme={state.theme}
          onThemeChange={(theme) => setState((prev) => ({ ...prev, theme }))}
        />
      </div>
    </MotionConfig>
  );
}
