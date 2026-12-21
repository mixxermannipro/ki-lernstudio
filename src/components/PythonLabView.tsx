import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, HelpCircle, Play, RotateCcw } from 'lucide-react';
import { PYTHON_EXAMPLES, ALL_PYTHON_EXERCISES } from '../data/referenceAndExam';
import { LEVEL_LABELS, STAGE_SHORT } from '../data/catalog';
import { runPython, type PythonRunResult } from '../lib/pythonSimulator';
import { resetPyodideRuntime, runPythonReal } from '../lib/pyodideRunner';
import { gradePythonExercise, type PythonCaseResult } from '../lib/pythonGrading';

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
  // Collapsed by default: task, editor and feedback come before the catalog on mobile.
  const [showExerciseList, setShowExerciseList] = useState(false);
  const runIdRef = useRef(0);

  useEffect(() => {
    if (initialExerciseId && ALL_PYTHON_EXERCISES.some((e) => e.id === initialExerciseId)) {
      setSelectedId(initialExerciseId);
    }
  }, [initialExerciseId]);

  useEffect(() => {
    setCode(savedCode[exercise.id] ?? exercise.starter);
    setResult(null);
    setCheckStatus('idle');
    setGradeCases([]);
    setShowHint(false);
    setEngineUsed(null);
  }, [exercise.id, exercise.starter, savedCode]);

  const handleCodeChange = (next: string) => {
    setCode(next);
    onSaveCode(exercise.id, next);
  };

  const handleRun = async (check = false) => {
    if (running) return;
    const runId = ++runIdRef.current;
    setRunning(true);
    // Engine selection: real Pyodide when reachable, simulator as fallback.
    // Once the CDN fails, every case in this check uses the simulator.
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
      if (check) {
        // Prüfen runs the base case plus every changed-input control case:
        // a hard-coded print of the expected constant fails the controls.
        const graded = await gradePythonExercise(code, exercise, runner);
        if (runId !== runIdRef.current) return; // Abgebrochen: Ergebnis verwerfen
        setGradeCases(graded.cases);
        setResult(graded.cases[0] ? { output: graded.cases[0].output, error: graded.cases[0].error ? { kind: 'PythonError', line: null, message: graded.cases[0].error } : null } : null);
        if (graded.pass) {
          setCheckStatus('pass');
          onMarkDone(exercise.id);
        } else {
          setCheckStatus('fail');
        }
      } else {
        const res = await runner(code);
        if (runId !== runIdRef.current) return; // Abgebrochen: Ergebnis verwerfen
        setResult(res);
        setCheckStatus('idle');
        setGradeCases([]);
      }
    } finally {
      if (runId === runIdRef.current) setRunning(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Escape') {
      // Fokus verlassen: danach führt Tab wieder zur nächsten Bedienelement.
      e.currentTarget.blur();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      if (e.shiftKey) {
        const before = code.slice(0, start);
        const lineStart = before.lastIndexOf('\n') + 1;
        const indent = /^ {1,4}/.test(code.slice(lineStart));
        if (indent) {
          const remove = Math.min(4, /^ */.exec(code.slice(lineStart))?.[0].length ?? 0);
          handleCodeChange(code.slice(0, lineStart) + code.slice(lineStart + remove));
          window.setTimeout(() => { target.selectionStart = target.selectionEnd = Math.max(lineStart, start - remove); }, 0);
        }
        return;
      }
      const next = code.slice(0, start) + '    ' + code.slice(end);
      handleCodeChange(next);
      window.setTimeout(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      }, 0);
    } else if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleRun(true);
    }
  };

  const doneSet = new Set(doneIds);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
            {pyodideStatus === 'loading'
              ? 'Echte Python wird geladen …'
              : pyodideStatus === 'ready'
                ? 'Echte Python (Pyodide) im Browser · ohne Server & ohne Anmeldung'
                : pyodideStatus === 'unavailable'
                  ? 'Offline-Modus: Mini-Python-Simulator (echte Python nicht erreichbar)'
                  : 'Echte Python im Browser · Offline-Fallback: Simulator'}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-1 text-balance">
            Python für KI & ML ({doneIds.length}/{ALL_PYTHON_EXERCISES.length} gelöst)
          </h1>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {PYTHON_EXAMPLES.map((ex) => (
            <button
              key={ex.id}
              type="button"
              onClick={() => {
                setCode(ex.code);
                setResult(null);
                setCheckStatus('idle');
              }}
              className="rounded-xl px-3 py-1.5 text-xs font-medium glass-subtle text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 transition-colors"
            >
              Demo: {ex.title}
            </button>
          ))}
        </div>
      </header>

      <button type="button" onClick={() => setShowExerciseList((v) => !v)} aria-expanded={showExerciseList}
        className="inline-flex w-fit min-h-[44px] items-center rounded-xl px-3 py-2 text-xs font-medium glass-subtle text-slate-700 dark:text-slate-200">
        {showExerciseList ? 'Aufgabenliste ausblenden' : `Aufgabenliste anzeigen (${ALL_PYTHON_EXERCISES.length})`}
      </button>
      {showExerciseList && (
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {ALL_PYTHON_EXERCISES.map((ex) => {
          const active = ex.id === exercise.id;
          const solved = doneSet.has(ex.id);
          return (
            <motion.button
              key={ex.id}
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.985 }}
              onClick={() => {
                setSelectedId(ex.id);
                onNavigate?.(`#/python/${ex.id}`);
              }}
              className={`text-left rounded-2xl p-3.5 border transition-all ${
                active
                  ? 'glass-panel border-sky-500/60 ring-1 ring-sky-500/25'
                  : 'glass-subtle border-transparent hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>
                  {STAGE_SHORT[ex.stage]} · {LEVEL_LABELS[ex.level]} {ex.sourceId ? `· ${ex.sourceId}` : ''}
                </span>
                {solved && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
              </div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                {ex.title}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                {ex.topic}
              </div>
            </motion.button>
          );
        })}
      </div>
      )}

      {/* Main Editor & Instructions */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="lg:col-span-5 glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {STAGE_SHORT[exercise.stage]} · {LEVEL_LABELS[exercise.level]} · {exercise.topic}
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">{exercise.title}</h2>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            <strong>Aufgabe:</strong> {exercise.task}
          </p>

          <div className="divide-y divide-slate-200/70 dark:divide-slate-800/80 border-t border-slate-200/70 dark:border-slate-800/80">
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
              className="inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-medium bg-slate-900/5 dark:bg-white/10 text-slate-700 dark:text-slate-200"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              Hinweis
            </button>
            <button
              type="button"
              onClick={() => handleCodeChange(exercise.solution)}
              className="rounded-xl px-3 py-1.5 text-xs font-medium bg-slate-900/5 dark:bg-white/10 text-slate-700 dark:text-slate-200"
            >
              Musterlösung laden
            </button>
            <button
              type="button"
              onClick={() => {
                handleCodeChange(exercise.starter);
                setResult(null);
                setCheckStatus('idle');
              }}
              className="inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-medium bg-slate-900/5 dark:bg-white/10 text-slate-700 dark:text-slate-200"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Zurücksetzen
            </button>
          </div>

          {showHint && (
            <p className="text-xs text-slate-600 dark:text-slate-300 glass-subtle rounded-2xl p-3">
              <strong>Hinweis:</strong> {exercise.hint}
            </p>
          )}
        </section>

        <section className="lg:col-span-7 glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="python-editor" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Code-Editor (Tab = 4 Leerzeichen · Escape verlässt den Editor · ⌘/Ctrl + Enter = Prüfen)
            </label>
            <div className="flex items-center gap-2">
              {running && (
                <button type="button" onClick={() => { runIdRef.current++; resetPyodideRuntime(); setPyodideStatus('idle'); setRunning(false); }}
                  className="inline-flex items-center rounded-xl px-3.5 py-1.5 text-xs font-semibold bg-rose-500/15 text-rose-700 dark:text-rose-300">
                  Abbrechen
                </button>
              )}
              <button
                type="button"
                onClick={() => handleRun(false)}
                disabled={running}
                className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-900 dark:text-white hover:bg-slate-900/12 disabled:opacity-50"
              >
                <Play className="w-3.5 h-3.5" />
                {running ? 'Läuft …' : 'Ausführen'}
              </button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleRun(true)}
                disabled={running}
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-semibold bg-sky-500 text-white hover:bg-sky-600 shadow-sm disabled:opacity-50"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Prüfen
              </motion.button>
            </div>
          </div>

          <textarea
            id="python-editor"
            rows={12}
            spellCheck={false}
            value={code}
            onChange={(e) => handleCodeChange(e.target.value)}
            onKeyDown={handleKeyDown}
            className="w-full rounded-2xl bg-slate-950 text-slate-100 font-mono text-xs sm:text-sm p-4 leading-relaxed border border-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />

          {/* Output Console */}
          <div className="rounded-2xl bg-slate-900/95 text-slate-200 p-4 font-mono text-xs space-y-2 border border-slate-800">
            <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-400">
              <span>Ausgabe</span>
              {engineUsed && (
                <span className="rounded-full px-2 py-0.5 text-[11px] font-sans font-medium bg-white/10 text-slate-300">
                  {engineUsed === 'real' ? 'Echte Python (Pyodide)' : 'Simulator (offline)'}
                </span>
              )}
            </div>
            {result === null ? (
              <div className="text-slate-500">Klicke auf „Ausführen“ oder „Prüfen“, um dein Skript im Browser laufen zu lassen.</div>
            ) : (
              <>
                {result.output && (
                  <pre className="whitespace-pre-wrap text-emerald-300">{result.output}</pre>
                )}
                {result.error && (
                  <pre className="whitespace-pre-wrap text-rose-400">{result.error.message}</pre>
                )}
                {engineUsed === 'simulator' && (
                  <p className="text-slate-400 text-[11px]">Simulator: deckt nur einen Teil von Python ab. Bei „Prüfen“ zählt nur, was dieser Simulator wirklich ausführt.</p>
                )}
                {!result.output && !result.error && (
                  <div className="text-slate-400">(Keine Ausgabe erzeugt – fehlt ein print()?)</div>
                )}
              </>
            )}
          </div>

          {checkStatus !== 'idle' && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              role="status"
              className={`rounded-2xl p-3.5 text-xs sm:text-sm font-medium border ${
                checkStatus === 'pass'
                  ? 'bg-emerald-500/12 border-emerald-500/40 text-emerald-800 dark:text-emerald-200'
                  : 'bg-rose-500/12 border-rose-500/40 text-rose-800 dark:text-rose-200'
              }`}
            >
              {checkStatus === 'pass'
                ? `Stark! Alle ${gradeCases.length} Kontrollen bestanden – die Berechnung wurde mit geänderten Eingaben nachgeprüft und ist als gelöst gespeichert.`
                : `Noch nicht ganz: Erwartet wurde u. a. „${exercise.expected.join(' / ')}“ in der Ausgabe.`}
            </motion.div>
          )}

          {gradeCases.length > 1 && (
            <ul className="space-y-1.5 text-xs" aria-label="Kontrollfälle">
              {gradeCases.map((c) => (
                <li key={c.label} className="flex items-center gap-2 rounded-xl px-3 py-2 border border-slate-200/70 dark:border-slate-700/70">
                  <span aria-hidden="true">{c.pass ? '✓' : '✗'}</span>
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
