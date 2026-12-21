import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Eye, EyeOff, RotateCcw } from 'lucide-react';
import {
  attentionStep,
  crossEntropyTokenLoss,
  fmt,
  pct,
  perplexityFromLoss,
  vitTokenCount,
} from '../../lib/math';

const PREDICTION_OPTIONS = [
  'Schlüssel 2 erhält Gewicht 0, Schlüssel 1 bekommt 100 % und die Ausgabe sinkt von 5 auf 2.',
  'Beide Gewichte bleiben 0,5, weil Softmax immer alle Positionen mittelt.',
  'Die Ausgabe wird 0, weil ein maskierter Wert die ganze Summe löscht.',
];

export function AttentionLab() {
  const [scores, setScores] = useState<[number, number, number]>([2, 2, 1]);
  const [values, setValues] = useState<[number, number, number]>([2, 8, 6]);
  const [masked, setMasked] = useState<[boolean, boolean, boolean]>([false, false, true]);
  const [dk, setDk] = useState(4);
  const [prediction, setPrediction] = useState<number | null>(null);

  // ViT Patch calculator state
  const [imgSize, setImgSize] = useState(32);
  const [patchSize, setPatchSize] = useState(8);
  const [useCls, setUseCls] = useState(true);

  // Next-Token Cross-Entropy Loss state (Arbeitsblatt_B_Loss.md)
  const [tokenProb, setTokenProb] = useState(0.25);

  const att = useMemo(() => attentionStep(scores, dk, values, masked), [scores, dk, values, masked]);
  const vit = useMemo(() => vitTokenCount(imgSize, imgSize, patchSize, useCls), [imgSize, patchSize, useCls]);
  const ceLoss = useMemo(() => crossEntropyTokenLoss(tokenProb), [tokenProb]);
  const perplexity = useMemo(() => (ceLoss !== null ? perplexityFromLoss(ceLoss) : null), [ceLoss]);

  const lossCurvePoints = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 50; i++) {
      const p = 0.03 + (0.97 * i) / 50;
      const loss = -Math.log(p); // max ~3.5
      const sx = 34 + p * 332;
      const sy = 148 - Math.min(3.8, loss) * 34;
      pts.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  const toggleMask = (idx: 0 | 1 | 2) => {
    setMasked((prev) => {
      const next: [boolean, boolean, boolean] = [...prev];
      next[idx] = !next[idx];
      return next;
    });
  };

  const resetToCourseProbe = () => {
    setScores([2, 2, 1]);
    setValues([2, 8, 6]);
    setMasked([false, false, true]);
    setDk(4);
  };

  return (
    <div className="space-y-6">
      {/* Step 1: Prediction */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
            Schritt 1 · Kurze Vorhersage
          </p>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            DQR 6 · D6-03 · Dozentenstoff
          </span>
        </div>
        <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white mb-3">
          Key 1 und Key 2 haben denselben Score (2) und V = [2, 8] (Key 3 ist bereits maskiert). Was passiert, wenn du Key 2 kausal maskierst?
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
              ? 'Genau! Klicke unten bei Key 2 auf „Maskieren“ und beobachte, wie die gesamte Softmax-Masse auf Key 1 wandert.'
              : 'Probiere es direkt unten aus: Maskierte Positionen erhalten vor Softmax −∞, also Gewicht 0. Die übrigen sichtbaren Gewichte werden neu auf 1 normiert.'}
          </motion.p>
        )}
      </section>

      {/* Step 2: Attention Workbench */}
      <section className="glass-panel rounded-3xl p-5 sm:p-7 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
              Schritt 2 · Scaled Dot-Product Attention & Maske
            </p>
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white mt-0.5">
              softmax(mask(QKᵀ / √dₖ)) · V live erkunden
            </h3>
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <span>dₖ =</span>
              <select
                value={dk}
                onChange={(e) => setDk(Number(e.target.value))}
                className="rounded-lg bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 px-2 py-1 font-mono text-xs text-slate-900 dark:text-white"
              >
                <option value={1}>1 (√1 = 1)</option>
                <option value={4}>4 (√4 = 2)</option>
                <option value={16}>16 (√16 = 4)</option>
                <option value={64}>64 (√64 = 8)</option>
              </select>
            </label>
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={resetToCourseProbe}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium bg-slate-900/5 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-900/10 dark:hover:bg-white/15"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Kursbeispiel
            </motion.button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {([0, 1, 2] as const).map((idx) => {
            const isMasked = masked[idx];
            const weight = att.weights[idx];
            return (
              <motion.div
                key={idx}
                layout
                className={`rounded-2xl border p-4 space-y-3 transition-colors ${
                  isMasked
                    ? 'bg-slate-500/8 border-slate-300/60 dark:border-slate-700/60 opacity-75'
                    : 'bg-white/65 dark:bg-slate-900/55 border-sky-500/30'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    Position {idx + 1} (Key {idx + 1})
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleMask(idx)}
                    aria-pressed={isMasked}
                    className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-medium transition-colors ${
                      isMasked
                        ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                        : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    }`}
                  >
                    {isMasked ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {isMasked ? 'Maskiert (−∞)' : 'Sichtbar'}
                  </button>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                    <span>Rohscore Q·Kᵀ</span>
                    <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                      {fmt(scores[idx], 1)} (skaliert {fmt(att.scaledScores[idx], 2)})
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-4}
                    max={8}
                    step={0.5}
                    value={scores[idx]}
                    aria-label={`Rohscore für Position ${idx + 1}`}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setScores((prev) => {
                        const next: [number, number, number] = [...prev];
                        next[idx] = val;
                        return next;
                      });
                    }}
                    className="w-full"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                    <span>Value V{idx + 1}</span>
                    <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                      {fmt(values[idx], 1)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={12}
                    step={1}
                    value={values[idx]}
                    aria-label={`Value für Position ${idx + 1}`}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setValues((prev) => {
                        const next: [number, number, number] = [...prev];
                        next[idx] = val;
                        return next;
                      });
                    }}
                    className="w-full"
                  />
                </div>

                {/* Live Softmax weight bar */}
                <div className="pt-1">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500 dark:text-slate-400">Softmax-Gewicht</span>
                    <span className="font-mono font-semibold text-sky-600 dark:text-sky-400 tabular-nums">
                      {pct(weight, 1)}
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                    <motion.div
                      animate={{ width: `${Math.round(weight * 100)}%` }}
                      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                      className="h-full rounded-full bg-sky-500"
                    />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Output Summary */}
        <div className="rounded-2xl p-4 bg-sky-500/12 border border-sky-500/30 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-sky-700 dark:text-sky-300">
              Gewichtete Attention-Ausgabe Σ (wᵢ · Vᵢ)
            </div>
            <div className="text-xs font-mono text-slate-600 dark:text-slate-300 mt-1 tabular-nums">
              {att.weights.map((w, i) => `${fmt(w, 2)}·${values[i]}`).join(' + ')}
            </div>
          </div>
          <div className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {masked.every(Boolean) ? 'alle maskiert' : fmt(att.output, 3)}
          </div>
        </div>
      </section>

      {/* Bonus: Compact Vision Transformer Patch Calculator */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
              Vision Transformer (ViT) · Patch-Rechner
            </p>
            <h4 className="text-base font-semibold text-slate-900 dark:text-white">
              Wie viele Bild-Tokens entstehen?
            </h4>
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={useCls}
              onChange={(e) => setUseCls(e.target.checked)}
              className="rounded accent-sky-600"
            />
            Mit [CLS]-Token (+1)
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-3 items-center">
          <div>
            <label htmlFor="vit-img" className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
              Bildgröße (quadratisch, px)
            </label>
            <select
              id="vit-img"
              value={imgSize}
              onChange={(e) => setImgSize(Number(e.target.value))}
              className="w-full rounded-xl bg-white/80 dark:bg-slate-900/75 border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm font-mono text-slate-900 dark:text-white"
            >
              <option value={32}>32 × 32</option>
              <option value={64}>64 × 64</option>
              <option value={224}>224 × 224</option>
              <option value={384}>384 × 384</option>
            </select>
          </div>
          <div>
            <label htmlFor="vit-patch" className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
              Patch-Größe (px)
            </label>
            <select
              id="vit-patch"
              value={patchSize}
              onChange={(e) => setPatchSize(Number(e.target.value))}
              className="w-full rounded-xl bg-white/80 dark:bg-slate-900/75 border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm font-mono text-slate-900 dark:text-white"
            >
              <option value={4}>4 × 4</option>
              <option value={8}>8 × 8</option>
              <option value={16}>16 × 16</option>
              <option value={32}>32 × 32</option>
            </select>
          </div>
          <div className="glass-subtle rounded-2xl p-3.5 text-center">
            {vit ? (
              <>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {vit.patches} Patches {useCls ? '+ 1 CLS' : ''}
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  {vit.tokens} Tokens
                </div>
              </>
            ) : (
              <div className="text-xs text-amber-600 dark:text-amber-400">
                {imgSize} ist nicht glatt durch {patchSize} teilbar.
              </div>
            )}
          </div>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 pt-1">
          Merke für DQR 6: Durch √dₖ werden große Skalarprodukte gedämpft, damit Softmax nicht
          zu extrem kippt. Kausale Masken blockieren im Decoder-only-Modell künftige Tokens.
        </p>
      </section>

      {/* Next-Token Cross-Entropy Loss & Perplexity */}
      <section className="glass-panel rounded-3xl p-5 sm:p-7 space-y-4">
        <div>
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
            Next-Token-Training · DQR6_Material (Arbeitsblatt_B_Loss.md)
          </p>
          <h4 className="text-lg font-semibold text-slate-900 dark:text-white mt-0.5">
            Cross-Entropy Loss Lₜ = −ln(p) & Perplexity erkunden
          </h4>
        </div>

        <div className="grid gap-5 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 rounded-2xl bg-slate-50/80 dark:bg-slate-900/50 border border-slate-200/70 dark:border-slate-800 p-4">
            <svg viewBox="0 0 390 170" className="w-full h-auto" role="img" aria-label="Cross-Entropy Loss Kurve">
              <line x1="34" y1="148" x2="366" y2="148" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1" />
              <line x1="34" y1="16" x2="34" y2="148" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1" />
              <polyline fill="none" stroke="currentColor" strokeWidth="2.75" className="text-sky-500" points={lossCurvePoints} />
              {ceLoss !== null && (
                <circle
                  cx={34 + tokenProb * 332}
                  cy={148 - Math.min(3.8, ceLoss) * 34}
                  r="6"
                  className="fill-sky-600 stroke-white dark:stroke-slate-900"
                  strokeWidth="2.5"
                />
              )}
              <text x="38" y="26" className="fill-slate-500 text-[10px] font-mono">L = −ln(p)</text>
              <text x="34" y="164" className="fill-slate-500 text-[10px] font-mono">p = 0,03</text>
              <text x="190" y="164" className="fill-slate-500 text-[10px] font-mono">0,50</text>
              <text x="340" y="164" className="fill-slate-500 text-[10px] font-mono">1,00</text>
            </svg>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-600 dark:text-slate-300">Wahrscheinlichkeit p des wahren Tokens</span>
                <span className="font-mono font-semibold text-sky-700 dark:text-sky-400 tabular-nums">
                  {fmt(tokenProb, 2)} ({pct(tokenProb, 0)})
                </span>
              </div>
              <input
                type="range"
                min={0.03}
                max={0.99}
                step={0.01}
                value={tokenProb}
                onChange={(e) => setTokenProb(Number(e.target.value))}
                aria-label="Wahrscheinlichkeit p des wahren Tokens"
                className="w-full"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl p-3.5 bg-sky-500/10 border border-sky-500/25">
                <div className="text-xs text-slate-600 dark:text-slate-300">Loss Lₜ = −ln(p)</div>
                <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                  {fmt(ceLoss, 3)}
                </div>
              </div>
              <div className="rounded-2xl p-3.5 bg-slate-900/4 dark:bg-white/5 border border-slate-200/70 dark:border-slate-700/70">
                <div className="text-xs text-slate-600 dark:text-slate-300">Perplexity e^L</div>
                <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                  {fmt(perplexity, 2)}
                </div>
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Ziehe p Richtung 0,05: Der Verlust schießt auf ~3,00 hoch, weil falsche Sicherheit hart
              bestraft wird. Bei p = 1,00 fällt der Verlust auf 0.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
