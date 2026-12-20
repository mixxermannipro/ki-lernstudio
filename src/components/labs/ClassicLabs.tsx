import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, CheckCircle2, Play } from 'lucide-react';
import {
  batchBreakdown,
  batchNorm1d,
  cnnOutputSize,
  distribution,
  entropy,
  fmt,
  gini,
  loraParameterStats,
  pcaExplainedVariance,
  pct,
  reconstructionMse,
  regressionMetrics,
  sigmoid,
  timeSeriesForecast,
} from '../../lib/math';

// --- 1. DQR 6 LoRA & Autoencoder-MSE Workbench ---
export function LoraAutoencoderLab() {
  const [rows, setRows] = useState(512);
  const [cols, setCols] = useState(256);
  const [rank, setRank] = useState(8);

  const [rec0, setRec0] = useState(0.8);
  const [rec1, setRec1] = useState(2.2);
  const [rec2, setRec2] = useState(2.6);
  const [aeThreshold, setAeThreshold] = useState(0.07);

  const lora = useMemo(() => loraParameterStats(rows, cols, rank), [rows, cols, rank]);
  const aeMse = useMemo(() => reconstructionMse([1, 2, 3], [rec0, rec1, rec2]), [rec0, rec1, rec2]);

  return (
    <div className="space-y-6">
      <section className="glass-panel rounded-3xl p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
              DQR 6 · D6-04 · Dozentenstoff
            </p>
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white mt-0.5">
              LoRA-Faktorisierung ΔW = B · A
            </h3>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Basisgewicht W bleibt eingefroren
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-600 dark:text-slate-300">Zeilen (d_out)</span>
              <span className="font-mono font-semibold tabular-nums">{rows}</span>
            </div>
            <input
              type="range"
              min={64}
              max={2048}
              step={64}
              value={rows}
              onChange={(e) => setRows(Number(e.target.value))}
              className="w-full"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-600 dark:text-slate-300">Spalten (d_in)</span>
              <span className="font-mono font-semibold tabular-nums">{cols}</span>
            </div>
            <input
              type="range"
              min={64}
              max={2048}
              step={64}
              value={cols}
              onChange={(e) => setCols(Number(e.target.value))}
              className="w-full"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-600 dark:text-slate-300">Rang r</span>
              <span className="font-mono font-semibold text-sky-600 dark:text-sky-400 tabular-nums">
                {rank}
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={64}
              step={1}
              value={rank}
              onChange={(e) => setRank(Number(e.target.value))}
              className="w-full"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-4">
          <div className="glass-subtle rounded-2xl p-3.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">Basisgewicht W</div>
            <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
              {fmt(lora.baseParams, 0)}
            </div>
            <div className="text-[11px] font-mono text-slate-500">{rows} × {cols}</div>
          </div>
          <div className="glass-subtle rounded-2xl p-3.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">Matrix B + A</div>
            <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
              {fmt(lora.adapterParams, 0)}
            </div>
            <div className="text-[11px] font-mono text-slate-500">
              {fmt(lora.bParams, 0)} + {fmt(lora.aParams, 0)}
            </div>
          </div>
          <div className="rounded-2xl p-3.5 bg-sky-500/12 border border-sky-500/30 sm:col-span-2">
            <div className="text-xs text-sky-700 dark:text-sky-300 font-medium">
              Adapteranteil an W (nicht am gesamten VRAM!)
            </div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
              {pct(lora.ratioToBase, 4)}
            </div>
            <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 mt-2 overflow-hidden">
              <motion.div
                animate={{ width: `${Math.min(100, (lora.ratioToBase ?? 0) * 100)}%` }}
                transition={{ type: 'spring', stiffness: 300, damping: 26 }}
                className="h-full bg-sky-500 rounded-full"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="glass-panel rounded-3xl p-5 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
              DQR 6 · D6-01 · Autoencoder Rekonstruktionsfehler
            </p>
            <h4 className="text-lg font-semibold text-slate-900 dark:text-white">
              Eingabe x = [1, 2, 3] vs. Rekonstruktion x̂
            </h4>
          </div>
          <span
            className={`text-xs font-semibold ${
              aeMse > aeThreshold
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {aeMse > aeThreshold ? 'Auffällig markiert (MSE > Schwelle)' : 'Unauffällig (MSE ≤ Schwelle)'}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          {[
            { label: 'x̂₁ (Ziel 1,0)', val: rec0, set: setRec0, min: 0, max: 2 },
            { label: 'x̂₂ (Ziel 2,0)', val: rec1, set: setRec1, min: 1, max: 3 },
            { label: 'x̂₃ (Ziel 3,0)', val: rec2, set: setRec2, min: 2, max: 4 },
            { label: 'Schwelle', val: aeThreshold, set: setAeThreshold, min: 0.01, max: 0.3 },
          ].map((ctrl) => (
            <div key={ctrl.label}>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-600 dark:text-slate-300">{ctrl.label}</span>
                <span className="font-mono font-semibold tabular-nums">{fmt(ctrl.val, 2)}</span>
              </div>
              <input
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                step={0.01}
                value={ctrl.val}
                onChange={(e) => ctrl.set(Number(e.target.value))}
                className="w-full"
              />
            </div>
          ))}
        </div>

        <div className="glass-subtle rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm text-slate-700 dark:text-slate-300">
            MSE = ((1−{fmt(rec0, 2)})² + (2−{fmt(rec1, 2)})² + (3−{fmt(rec2, 2)})²) / 3
          </span>
          <span className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {fmt(aeMse, 4)}
          </span>
        </div>
      </section>
    </div>
  );
}

// --- 2. DQR 6 Zusatzmaterial: Local Fictional LangGraph State-Graph Simulator ---
interface GraphScenario {
  id: string;
  label: string;
  inputTicket: string;
  toolResult: { valid: boolean; note: string; extractedAmount: string };
}

const GRAPH_SCENARIOS: GraphScenario[] = [
  {
    id: 'ok',
    label: 'Gültiger Beleg (#4821)',
    inputTicket: 'Rechnung 4821 · Betrag 1.240,00 € · Kostenstelle Fertigung',
    toolResult: {
      valid: true,
      note: 'Alle Pflichtfelder vorhanden, Betrag liegt innerhalb der Freigabegrenze.',
      extractedAmount: '1.240,00 €',
    },
  },
  {
    id: 'missing',
    label: 'Fehlende Kostenstelle (#4822)',
    inputTicket: 'Rechnung 4822 · Betrag 890,00 € · Kostenstelle fehlt',
    toolResult: {
      valid: false,
      note: 'Plausibilitätsprüfung schlägt fehl: Pflichtfeld „Kostenstelle“ leer → Fehlerpfad aktiv.',
      extractedAmount: '890,00 € (unvollständig)',
    },
  },
  {
    id: 'anomaly',
    label: 'Ausreißer-Betrag (#4823)',
    inputTicket: 'Rechnung 4823 · Betrag 94.500,00 € · Ungeprüfter Lieferant',
    toolResult: {
      valid: false,
      note: 'Betrag überschreitet Schwellenwert 10.000 € → Menschliche Freigabe über Fehlerpfad nötig.',
      extractedAmount: '94.500,00 € (eskaliert)',
    },
  },
];

export function LangGraphSimLab() {
  const [scenarioId, setScenarioId] = useState<string>('ok');
  const [stepIndex, setStepIndex] = useState<number>(3);

  const scenario = GRAPH_SCENARIOS.find((s) => s.id === scenarioId) ?? GRAPH_SCENARIOS[0];
  const isErrorPath = !scenario.toolResult.valid;

  const nodes = [
    { id: 'read', label: '1. Daten lesen', state: `Eingang: ${scenario.inputTicket}` },
    {
      id: 'check',
      label: '2. Plausibilität prüfen (Werkzeug)',
      state: scenario.toolResult.note,
    },
    isErrorPath
      ? {
          id: 'error',
          label: '3b. Fehlerpfad: Rückfrage / Stopp',
          state: 'Automatische Buchung blockiert. Fall an Sachbearbeitung übergeben.',
        }
      : {
          id: 'done',
          label: '3a. Ergebnis anzeigen',
          state: `Freigabe vorbereitet · Betrag ${scenario.toolResult.extractedAmount}`,
        },
  ];

  const runSimulation = (newId: string) => {
    setScenarioId(newId);
    setStepIndex(1);
    window.setTimeout(() => setStepIndex(2), 260);
    window.setTimeout(() => setStepIndex(3), 520);
  };

  return (
    <div className="space-y-6">
      <section className="glass-panel rounded-3xl p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
              DQR 6 · D6-07 · Zusatzmaterial (kein verbindlicher IHK-Pflichtstoff)
            </p>
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white mt-0.5">
              Lokale LangGraph-Zustandssimulation
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Vollständig lokal ohne KI-API: Beobachte, wie ein expliziter Zustand über eine
              bedingte Kante entscheidet.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {GRAPH_SCENARIOS.map((s) => (
            <motion.button
              key={s.id}
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => runSimulation(s.id)}
              className={`inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-medium border transition-colors ${
                scenario.id === s.id
                  ? 'bg-sky-500 text-white border-sky-500 shadow-sm'
                  : 'bg-white/60 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-white'
              }`}
            >
              <Play className="w-3.5 h-3.5" />
              {s.label}
            </motion.button>
          ))}
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {nodes.map((node, idx) => {
            const reached = idx < stepIndex;
            const isFailNode = node.id === 'error';
            return (
              <motion.div
                key={`${scenario.id}-${node.id}`}
                initial={{ opacity: 0.4, scale: 0.96 }}
                animate={{ opacity: reached ? 1 : 0.45, scale: reached ? 1 : 0.97 }}
                transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                className={`rounded-2xl border p-4 space-y-2 ${
                  isFailNode
                    ? 'bg-rose-500/10 border-rose-500/40'
                    : reached
                      ? 'bg-emerald-500/8 border-emerald-500/35'
                      : 'glass-subtle'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-900 dark:text-white">{node.label}</span>
                  {isFailNode ? (
                    <AlertTriangle className="w-4 h-4 text-rose-500" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  )}
                </div>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {node.state}
                </p>
              </motion.div>
            );
          })}
        </div>

        <div className="glass-subtle rounded-2xl p-4 font-mono text-xs text-slate-700 dark:text-slate-300">
          <div>
            Aktueller Graph-Zustand:{' '}
            {`{ valid: ${String(scenario.toolResult.valid)}, kante: "${isErrorPath ? 'fehlerpfad' : 'ergebnis'}", wert: "${scenario.toolResult.extractedAmount}" }`}
          </div>
        </div>
      </section>
    </div>
  );
}

// --- 3. DQR 5 Sigmoid & Threshold Curve ---
export function SigmoidLab() {
  const [w, setW] = useState(1.2);
  const [x, setX] = useState(0.5);
  const [b, setB] = useState(-0.25);
  const [threshold, setThreshold] = useState(0.5);

  const z = w * x + b;
  const p = sigmoid(z);
  const decision = p >= threshold ? 'Klasse 1 (positiv)' : 'Klasse 0 (negativ)';

  const curvePoints = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const zv = -6 + (12 * i) / 60;
      const pv = sigmoid(zv);
      const sx = 30 + ((zv + 6) / 12) * 340;
      const sy = 150 - pv * 130;
      pts.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  const dotX = 30 + ((Math.max(-6, Math.min(6, z)) + 6) / 12) * 340;
  const dotY = 150 - p * 130;
  const thY = 150 - threshold * 130;

  return (
    <section className="glass-panel rounded-3xl p-5 sm:p-7 space-y-6">
      <div>
        <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
          DQR 5 · D5-01 · Logistische Regression
        </p>
        <h3 className="text-xl font-semibold text-slate-900 dark:text-white mt-0.5">
          Sigmoid-Kurve σ(z) & Entscheidungsschwelle
        </h3>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-center">
        <div className="lg:col-span-7 glass-subtle rounded-2xl p-4">
          <svg viewBox="0 0 400 175" className="w-full h-auto" role="img" aria-label="Sigmoid-Kurve">
            <line x1="30" y1="150" x2="370" y2="150" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1" />
            <line x1="200" y1="20" x2="200" y2="150" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="30" y1={thY} x2="370" y2={thY} className="stroke-amber-500" strokeWidth="1.5" strokeDasharray="5 4" />
            <polyline fill="none" stroke="currentColor" strokeWidth="2.75" className="text-sky-500" points={curvePoints} />
            <circle cx={dotX} cy={dotY} r="6.5" className="fill-sky-500 stroke-white dark:stroke-slate-900" strokeWidth="2.5" />
            <text x="34" y={Math.max(30, thY - 5)} className="fill-amber-600 dark:fill-amber-400 text-[10px] font-mono">
              Schwelle {fmt(threshold, 2)}
            </text>
            <text x="34" y="166" className="fill-slate-500 text-[10px] font-mono">z = −6</text>
            <text x="193" y="166" className="fill-slate-500 text-[10px] font-mono">0</text>
            <text x="345" y="166" className="fill-slate-500 text-[10px] font-mono">+6</text>
          </svg>
        </div>

        <div className="lg:col-span-5 space-y-4">
          {[
            { label: 'Gewicht w', val: w, set: setW, min: -3, max: 3, step: 0.1 },
            { label: 'Merkmal x', val: x, set: setX, min: -3, max: 3, step: 0.1 },
            { label: 'Bias b', val: b, set: setB, min: -3, max: 3, step: 0.05 },
            { label: 'Schwelle τ', val: threshold, set: setThreshold, min: 0.1, max: 0.9, step: 0.05 },
          ].map((c) => (
            <div key={c.label}>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-600 dark:text-slate-300">{c.label}</span>
                <span className="font-mono font-semibold tabular-nums">{fmt(c.val, 2)}</span>
              </div>
              <input
                type="range"
                min={c.min}
                max={c.max}
                step={c.step}
                value={c.val}
                onChange={(e) => c.set(Number(e.target.value))}
                className="w-full"
              />
            </div>
          ))}

          <div className="rounded-2xl p-3.5 bg-sky-500/12 border border-sky-500/30 text-sm space-y-1">
            <div className="font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
              z = {fmt(z, 2)} → σ(z) = <strong>{pct(p, 1)}</strong>
            </div>
            <div className="font-semibold text-slate-900 dark:text-white">{decision}</div>
          </div>
        </div>
      </div>
    </section>
  );
}

// --- 4. DQR 5 Decision Tree Gini & Entropy ---
export function GiniSplitLab() {
  const [leftA, setLeftA] = useState(5);
  const [leftB, setLeftB] = useState(1);
  const [rightA, setRightA] = useState(1);
  const [rightB, setRightB] = useState(3);

  const totalA = leftA + rightA;
  const totalB = leftB + rightB;
  const total = totalA + totalB;
  const leftN = leftA + leftB;
  const rightN = rightA + rightB;

  const gParent = gini(totalA, totalB);
  const gLeft = gini(leftA, leftB);
  const gRight = gini(rightA, rightB);
  const gWeighted = total > 0 ? (leftN / total) * gLeft + (rightN / total) * gRight : 0;
  const gain = gParent - gWeighted;

  const eParent = entropy(totalA, totalB);
  const eWeighted =
    total > 0 ? (leftN / total) * entropy(leftA, leftB) + (rightN / total) * entropy(rightA, rightB) : 0;

  return (
    <section className="glass-panel rounded-3xl p-5 sm:p-7 space-y-6">
      <div>
        <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
          DQR 5 · D5-01 · Entscheidungsbaum
        </p>
        <h3 className="text-xl font-semibold text-slate-900 dark:text-white mt-0.5">
          Gini-Unreinheit & Entropie eines Splits
        </h3>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="glass-subtle rounded-2xl p-4 space-y-3">
          <div className="flex justify-between text-sm font-semibold text-slate-900 dark:text-white">
            <span>Linkes Kind (n = {leftN})</span>
            <span className="font-mono text-sky-600 dark:text-sky-400">Gini {fmt(gLeft, 3)}</span>
          </div>
          <label className="block text-xs">
            Klasse A: <strong className="font-mono">{leftA}</strong>
            <input type="range" min={0} max={12} value={leftA} onChange={(e) => setLeftA(Number(e.target.value))} className="w-full mt-1" />
          </label>
          <label className="block text-xs">
            Klasse B: <strong className="font-mono">{leftB}</strong>
            <input type="range" min={0} max={12} value={leftB} onChange={(e) => setLeftB(Number(e.target.value))} className="w-full mt-1" />
          </label>
        </div>

        <div className="glass-subtle rounded-2xl p-4 space-y-3">
          <div className="flex justify-between text-sm font-semibold text-slate-900 dark:text-white">
            <span>Rechtes Kind (n = {rightN})</span>
            <span className="font-mono text-sky-600 dark:text-sky-400">Gini {fmt(gRight, 3)}</span>
          </div>
          <label className="block text-xs">
            Klasse A: <strong className="font-mono">{rightA}</strong>
            <input type="range" min={0} max={12} value={rightA} onChange={(e) => setRightA(Number(e.target.value))} className="w-full mt-1" />
          </label>
          <label className="block text-xs">
            Klasse B: <strong className="font-mono">{rightB}</strong>
            <input type="range" min={0} max={12} value={rightB} onChange={(e) => setRightB(Number(e.target.value))} className="w-full mt-1" />
          </label>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        <div className="glass-subtle rounded-2xl p-3.5">
          <div className="text-xs text-slate-500">Elternknoten Gini</div>
          <div className="text-lg font-bold font-mono tabular-nums">{fmt(gParent, 3)}</div>
        </div>
        <div className="glass-subtle rounded-2xl p-3.5">
          <div className="text-xs text-slate-500">Gewichteter Split-Gini</div>
          <div className="text-lg font-bold font-mono tabular-nums">{fmt(gWeighted, 3)}</div>
        </div>
        <div className="rounded-2xl p-3.5 bg-emerald-500/12 border border-emerald-500/30">
          <div className="text-xs text-emerald-700 dark:text-emerald-300">Gini-Gewinn ΔG</div>
          <div className="text-lg font-bold font-mono tabular-nums">{fmt(gain, 3)}</div>
        </div>
        <div className="glass-subtle rounded-2xl p-3.5">
          <div className="text-xs text-slate-500">Entropie-Gewinn (Bit)</div>
          <div className="text-lg font-bold font-mono tabular-nums">{fmt(eParent - eWeighted, 3)}</div>
        </div>
      </div>
    </section>
  );
}

// --- 5. DQR 5 kNN & Scaling Effect ---
export function KnnScalerLab() {
  const [scaled, setScaled] = useState(false);

  // Query point: Alter 40, Jahresgehalt 50.000 €
  // Candidate A: Alter 22, Gehalt 50.200 € (close in Gehalt, far in Alter)
  // Candidate B: Alter 41, Gehalt 53.000 € (very close in Alter, 3.000 € away in Gehalt)
  const candidates = useMemo(() => {
    const query = { age: 40, salary: 50000 };
    const list = [
      { id: 'Fall A', label: 'Klasse 0 (Berufseinstieg)', age: 22, salary: 50200 },
      { id: 'Fall B', label: 'Klasse 1 (Erfahren)', age: 41, salary: 53000 },
    ];
    // Means & stds from training set: age μ=35, σ=10; salary μ=50000, σ=10000
    return list
      .map((item) => {
        const dAge = scaled ? (item.age - query.age) / 10 : item.age - query.age;
        const dSal = scaled ? (item.salary - query.salary) / 10000 : item.salary - query.salary;
        const dist = Math.hypot(dAge, dSal);
        return { ...item, dist };
      })
      .sort((a, b) => a.dist - b.dist);
  }, [scaled]);

  return (
    <section className="glass-panel rounded-3xl p-5 sm:p-7 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
            DQR 5 · D5-01 · kNN & Standardisierung
          </p>
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white mt-0.5">
            Warum Skalierung den nächsten Nachbarn ändert
          </h3>
        </div>
        <div className="inline-flex rounded-2xl p-1 bg-slate-900/6 dark:bg-white/10">
          <button
            type="button"
            onClick={() => setScaled(false)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
              !scaled ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Unskaliert (€ dominiert)
          </button>
          <button
            type="button"
            onClick={() => setScaled(true)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
              scaled ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Standardisiert (z-Score)
          </button>
        </div>
      </div>

      <p className="text-sm text-slate-600 dark:text-slate-300">
        Neuer Anfragepunkt: <strong>Alter 40 Jahre, Gehalt 50.000 €</strong>. Trainings-Streuung: σ_Alter = 10 Jahre, σ_Gehalt = 10.000 €.
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        {candidates.map((c, idx) => (
          <motion.div
            key={c.id}
            layout
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            className={`rounded-2xl border p-4 ${
              idx === 0
                ? 'bg-sky-500/12 border-sky-500/40'
                : 'glass-subtle'
            }`}
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-sky-600 dark:text-sky-400">
                {idx === 0 ? 'Rang 1 · Nächster Nachbar (1-NN)' : 'Rang 2'}
              </span>
              <span className="font-mono font-semibold tabular-nums">
                Distanz {fmt(c.dist, 2)}
              </span>
            </div>
            <div className="text-base font-semibold text-slate-900 dark:text-white mt-1">
              {c.id} · {c.label}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Alter {c.age} Jahre · Gehalt {fmt(c.salary, 0)} €
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

const REG_ACTUAL = [10, 14, 18];

// --- 6. DQR 5 Regression Errors ---
export function RegressionErrorLab() {
  const [pred0, setPred0] = useState(12);
  const [pred1, setPred1] = useState(14);
  const [pred2, setPred2] = useState(17);

  const stats = useMemo(() => regressionMetrics(REG_ACTUAL, [pred0, pred1, pred2]), [pred0, pred1, pred2]);

  return (
    <section className="glass-panel rounded-3xl p-5 sm:p-7 space-y-5">
      <div>
        <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
          DQR 5 · D5-04 · Regressionsbewertung
        </p>
        <h3 className="text-xl font-semibold text-slate-900 dark:text-white mt-0.5">
          MAE, MSE, RMSE & R² im direkten Vergleich
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Istwerte y = [10, 14, 18] (Mittelwert ȳ = 14, Basislinien-SST = 32). Verschiebe die Vorhersagen:
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: 'ŷ₁ (Ist 10)', val: pred0, set: setPred0 },
          { label: 'ŷ₂ (Ist 14)', val: pred1, set: setPred1 },
          { label: 'ŷ₃ (Ist 18)', val: pred2, set: setPred2 },
        ].map((item, i) => (
          <div key={item.label} className="glass-subtle rounded-2xl p-3.5">
            <div className="flex justify-between text-xs mb-1">
              <span>{item.label}</span>
              <span className="font-mono font-semibold tabular-nums">
                {item.val} (e = {fmt(stats.residuals[i], 1)})
              </span>
            </div>
            <input
              type="range"
              min={4}
              max={24}
              step={1}
              value={item.val}
              onChange={(e) => item.set(Number(e.target.value))}
              className="w-full"
            />
          </div>
        ))}
      </div>

      <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
        <div className="glass-subtle rounded-2xl p-3.5">
          <div className="text-xs text-slate-500">MAE</div>
          <div className="text-lg font-bold font-mono tabular-nums">{fmt(stats.mae, 2)}</div>
        </div>
        <div className="glass-subtle rounded-2xl p-3.5">
          <div className="text-xs text-slate-500">MSE</div>
          <div className="text-lg font-bold font-mono tabular-nums">{fmt(stats.mse, 2)}</div>
        </div>
        <div className="glass-subtle rounded-2xl p-3.5">
          <div className="text-xs text-slate-500">RMSE</div>
          <div className="text-lg font-bold font-mono tabular-nums">{fmt(stats.rmse, 2)}</div>
        </div>
        <div className={`rounded-2xl p-3.5 border ${(stats.r2 ?? 0) < 0 ? 'bg-rose-500/12 border-rose-500/35' : 'bg-sky-500/12 border-sky-500/30'}`}>
          <div className="text-xs text-slate-600 dark:text-slate-300">Bestimmtheitsmaß R²</div>
          <div className="text-lg font-bold font-mono tabular-nums">{fmt(stats.r2, 4)}</div>
        </div>
      </div>
      {(stats.r2 ?? 0) < 0 && (
        <p className="text-xs text-rose-600 dark:text-rose-400">
          Negatives R²! Dein Modell macht größere quadratische Fehler als die einfache Mittelwert-Vorhersage ȳ = 14.
        </p>
      )}
    </section>
  );
}

// --- 7. DQR 5 Compact Workbench: PCA, CNN & Time-Series Drift ---
export function PcaCnnTsLab() {
  const [ev1, setEv1] = useState(6);
  const [ev2, setEv2] = useState(3);
  const [ev3, setEv3] = useState(1);

  const [nIn, setNIn] = useState(28);
  const [kernel, setKernel] = useState(3);
  const [padding, setPadding] = useState(1);
  const [stride, setStride] = useState(2);
  const [samples, setSamples] = useState(103);
  const [batchSize, setBatchSize] = useState(16);

  const pca2 = pcaExplainedVariance([ev1, ev2, ev3], 2);
  const cnnOut = cnnOutputSize(nIn, kernel, padding, stride, 1);
  const batches = batchBreakdown(samples, batchSize, false);
  const ts = timeSeriesForecast([20, 23, 27, 30]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
        <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
          D5-03 · PCA erklärte Varianz
        </p>
        <h4 className="text-lg font-semibold text-slate-900 dark:text-white">
          Eigenwerte [λ₁, λ₂, λ₃]
        </h4>
        <div className="grid grid-cols-3 gap-3">
          {[
            { l: 'λ₁', v: ev1, s: setEv1 },
            { l: 'λ₂', v: ev2, s: setEv2 },
            { l: 'λ₃', v: ev3, s: setEv3 },
          ].map((e) => (
            <label key={e.l} className="text-xs space-y-1">
              <span>{e.l} = <strong className="font-mono">{e.v}</strong></span>
              <input type="range" min={0} max={12} step={1} value={e.v} onChange={(ev) => e.s(Number(ev.target.value))} className="w-full" />
            </label>
          ))}
        </div>
        <div className="glass-subtle rounded-2xl p-3.5 flex items-center justify-between">
          <span className="text-xs text-slate-600 dark:text-slate-300">Erste 2 Komponenten (λ₁ + λ₂) / Σλ</span>
          <span className="text-xl font-bold font-mono tabular-nums text-sky-600 dark:text-sky-400">
            {pct(pca2, 1)}
          </span>
        </div>
      </section>

      <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
        <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
          D5-06 · CNN-Ausgabe & Batches
        </p>
        <h4 className="text-lg font-semibold text-slate-900 dark:text-white">
          Faltung & Trainings-Batches
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
          <label className="space-y-1">
            <span>Eingabe N</span>
            <input type="number" min={4} max={256} value={nIn} onChange={(e) => setNIn(Math.max(4, Number(e.target.value) || 4))} className="w-full rounded-xl bg-white/75 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 font-mono" />
          </label>
          <label className="space-y-1">
            <span>Kernel K</span>
            <input type="number" min={1} max={11} value={kernel} onChange={(e) => setKernel(Math.max(1, Number(e.target.value) || 1))} className="w-full rounded-xl bg-white/75 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 font-mono" />
          </label>
          <label className="space-y-1">
            <span>Padding P</span>
            <input type="number" min={0} max={6} value={padding} onChange={(e) => setPadding(Math.max(0, Number(e.target.value) || 0))} className="w-full rounded-xl bg-white/75 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 font-mono" />
          </label>
          <label className="space-y-1">
            <span>Stride S</span>
            <input type="number" min={1} max={8} value={stride} onChange={(e) => setStride(Math.max(1, Number(e.target.value) || 1))} className="w-full rounded-xl bg-white/75 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 font-mono" />
          </label>
          <label className="space-y-1">
            <span>Beispiele</span>
            <input type="number" min={1} max={10000} value={samples} onChange={(e) => setSamples(Math.max(1, Number(e.target.value) || 1))} className="w-full rounded-xl bg-white/75 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 font-mono" />
          </label>
          <label className="space-y-1">
            <span>Batchgröße</span>
            <input type="number" min={1} max={512} value={batchSize} onChange={(e) => setBatchSize(Math.max(1, Number(e.target.value) || 1))} className="w-full rounded-xl bg-white/75 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 font-mono" />
          </label>
        </div>
        <div className="glass-subtle rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <span>Ausgabe: <strong>{cnnOut ? `${cnnOut} × ${cnnOut}` : 'ungültig'}</strong></span>
          <span><strong>{batches.batches} Batches</strong> (letzter: {batches.lastBatchSize})</span>
        </div>
      </section>

      <section className="glass-panel rounded-3xl p-5 sm:p-6 lg:col-span-2">
        <div className="text-xs font-medium text-sky-700 dark:text-sky-400">
          D5-05 · Zeitreihen-Basislinie (Kursprobe [20, 23, 27, 30])
        </div>
        <p className="text-sm text-slate-700 dark:text-slate-300 mt-1">
          Differenzen Δy = [{ts.diffs.join(', ')}] · Naiv = <strong>{ts.naiveNext}</strong> · Drift-Prognose ={' '}
          <strong>{fmt(ts.driftNext, 2)}</strong>. Immer zeitlich vorwärts validieren!
        </p>
      </section>
    </div>
  );
}

// --- 8. DQR 5 New Lab: Boxplot (Tukey Fences & Whiskers) + BatchNorm1d ---
export function BoxplotBatchNormLab() {
  // Boxplot interactive 9-value series where learner moves the 9th value across the upper Tukey fence!
  const [maxPoint, setMaxPoint] = useState(38);
  const [q3Shift, setQ3Shift] = useState(0);

  const series = useMemo(
    () => [10, 12, 14, 15, 16, 18, 20 + q3Shift, 22 + q3Shift, maxPoint],
    [maxPoint, q3Shift]
  );
  const dist = useMemo(() => distribution(series), [series]);

  // BatchNorm1d interactive 4-sample column
  const [zVals, setZVals] = useState<[number, number, number, number]>([2, 8, 8, 10]);
  const [gamma, setGamma] = useState(2);
  const [beta, setBeta] = useState(1);
  const [hiddenH, setHiddenH] = useState(64);

  const bn = useMemo(() => batchNorm1d(zVals, gamma, beta, 0), [zVals, gamma, beta]);

  const minAxis = Math.min(0, dist.fences[0] - 2);
  const maxAxis = Math.max(46, maxPoint + 4, dist.fences[1] + 4);
  const toX = (val: number) => 28 + ((val - minAxis) / (maxAxis - minAxis)) * 344;

  return (
    <div className="space-y-6">
      {/* Boxplot & Tukey Fences */}
      <section className="glass-panel rounded-3xl p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
              DQR 5 · DQR5_Material (boxplot_regeln_und_musteraufgaben.md)
            </p>
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white mt-0.5">
              Boxplot, Tukey-Zäune & die Whisker-Prüfungsregel
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Verschiebe den höchsten Messwert über den gestrichelten Zaun Gₒ und sieh, warum der
              Whisker beim letzten regulären Wert stehen bleibt.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
            n = {series.length} Werte
          </span>
        </div>

        <div className="rounded-2xl bg-slate-50/85 dark:bg-slate-900/55 border border-slate-200/75 dark:border-slate-800 px-4 py-3">
          <svg viewBox="0 0 400 132" className="w-full max-w-2xl mx-auto h-auto max-h-44" role="img" aria-label="Boxplot mit Tukey-Zäunen">
            {/* Baseline axis */}
            <line x1="28" y1="104" x2="372" y2="104" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1" />
            {/* Tukey fences (dashed amber) */}
            <line
              x1={toX(dist.fences[0])}
              y1="24"
              x2={toX(dist.fences[0])}
              y2="98"
              className="stroke-amber-500"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            <line
              x1={toX(dist.fences[1])}
              y1="24"
              x2={toX(dist.fences[1])}
              y2="98"
              className="stroke-amber-500"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            {/* Whiskers */}
            <line
              x1={toX(dist.whiskers[0])}
              y1="62"
              x2={toX(dist.q1)}
              y2="62"
              className="stroke-slate-700 dark:stroke-slate-300"
              strokeWidth="2"
            />
            <line
              x1={toX(dist.q3)}
              y1="62"
              x2={toX(dist.whiskers[1])}
              y2="62"
              className="stroke-slate-700 dark:stroke-slate-300"
              strokeWidth="2"
            />
            {/* Whisker caps */}
            <line x1={toX(dist.whiskers[0])} y1="48" x2={toX(dist.whiskers[0])} y2="76" className="stroke-slate-700 dark:stroke-slate-300" strokeWidth="2" />
            <line x1={toX(dist.whiskers[1])} y1="48" x2={toX(dist.whiskers[1])} y2="76" className="stroke-slate-700 dark:stroke-slate-300" strokeWidth="2" />

            {/* Box Q1 -> Q3 */}
            <rect
              x={toX(dist.q1)}
              y="38"
              width={Math.max(4, toX(dist.q3) - toX(dist.q1))}
              height="48"
              rx="6"
              className="fill-sky-500/22 stroke-sky-600 dark:stroke-sky-400"
              strokeWidth="2"
            />
            {/* Median Q2 */}
            <line x1={toX(dist.q2)} y1="38" x2={toX(dist.q2)} y2="86" className="stroke-sky-700 dark:stroke-sky-300" strokeWidth="3" />

            {/* Outliers */}
            {dist.outliers.map((outVal, i) => (
              <circle
                key={`${outVal}-${i}`}
                cx={toX(outVal)}
                cy="62"
                r="5.5"
                className="fill-rose-500 stroke-white dark:stroke-slate-900"
                strokeWidth="2"
              />
            ))}

            {/* Labels */}
            <text x={toX(dist.fences[1]) - 18} y="18" className="fill-amber-600 dark:fill-amber-400 text-[10px] font-mono">
              Gₒ={fmt(dist.fences[1], 1)}
            </text>
            <text x={toX(dist.whiskers[1]) - 14} y="120" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">
              Wₒ={fmt(dist.whiskers[1], 1)}
            </text>
            <text x={toX(dist.q2) - 10} y="120" className="fill-sky-700 dark:fill-sky-400 text-[10px] font-mono">
              Q₂={fmt(dist.q2, 1)}
            </text>
          </svg>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-600 dark:text-slate-300">9. Messwert (Ausreißer-Test)</span>
              <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                {maxPoint} {maxPoint > dist.fences[1] ? '(Ausreißer!)' : '(innerhalb Zaun)'}
              </span>
            </div>
            <input
              type="range"
              min={22}
              max={48}
              step={1}
              value={maxPoint}
              onChange={(e) => setMaxPoint(Number(e.target.value))}
              className="w-full"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-600 dark:text-slate-300">Obere Streuung verschieben</span>
              <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                +{q3Shift}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={6}
              step={1}
              value={q3Shift}
              onChange={(e) => setQ3Shift(Number(e.target.value))}
              className="w-full"
            />
          </div>
        </div>

        <div className="grid gap-3 grid-cols-2 sm:grid-cols-5 text-xs">
          <div className="rounded-2xl bg-slate-900/4 dark:bg-white/5 p-3">
            <div className="text-slate-500 dark:text-slate-400">Q₁ / Q₂ / Q₃</div>
            <div className="font-mono font-semibold text-sm text-slate-900 dark:text-white mt-0.5 tabular-nums">
              {fmt(dist.q1, 1)} · {fmt(dist.q2, 1)} · {fmt(dist.q3, 1)}
            </div>
          </div>
          <div className="rounded-2xl bg-slate-900/4 dark:bg-white/5 p-3">
            <div className="text-slate-500 dark:text-slate-400">IQR = Q₃ − Q₁</div>
            <div className="font-mono font-semibold text-sm text-slate-900 dark:text-white mt-0.5 tabular-nums">
              {fmt(dist.iqr, 1)}
            </div>
          </div>
          <div className="rounded-2xl bg-amber-500/10 border border-amber-500/25 p-3">
            <div className="text-amber-700 dark:text-amber-300">Oberer Zaun Gₒ</div>
            <div className="font-mono font-semibold text-sm text-slate-900 dark:text-white mt-0.5 tabular-nums">
              {fmt(dist.fences[1], 1)}
            </div>
          </div>
          <div className="rounded-2xl bg-sky-500/10 border border-sky-500/25 p-3">
            <div className="text-sky-700 dark:text-sky-300">Whisker-Ende</div>
            <div className="font-mono font-semibold text-sm text-slate-900 dark:text-white mt-0.5 tabular-nums">
              [{fmt(dist.whiskers[0], 1)}; {fmt(dist.whiskers[1], 1)}]
            </div>
          </div>
          <div className="rounded-2xl bg-rose-500/10 border border-rose-500/25 p-3">
            <div className="text-rose-700 dark:text-rose-300">Ausreißer</div>
            <div className="font-mono font-semibold text-sm text-slate-900 dark:text-white mt-0.5 tabular-nums">
              {dist.outliers.length ? dist.outliers.join(', ') : 'keine'}
            </div>
          </div>
        </div>
      </section>

      {/* Batch Normalization 1D */}
      <section className="glass-panel rounded-3xl p-5 sm:p-7 space-y-5">
        <div>
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
            DQR 5 · DQR5_Material (merkzettel_batch_normalization.md)
          </p>
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white mt-0.5">
            Batch Normalization 1D · 4-Schritt-Rechner & Parameterzahl
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Reihenfolge: Linear → BatchNorm → ReLU. Normalisiert wird spaltenweise über den Mini-Batch.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          {([0, 1, 2, 3] as const).map((idx) => (
            <label key={idx} className="text-xs space-y-1">
              <span className="text-slate-600 dark:text-slate-300">
                Sample {idx + 1} (z_{idx + 1})
              </span>
              <input
                type="number"
                value={zVals[idx]}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setZVals((prev) => {
                    const next: [number, number, number, number] = [...prev];
                    next[idx] = Number.isFinite(v) ? v : 0;
                    return next;
                  });
                }}
                className="w-full rounded-xl bg-white/80 dark:bg-slate-900/75 border border-slate-200 dark:border-slate-700 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
              />
            </label>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-600 dark:text-slate-300">Skalierung γ</span>
              <span className="font-mono font-semibold tabular-nums">{fmt(gamma, 1)}</span>
            </div>
            <input type="range" min={0.5} max={4} step={0.5} value={gamma} onChange={(e) => setGamma(Number(e.target.value))} className="w-full" />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-600 dark:text-slate-300">Verschiebung β</span>
              <span className="font-mono font-semibold tabular-nums">{fmt(beta, 1)}</span>
            </div>
            <input type="range" min={-3} max={3} step={0.5} value={beta} onChange={(e) => setBeta(Number(e.target.value))} className="w-full" />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-600 dark:text-slate-300">Schichtbreite H (Neuronen)</span>
              <span className="font-mono font-semibold tabular-nums text-sky-700 dark:text-sky-400">
                {hiddenH} → {2 * hiddenH} Params
              </span>
            </div>
            <input type="range" min={8} max={256} step={8} value={hiddenH} onChange={(e) => setHiddenH(Number(e.target.value))} className="w-full" />
          </div>
        </div>

        {bn ? (
          <div className="grid gap-3 sm:grid-cols-4 text-xs">
            <div className="rounded-2xl bg-slate-900/4 dark:bg-white/5 p-3.5">
              <div className="text-slate-500 dark:text-slate-400">1. Mittelwert μ_B</div>
              <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                {fmt(bn.mean, 2)}
              </div>
            </div>
            <div className="rounded-2xl bg-slate-900/4 dark:bg-white/5 p-3.5">
              <div className="text-slate-500 dark:text-slate-400">2. Varianz σ_B² (σ)</div>
              <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                {fmt(bn.variance, 2)} ({fmt(bn.std, 2)})
              </div>
            </div>
            <div className="rounded-2xl bg-slate-900/4 dark:bg-white/5 p-3.5">
              <div className="text-slate-500 dark:text-slate-400">3. Normalisiert ẑ</div>
              <div className="font-mono font-semibold text-slate-900 dark:text-white mt-1 tabular-nums">
                [{bn.normalized.map((v) => fmt(v, 2)).join('; ')}]
              </div>
            </div>
            <div className="rounded-2xl bg-sky-500/12 border border-sky-500/30 p-3.5">
              <div className="text-sky-700 dark:text-sky-300">4. Ausgabe y = γ·ẑ + β</div>
              <div className="font-mono font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                [{bn.output.map((v) => fmt(v, 2)).join('; ')}]
              </div>
            </div>
          </div>
        ) : (
          <p className="text-xs text-amber-700 dark:text-amber-400">
            Alle 4 Werte sind identisch (Varianz = 0) — in PyTorch schützt ε = 10⁻⁵ vor Division durch null.
          </p>
        )}
      </section>
    </div>
  );
}
