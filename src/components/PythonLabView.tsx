import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  CheckCircle2,
  Code2,
  HelpCircle,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { PYTHON_EXAMPLES, ALL_PYTHON_EXERCISES } from '../data/referenceAndExam';
import { PYTHON_SNIPPETS } from '../data/pythonAutocomplete';
import { LEVEL_LABELS, STAGE_SHORT } from '../data/catalog';
import { runPython, type PythonRunResult } from '../lib/pythonSimulator';
import { resetPyodideRuntime, runPythonReal } from '../lib/pyodideRunner';
import { gradePythonExercise, type PythonCaseResult } from '../lib/pythonGrading';
import { SPRING_BOUNCY, SPRING_SNAPPY } from '../lib/motion';
import { PythonCodeEditor } from './PythonCodeEditor';
import type { DqrStage } from '../types/learning';

const SANDBOX_KEY = '__sandbox__';
const SANDBOX_DEFAULT = `# Freie Python-Sandbox — probiere eigene KI/ML-Rechnungen aus!
import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

for z in [-2, 0, 1, 2]:
    print(f"sigmoid({z}) = {round(sigmoid(z), 4)}")
`;

interface PythonLabViewProps {
  initialExerciseId?: string | null;
  doneIds: string[];
  savedCode: Record<string, string>;
  onSaveCode: (exerciseId: string, code: string) => void;
  onMarkDone: (exerciseId: string) => void;
  onNavigate?: (route: string) => void;
}

export function PythonLabView({
  initialExerciseId = null,
  doneIds,
  savedCode,
  onSaveCode,
  onMarkDone,
  onNavigate,
}: PythonLabViewProps) {
  const [mode, setMode] = useState<'uebung' | 'sandbox'>('uebung');
  const [stageFilter, setStageFilter] = useState<'alle' | DqrStage>('alle');
  const [showSnippets, setShowSnippets] = useState(false);

  const [selectedId, setSelectedId] = useState<string>(
    initialExerciseId && ALL_PYTHON_EXERCISES.some((e) => e.id === initialExerciseId)
      ? initialExerciseId
      : ALL_PYTHON_EXERCISES[0].id
  );
  const exercise =
    ALL_PYTHON_EXERCISES.find((e) => e.id === selectedId) ?? ALL_PYTHON_EXERCISES[0];

  const [code, setCode] = useState<string>(() => savedCode[exercise.id] ?? exercise.starter);
  const [result, setResult] = useState<PythonRunResult | null>(null);
  const [checkStatus, setCheckStatus] = useState<'idle' | 'pass' | 'fail'>('idle');
  const [gradeCases, setGradeCases] = useState<PythonCaseResult[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [engineUsed, setEngineUsed] = useState<'real' | 'simulator' | null>(null);
  const [running, setRunning] = useState(false);
  const [pyodideStatus, setPyodideStatus] = useState<'idle' | 'loading' | 'ready' | 'unavailable'>('idle');
  const runIdRef = useRef(0);

  useEffect(() => {
    if (initialExerciseId && ALL_PYTHON_EXERCISES.some((e) => e.id === initialExerciseId)) {
      setMode('uebung');
      setSelectedId(initialExerciseId);
    }
  }, [initialExerciseId]);

  useEffect(() => {
    if (mode === 'sandbox') {
      setCode(savedCode[SANDBOX_KEY] ?? SANDBOX_DEFAULT);
    } else {
      setCode(savedCode[exercise.id] ?? exercise.starter);
    }
    setResult(null);
    setCheckStatus('idle');
    setGradeCases([]);
    setShowHint(false);
    setEngineUsed(null);
  }, [mode, exercise.id, exercise.starter, savedCode]);

  const handleCodeChange = (next: string) => {
    setCode(next);
    onSaveCode(mode === 'sandbox' ? SANDBOX_KEY : exercise.id, next);
  };

  const handleInsertSnippet = (snippetCode: string) => {
    const next = mode === 'sandbox' ? snippetCode : `${code.trimEnd()}\n\n${snippetCode}`;
    handleCodeChange(next);
  };

  const handleRun = async (check = false) => {
    if (running) return;
    const runId = ++runIdRef.current;
    setRunning(true);
    let useReal = pyodideStatus !== 'unavailable';
    if (useReal) setPyodideStatus((prev) => (prev === 'ready' ? 'ready' : 'loading'));
    const runner = async (source: string): Promise<PythonRunResult> => {
      if (!useReal) return runPython(source);
      try {
        const res = await runPythonReal(source);
        setEngineUsed('real');
        setPyodideStatus('ready');
        return res;
      } catch {
        useReal = false;
        setPyodideStatus('unavailable');
        setEngineUsed('simulator');
        return runPython(source);
      }
    };
    try {
      if (check && mode === 'uebung') {
        const graded = await gradePythonExercise(code, exercise, runner);
        if (runId !== runIdRef.current) return;
        setGradeCases(graded.cases);
        setResult(
          graded.cases[0]
            ? {
                output: graded.cases[0].output,
                error: graded.cases[0].error
                  ? { kind: 'PythonError', line: null, message: graded.cases[0].error }
                  : null,
              }
            : null
        );
        if (graded.pass) {
          setCheckStatus('pass');
          onMarkDone(exercise.id);
        } else {
          setCheckStatus('fail');
        }
      } else {
        const res = await runner(code);
        if (runId !== runIdRef.current) return;
        setResult(res);
        setCheckStatus('idle');
        setGradeCases([]);
      }
    } finally {
      if (runId === runIdRef.current) setRunning(false);
    }
  };

  const filteredExercises = useMemo(
    () =>
      ALL_PYTHON_EXERCISES.filter((e) => stageFilter === 'alle' || e.stage === stageFilter),
    [stageFilter]
  );

  const doneSet = useMemo(() => new Set(doneIds), [doneIds]);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
            {pyodideStatus === 'loading'
              ? 'Echte Python-Umgebung wird geladen …'
              : pyodideStatus === 'ready'
                ? 'Echte Python (Pyodide · WebAssembly) aktiv'
                : pyodideStatus === 'unavailable'
                  ? 'Offline-Modus: Mini-Python-Simulator'
                  : 'Python Studio · Echte Python im Browser + Autovervollständigung'}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-0.5 text-balance">
            Python für KI & ML
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div role="tablist" aria-label="Modus wählen" className="inline-flex rounded-full p-1 glass-subtle gap-0.5">
            {(
              [
                { id: 'uebung', label: `Übungen (${doneIds.length}/${ALL_PYTHON_EXERCISES.length})` },
                { id: 'sandbox', label: 'Freie Sandbox' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={mode === m.id}
                onClick={() => setMode(m.id)}
                className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  mode === m.id
                    ? 'text-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {mode === m.id && (
                  <motion.span
                    layoutId="pyModePill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-full bg-white dark:bg-zinc-800 shadow-xs z-0"
                  />
                )}
                <span className="relative z-10">{m.label}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowSnippets((v) => !v)}
            aria-expanded={showSnippets}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-colors ${
              showSnippets
                ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/30'
                : 'glass-subtle text-slate-700 dark:text-slate-200 hover:bg-slate-900/8 dark:hover:bg-white/12'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Spickzettel & Snippets
          </button>
        </div>
      </header>

      {/* Collapsible Cheat-Sheet & One-Click Snippets Drawer */}
      <AnimatePresence>
        {showSnippets && (
          <motion.section
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={SPRING_BOUNCY}
            className="overflow-hidden"
          >
            <div className="glass-panel rounded-3xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  KI/ML-Snippets (per Klick in den Editor einfügen)
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {PYTHON_EXAMPLES.map((ex) => (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() => {
                        setMode('sandbox');
                        handleCodeChange(ex.code);
                      }}
                      className="rounded-full px-3 py-1 text-[11px] font-medium bg-slate-900/5 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:bg-sky-500/15 transition-colors"
                    >
                      Demo: {ex.title}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {PYTHON_SNIPPETS.map((snip) => (
                  <button
                    key={snip.id}
                    type="button"
                    onClick={() => handleInsertSnippet(snip.code)}
                    className="text-left rounded-2xl p-3 glass-subtle hover:border-sky-500/40 transition-colors"
                  >
                    <div className="text-[11px] text-sky-600 dark:text-sky-400 font-medium">
                      {snip.category}
                    </div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-white mt-0.5">
                      {snip.title}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Main Playgrounds Grid */}
      <div className="grid gap-5 lg:grid-cols-12 items-start">
        {/* Left Sidebar: Task Details or Exercise List */}
        {mode === 'uebung' && (
          <aside className="lg:col-span-5 space-y-4">
            <div className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  {STAGE_SHORT[exercise.stage]} · {LEVEL_LABELS[exercise.level]} · {exercise.topic}
                </span>
                {doneSet.has(exercise.id) && (
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Gelöst
                  </span>
                )}
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">{exercise.title}</h2>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {exercise.task}
              </p>

              <div className="divide-y divide-slate-200/70 dark:divide-white/10 border-t border-slate-200/70 dark:border-white/10">
                {exercise.steps.map(([title, body]) => (
                  <div key={title} className="py-3 first:pt-3 last:pb-0 text-xs space-y-0.5">
                    <div className="font-semibold text-slate-900 dark:text-white">{title}</div>
                    <div className="text-slate-600 dark:text-slate-300 leading-relaxed">{body}</div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium glass-subtle text-slate-700 dark:text-slate-200"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  Hinweis
                </button>
                <button
                  type="button"
                  onClick={() => handleCodeChange(exercise.solution)}
                  className="rounded-full px-3.5 py-1.5 text-xs font-medium glass-subtle text-slate-700 dark:text-slate-200"
                >
                  Musterlösung
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleCodeChange(exercise.starter);
                    setResult(null);
                    setCheckStatus('idle');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium glass-subtle text-slate-700 dark:text-slate-200"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Zurücksetzen
                </button>
                {exercise.lessonId && onNavigate && (
                  <button
                    type="button"
                    onClick={() => onNavigate(`#/lektion/${exercise.lessonId}`)}
                    className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-sky-600 dark:text-sky-400 hover:bg-sky-500/10"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Lektion
                  </button>
                )}
              </div>

              {showHint && (
                <p className="text-xs text-slate-700 dark:text-slate-300 bg-sky-500/8 border border-sky-500/20 rounded-2xl p-3">
                  <strong>Hinweis:</strong> {exercise.hint}
                </p>
              )}
            </div>

            {/* Compact Exercise Selector */}
            <div className="glass-panel rounded-3xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 px-1">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Aufgaben ({filteredExercises.length})
                </span>
                <div className="inline-flex rounded-full p-0.5 glass-subtle text-[11px]">
                  {(['alle', 'dqr5', 'dqr6'] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStageFilter(s)}
                      className={`rounded-full px-2.5 py-0.5 font-medium transition-colors ${
                        stageFilter === s
                          ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {s === 'alle' ? 'Alle' : STAGE_SHORT[s]}
                    </button>
                  ))}
                </div>
              </div>
              <div className="max-h-60 overflow-y-auto space-y-1 pr-1">
                {filteredExercises.map((ex) => {
                  const active = ex.id === exercise.id;
                  const solved = doneSet.has(ex.id);
                  return (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(ex.id);
                        onNavigate?.(`#/python/${ex.id}`);
                      }}
                      className={`w-full text-left rounded-2xl px-3 py-2 flex items-center justify-between gap-2 text-xs transition-colors ${
                        active
                          ? 'bg-sky-500/12 text-slate-950 dark:text-white font-semibold'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-900/5 dark:hover:bg-white/5'
                      }`}
                    >
                      <span className="truncate">{ex.title}</span>
                      {solved && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        )}

        {/* Right Editor & Console */}
        <section
          className={`${mode === 'sandbox' ? 'lg:col-span-12' : 'lg:col-span-7'} glass-panel rounded-3xl p-5 sm:p-6 space-y-4`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <Code2 className="w-4 h-4 text-sky-500" />
              {mode === 'sandbox' ? 'Freie Sandbox (wird lokal gespeichert)' : 'Code-Editor'}
            </div>
            <div className="flex items-center gap-2">
              {running && (
                <button
                  type="button"
                  onClick={() => {
                    runIdRef.current++;
                    resetPyodideRuntime();
                    setPyodideStatus('idle');
                    setRunning(false);
                  }}
                  className="rounded-full px-3.5 py-1.5 text-xs font-semibold bg-rose-500/15 text-rose-700 dark:text-rose-300"
                >
                  Abbrechen
                </button>
              )}
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                transition={SPRING_SNAPPY}
                onClick={() => handleRun(false)}
                disabled={running}
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold glass-subtle text-slate-900 dark:text-white hover:bg-slate-900/10 dark:hover:bg-white/15 disabled:opacity-50"
              >
                <Play className="w-3.5 h-3.5" />
                {running ? 'Läuft …' : 'Ausführen'}
              </motion.button>
              {mode === 'uebung' && (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  transition={SPRING_SNAPPY}
                  onClick={() => handleRun(true)}
                  disabled={running}
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold bg-[#0071e3] text-white hover:bg-[#0077ed] shadow-xs disabled:opacity-50"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Prüfen
                </motion.button>
              )}
            </div>
          </div>

          <PythonCodeEditor
            value={code}
            onChange={handleCodeChange}
            onRunCheck={() => handleRun(mode === 'uebung')}
          />

          {/* Output Console */}
          <div className="rounded-2xl bg-[#0d0d11] text-zinc-200 p-4 font-mono text-xs space-y-2 border border-white/10">
            <div className="flex items-center justify-between gap-2 text-[11px] font-sans font-medium text-zinc-400">
              <span>Ausgabe</span>
              {engineUsed && (
                <span className="rounded-full px-2.5 py-0.5 bg-white/8 text-zinc-300">
                  {engineUsed === 'real' ? 'Echte Python (Pyodide)' : 'Simulator (offline)'}
                </span>
              )}
            </div>
            {result === null ? (
              <div className="text-zinc-500">
                Klicke auf „Ausführen“{mode === 'uebung' ? ' oder „Prüfen“' : ''}, um deinen Code im Browser zu starten.
              </div>
            ) : (
              <>
                {result.output && (
                  <pre className="whitespace-pre-wrap text-emerald-300">{result.output}</pre>
                )}
                {result.error && (
                  <pre className="whitespace-pre-wrap text-rose-400">{result.error.message}</pre>
                )}
                {!result.output && !result.error && (
                  <div className="text-zinc-400">(Keine Ausgabe erzeugt — fehlt ein print()?)</div>
                )}
              </>
            )}
          </div>

          {checkStatus !== 'idle' && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={SPRING_SNAPPY}
              role="status"
              className={`rounded-2xl p-3.5 text-xs sm:text-sm font-medium border ${
                checkStatus === 'pass'
                  ? 'bg-emerald-500/12 border-emerald-500/35 text-emerald-800 dark:text-emerald-200'
                  : 'bg-rose-500/12 border-rose-500/35 text-rose-800 dark:text-rose-200'
              }`}
            >
              {checkStatus === 'pass'
                ? `Stark! Alle ${gradeCases.length} Kontrollfälle bestanden — als gelöst gespeichert.`
                : `Noch nicht ganz: Erwartet wurde u. a. „${exercise.expected.join(' / ')}“.`}
            </motion.div>
          )}

          {gradeCases.length > 1 && (
            <ul className="space-y-1.5 text-xs" aria-label="Kontrollfälle">
              {gradeCases.map((c) => (
                <li
                  key={c.label}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 glass-subtle"
                >
                  <span aria-hidden="true" className={c.pass ? 'text-emerald-500' : 'text-rose-500'}>
                    {c.pass ? '✓' : '✗'}
                  </span>
                  <span className="flex-1">{c.label}</span>
                  <span className="font-medium">{c.pass ? 'bestanden' : 'nicht bestanden'}</span>
                  {c.error && <span className="text-rose-600 dark:text-rose-300">{c.error}</span>}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
