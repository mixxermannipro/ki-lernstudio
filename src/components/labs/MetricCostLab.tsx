import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import { classificationMetrics, errorCosts, fmt, pct } from '../../lib/math';

interface SampleItem {
  id: string;
  label: string;
  score: number;
  actualPositive: boolean;
}

// 12 deterministic machine-inspection samples (scores between 0.08 and 0.96)
const SAMPLES: SampleItem[] = [
  { id: 'T01', label: 'Sensor A1', score: 0.94, actualPositive: true },
  { id: 'T02', label: 'Sensor A2', score: 0.86, actualPositive: true },
  { id: 'T03', label: 'Sensor A3', score: 0.78, actualPositive: true },
  { id: 'T04', label: 'Sensor A4', score: 0.71, actualPositive: false },
  { id: 'T05', label: 'Sensor B1', score: 0.64, actualPositive: true },
  { id: 'T06', label: 'Sensor B2', score: 0.57, actualPositive: false },
  { id: 'T07', label: 'Sensor B3', score: 0.49, actualPositive: true },
  { id: 'T08', label: 'Sensor B4', score: 0.42, actualPositive: false },
  { id: 'T09', label: 'Sensor C1', score: 0.35, actualPositive: true },
  { id: 'T10', label: 'Sensor C2', score: 0.27, actualPositive: false },
  { id: 'T11', label: 'Sensor C3', score: 0.18, actualPositive: false },
  { id: 'T12', label: 'Sensor C4', score: 0.09, actualPositive: false },
];

const PREDICTION_OPTIONS = [
  'Recall steigt (oder bleibt gleich), aber FP und Fehlalarm-Risiko steigen meist ebenfalls.',
  'Precision steigt automatisch auf 100 %, weil mehr Fälle als positiv gelten.',
  'Die Fehlerkosten bleiben unverändert, da die Daten sich nicht ändern.',
];

export function MetricCostLab() {
  const [threshold, setThreshold] = useState(0.5);
  const [costFn, setCostFn] = useState(50);
  const [costFp, setCostFp] = useState(5);
  const [prediction, setPrediction] = useState<number | null>(null);
  const [hasInteracted, setHasInteracted] = useState(false);

  const stats = useMemo(() => {
    let tp = 0;
    let fp = 0;
    let fn = 0;
    let tn = 0;
    for (const s of SAMPLES) {
      const predPos = s.score >= threshold;
      if (predPos && s.actualPositive) tp++;
      else if (predPos && !s.actualPositive) fp++;
      else if (!predPos && s.actualPositive) fn++;
      else tn++;
    }
    const m = classificationMetrics(tp, fp, fn, tn);
    const totalCost = errorCosts(fn, fp, costFn, costFp);
    return { tp, fp, fn, tn, m, totalCost };
  }, [threshold, costFn, costFp]);

  // Compute optimal threshold across grid 0.05..0.98 for explanation comparison
  const bestThreshold = useMemo(() => {
    let bestT = 0.5;
    let bestCost = Infinity;
    for (let t = 0.05; t <= 1.01; t += 0.05) {
      let fp = 0;
      let fn = 0;
      for (const s of SAMPLES) {
        const predPos = s.score >= t;
        if (predPos && !s.actualPositive) fp++;
        if (!predPos && s.actualPositive) fn++;
      }
      const c = errorCosts(fn, fp, costFn, costFp);
      if (c < bestCost) {
        bestCost = c;
        bestT = Number(t.toFixed(2));
      }
    }
    return { threshold: bestT, cost: bestCost };
  }, [costFn, costFp]);

  const reset = () => {
    setThreshold(0.5);
    setCostFn(50);
    setCostFp(5);
  };

  return (
    <div className="space-y-6">
      {/* Step 1: Prediction prompt before / alongside interaction */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
            Schritt 1 · Kurze Vorhersage
          </p>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            DQR 5 · D5-02 · Dozentenstoff
          </span>
        </div>
        <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white mb-3">
          Was passiert, wenn du den Entscheidungsschwellenwert von 0,50 auf 0,30 senkst?
        </h3>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {PREDICTION_OPTIONS.map((opt, idx) => {
            const active = prediction === idx;
            const isCorrect = idx === 0;
            return (
              <motion.button
                key={opt}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                onClick={() => setPrediction(idx)}
                className={`text-left rounded-2xl p-3.5 text-sm transition-colors border ${
                  active
                    ? isCorrect
                      ? 'bg-emerald-500/12 border-emerald-500/50 text-slate-900 dark:text-white'
                      : 'bg-amber-500/12 border-amber-500/50 text-slate-900 dark:text-white'
                    : 'bg-white/50 dark:bg-slate-900/40 border-slate-200/70 dark:border-slate-700/60 text-slate-700 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-slate-800/60'
                }`}
              >
                {opt}
              </motion.button>
            );
          })}
        </div>
        {prediction !== null && (
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 text-sm text-slate-700 dark:text-slate-300"
          >
            {prediction === 0
              ? 'Genau richtig! Probiere es unten direkt mit dem Regler aus und vergleiche Recall, Precision und Fehlerkosten.'
              : 'Prüfe deine Vermutung direkt unten am Regler: Bei tieferer Schwelle werden mehr Fälle positiv gemeldet – das fängt mehr echte Störungen ein, erzeugt aber oft zusätzliche Fehlalarme.'}
          </motion.p>
        )}
      </section>

      {/* Step 2: Interactive Workbench */}
      <section className="glass-panel rounded-3xl p-5 sm:p-7 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
              Schritt 2 · Interaktive Werkbank
            </p>
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white mt-0.5">
              Schwellenwert & Fehlerkosten steuern
            </h3>
          </div>
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium bg-slate-900/5 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-900/10 dark:hover:bg-white/15 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Zurücksetzen
          </motion.button>
        </div>

        {/* Controls */}
        <div className="grid gap-5 lg:grid-cols-12 items-end">
          <div className="lg:col-span-6 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="metric-threshold" className="font-medium text-slate-800 dark:text-slate-200">
                Schwellenwert τ (Alarm ab Score ≥ τ)
              </label>
              <span className="font-mono text-base font-semibold text-sky-600 dark:text-sky-400 tabular-nums">
                {fmt(threshold, 2)}
              </span>
            </div>
            <input
              id="metric-threshold"
              type="range"
              min={0.05}
              max={1.0}
              step={0.05}
              value={threshold}
              onChange={(e) => {
                setThreshold(Number(e.target.value));
                setHasInteracted(true);
              }}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              <span>0,05 (sehr empfindlich)</span>
              <span>0,50</span>
              <span>1,00 (kein Alarm → Nenner 0)</span>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-1.5">
            <label htmlFor="cost-fn" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
              Kosten je FN (übersehen)
            </label>
            <div className="relative">
              <input
                id="cost-fn"
                type="number"
                min={0}
                max={5000}
                step={5}
                value={costFn}
                onChange={(e) => {
                  setCostFn(Math.max(0, Number(e.target.value) || 0));
                  setHasInteracted(true);
                }}
                className="w-full rounded-xl bg-white/75 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 px-3 py-2 pr-8 text-sm font-mono tabular-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
              <span className="absolute right-3 top-2 text-sm text-slate-400">€</span>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-1.5">
            <label htmlFor="cost-fp" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
              Kosten je FP (Fehlalarm)
            </label>
            <div className="relative">
              <input
                id="cost-fp"
                type="number"
                min={0}
                max={5000}
                step={5}
                value={costFp}
                onChange={(e) => {
                  setCostFp(Math.max(0, Number(e.target.value) || 0));
                  setHasInteracted(true);
                }}
                className="w-full rounded-xl bg-white/75 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 px-3 py-2 pr-8 text-sm font-mono tabular-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
              <span className="absolute right-3 top-2 text-sm text-slate-400">€</span>
            </div>
          </div>
        </div>

        {/* Visual Score Strip */}
        <div className="glass-subtle rounded-2xl p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs text-slate-500 dark:text-slate-400">
            <span>12 fiktive Prüfstücke nach Modell-Score (links hoch, rechts niedrig)</span>
            <span>● Echte Störung · ○ Normalteil</span>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-12 gap-2">
            {SAMPLES.map((s) => {
              const predPos = s.score >= threshold;
              const kind =
                predPos && s.actualPositive
                  ? 'TP'
                  : predPos && !s.actualPositive
                    ? 'FP'
                    : !predPos && s.actualPositive
                      ? 'FN'
                      : 'TN';
              const tone =
                kind === 'TP'
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                  : kind === 'FN'
                    ? 'bg-rose-500/15 border-rose-500/45 text-rose-700 dark:text-rose-300'
                    : kind === 'FP'
                      ? 'bg-amber-500/15 border-amber-500/45 text-amber-700 dark:text-amber-300'
                      : 'bg-slate-500/10 border-slate-300/60 dark:border-slate-700 text-slate-600 dark:text-slate-300';
              return (
                <motion.div
                  key={s.id}
                  layout
                  transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                  className={`rounded-xl border p-2 text-center ${tone}`}
                >
                  <div className="text-[11px] font-semibold">{kind}</div>
                  <div className="font-mono text-xs tabular-nums mt-0.5">{fmt(s.score, 2)}</div>
                  <div className="text-[10px] opacity-80 mt-0.5">
                    {s.actualPositive ? '● Defekt' : '○ OK'}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Confusion Matrix + KPIs */}
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-5 glass-subtle rounded-2xl p-4">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
              Konfusionsmatrix (n = {stats.m.total})
            </h4>
            <div className="grid grid-cols-2 gap-2.5 text-center">
              <div className="rounded-xl bg-emerald-500/12 p-3">
                <div className="text-xs text-emerald-700 dark:text-emerald-300">TP · erkannt</div>
                <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  {stats.tp}
                </div>
              </div>
              <div className="rounded-xl bg-amber-500/12 p-3">
                <div className="text-xs text-amber-700 dark:text-amber-300">FP · Fehlalarm</div>
                <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  {stats.fp}
                </div>
              </div>
              <div className="rounded-xl bg-rose-500/12 p-3">
                <div className="text-xs text-rose-700 dark:text-rose-300">FN · übersehen</div>
                <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  {stats.fn}
                </div>
              </div>
              <div className="rounded-xl bg-slate-500/10 p-3">
                <div className="text-xs text-slate-600 dark:text-slate-300">TN · korrekt OK</div>
                <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  {stats.tn}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              {
                label: 'Precision',
                value: pct(stats.m.precision, 1),
                sub: `${stats.tp} / ${stats.tp + stats.fp}`,
                nullNote: stats.m.precision === null ? 'TP + FP = 0 → undefiniert' : undefined,
              },
              {
                label: 'Recall',
                value: pct(stats.m.recall, 1),
                sub: `${stats.tp} / ${stats.tp + stats.fn}`,
              },
              {
                label: 'F1-Wert',
                value: pct(stats.m.f1, 1),
                sub: `2·TP / (2·TP + FP + FN)`,
              },
              {
                label: 'Accuracy',
                value: pct(stats.m.accuracy, 1),
                sub: `${stats.tp + stats.tn} / ${stats.m.total}`,
              },
              {
                label: 'Fehlerkosten gesamt',
                value: `${fmt(stats.totalCost, 0)} €`,
                sub: `${stats.fn}·${costFn} € + ${stats.fp}·${costFp} €`,
                highlight: true,
              },
              {
                label: 'Günstigste Schwelle',
                value: `τ ≈ ${fmt(bestThreshold.threshold, 2)}`,
                sub: `Minimum: ${fmt(bestThreshold.cost, 0)} €`,
              },
            ].map((item) => (
              <div
                key={item.label}
                className={`rounded-2xl p-3.5 flex flex-col justify-between ${
                  item.highlight
                    ? 'bg-sky-500/12 border border-sky-500/30'
                    : 'glass-subtle'
                }`}
              >
                <span className="text-xs text-slate-500 dark:text-slate-400">{item.label}</span>
                <span className="text-lg sm:text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                  {item.value}
                </span>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-1">
                  {item.nullNote ?? item.sub}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Step 3: Guided Explanation */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6">
        <p className="text-xs font-medium text-sky-700 dark:text-sky-400 mb-2">
          Schritt 3 · Einordnung für die Prüfung
        </p>
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {stats.m.precision === null ? (
            <>
              <strong>Nenner-Null-Fall aktiv:</strong> Bei τ = {fmt(threshold, 2)} gibt es keinen
              einzigen positiven Alarm (TP + FP = 0). Precision ist mathematisch{' '}
              <strong>nicht definiert</strong> – in der Prüfung ausdrücklich so benennen, statt
              stillschweigend 0 % oder 100 % zu erfinden.
            </>
          ) : (
            <>
              Bei deinen aktuellen Kostensätzen (FN = {costFn} €, FP = {costFp} €) liegt das
              Kostenminimum auf diesen 12 Fällen bei <strong>τ ≈ {fmt(bestThreshold.threshold, 2)}</strong>{' '}
              ({fmt(bestThreshold.cost, 0)} €). Aktuell zahlst du{' '}
              <strong>{fmt(stats.totalCost, 0)} €</strong>. Beachte: Die höchste Accuracy liefert
              nicht automatisch die niedrigsten Betriebskosten, wenn übersehene Störungen deutlich
              teurer sind als Fehlalarme.
            </>
          )}
          {!hasInteracted && (
            <span className="block mt-2 text-xs text-slate-500 dark:text-slate-400">
              Tipp: Ziehe den Schwellenwert einmal bis 1,00, um den Nullnenner-Fall live zu sehen.
            </span>
          )}
        </p>
      </section>
    </div>
  );
}
