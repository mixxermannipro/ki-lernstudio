import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDown, ArrowUp, Check, RotateCcw, X } from 'lucide-react';
import {
  faithfulnessScore,
  fmt,
  pct,
  ragRetrievalMetrics,
  twoStageRagLatency,
} from '../../lib/math';

interface RetrievalDoc {
  id: string;
  title: string;
  snippet: string;
  isRelevant: boolean;
}

interface AnswerClaim {
  id: string;
  text: string;
  defaultSupported: boolean;
}

const INITIAL_DOCS: RetrievalDoc[] = [
  {
    id: 'B',
    title: 'Dok B · Allgemeines Versandmerkblatt',
    snippet: 'Enthält Paketlaufzeiten, aber keine Garantiefristen für Ersatzteile.',
    isRelevant: false,
  },
  {
    id: 'C',
    title: 'Dok C · Garantiebedingungen 2026',
    snippet: 'Regelt 24 Monate Gewährleistung für Industriemodule bei sachgemäßer Wartung.',
    isRelevant: true,
  },
  {
    id: 'A',
    title: 'Dok A · Rücksende- & RMA-Leitfaden',
    snippet: 'Beschreibt den 14-tägigen Prüfablauf vor einer Gutschrift.',
    isRelevant: true,
  },
  {
    id: 'D',
    title: 'Dok D · Preisliste Zubehör',
    snippet: 'Listet Ersatzdichtungen ohne Bezug zur Garantiefrage.',
    isRelevant: false,
  },
];

// Gold set has 3 relevant docs: A, C, and F (where F is currently missing from Top-4!)
const GOLD_IDS = ['A', 'C', 'F'];

const INITIAL_CLAIMS: AnswerClaim[] = [
  {
    id: 'cl1',
    text: 'Die Gewährleistung beträgt 24 Monate bei sachgemäßer Wartung.',
    defaultSupported: true,
  },
  {
    id: 'cl2',
    text: 'Vor einer Gutschrift erfolgt ein 14-tägiger RMA-Prüfablauf.',
    defaultSupported: true,
  },
  {
    id: 'cl3',
    text: 'Für die RMA-Freigabe wird die Seriennummer des Moduls benötigt.',
    defaultSupported: true,
  },
  {
    id: 'cl4',
    text: 'Express-Austausch erfolgt kostenlos innerhalb von 6 Stunden.',
    defaultSupported: false,
  },
];

const PREDICTION_OPTIONS = [
  'Precision@4 und Recall@4 bleiben gleich, aber der Reciprocal Rank steigt von 0,50 auf 1,00.',
  'Faithfulness steigt automatisch auf 100 %, sobald der beste Treffer auf Rang 1 steht.',
  'Recall@4 erreicht sofort 100 %, weil das erste Dokument relevant ist.',
];

const TWO_STAGE_CANDIDATES = [
  {
    id: 'R1',
    title: 'Handbuch § 4.2 · Temperaturgrenze Bauteil X',
    snippet: '„Nein: Bauteil X darf nur bis maximal 70 °C betrieben werden; 90 °C führt zum Dichtungsausfall.“',
    biScore: 0.74,
    crossScore: 0.96,
    note: 'Verneinende Antwort — aber genau der gesuchte Fakt (Relevanz ≠ Zustimmung).',
    isAnswer: true,
  },
  {
    id: 'R2',
    title: 'Marketing-Flyer · Bauteil X Produktreihe',
    snippet: '„Bauteil X ist vielseitig im Betrieb einsetzbar und überzeugt bei hohen Temperaturen in der Serie Y.“',
    biScore: 0.83,
    crossScore: 0.31,
    note: 'Hohe Wortähnlichkeit im Bi-Encoder, aber keine Antwort auf die 90-°C-Grenze.',
    isAnswer: false,
  },
  {
    id: 'R3',
    title: 'Prüfprotokoll · Thermotest 90 °C (Sonderbauform Z)',
    snippet: '„Die Sonderbauform Z wurde im Labor kurzzeitig bei 90 °C getestet (gilt nicht für Bauteil X).“',
    biScore: 0.80,
    crossScore: 0.42,
    note: 'Trifft „90 °C“ lexikalisch/semantisch, verwechselt aber Bauteil X mit Bauform Z.',
    isAnswer: false,
  },
];

export function RagEvalLab() {
  const [docs, setDocs] = useState<RetrievalDoc[]>(INITIAL_DOCS);
  const [claimsSupported, setClaimsSupported] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(INITIAL_CLAIMS.map((c) => [c.id, c.defaultSupported]))
  );
  const [prediction, setPrediction] = useState<number | null>(null);

  // Two-Stage Bi-Encoder -> Cross-Encoder Simulator state
  const [rerankerEnabled, setRerankerEnabled] = useState(true);
  const [kCandidates, setKCandidates] = useState(40);
  const [crossMs, setCrossMs] = useState(2);

  const twoStage = useMemo(
    () => twoStageRagLatency(6, 4, rerankerEnabled ? kCandidates : 0, crossMs),
    [rerankerEnabled, kCandidates, crossMs]
  );

  const rankedTwoStage = useMemo(
    () =>
      [...TWO_STAGE_CANDIDATES].sort((a, b) =>
        rerankerEnabled ? b.crossScore - a.crossScore : b.biScore - a.biScore
      ),
    [rerankerEnabled]
  );

  const retrieval = useMemo(
    () => ragRetrievalMetrics(GOLD_IDS, docs.map((d) => d.id)),
    [docs]
  );

  const supportedCount = useMemo(
    () => INITIAL_CLAIMS.filter((c) => claimsSupported[c.id]).length,
    [claimsSupported]
  );
  const faithfulness = useMemo(
    () => faithfulnessScore(supportedCount, INITIAL_CLAIMS.length),
    [supportedCount]
  );

  const moveDoc = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= docs.length) return;
    setDocs((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const toggleClaim = (id: string) => {
    setClaimsSupported((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const reset = () => {
    setDocs(INITIAL_DOCS);
    setClaimsSupported(Object.fromEntries(INITIAL_CLAIMS.map((c) => [c.id, c.defaultSupported])));
  };

  const diagnosis = useMemo(() => {
    const retrievalWeak = (retrieval.recallAtK ?? 0) < 0.8 || retrieval.reciprocalRank < 1;
    const genWeak = (faithfulness ?? 0) < 1;
    if (retrievalWeak && genWeak) {
      return 'Beide Bausteine zeigen Handlungsbedarf: Dok F aus dem Gold-Set fehlt in den Top 4 (Recall@4 < 100 %), und mindestens eine Antwortaussage ist im Kontext unbelegt (Faithfulness < 100 %).';
    }
    if (retrievalWeak) {
      return 'Die Antwortbildung ist vollständig kontexttreu (100 %), aber die Suche verliert noch Ranking oder Vollständigkeit (Dok F fehlt außerhalb der Top 4).';
    }
    if (genWeak) {
      return 'Die Top-Treffer sind gut platziert, aber das Sprachmodell ergänzt unbelegte Aussagen – hier zuerst Prompting, Zitatpflicht oder Prüfregeln schärfen.';
    }
    return 'Beide Stufen wirken hier stark – denk daran: Ein Beleg im gelieferten Kontext garantiert noch keine externe Wahrheit (veraltete Quelle prüfen!).';
  }, [retrieval, faithfulness]);

  return (
    <div className="space-y-6">
      {/* Step 1: Prediction */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
            Schritt 1 · Kurze Vorhersage
          </p>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            DQR 6 · D6-05 · Dozentenstoff
          </span>
        </div>
        <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white mb-3">
          Startzustand: Gold = {'{A, C, F}'}, Top 4 = [B, C, A, D]. Was passiert, wenn du Dok C auf Rang 1 schiebst?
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
              ? 'Treffer! Schiebe Dok C unten mit dem Pfeil nach oben und sieh, warum Retrieval und Faithfulness getrennt bleiben.'
              : 'Teste es direkt unten: Durch Umsortieren ändert sich nur die Rangfolge (Reciprocal Rank) – die Menge der relevanten Treffer in Top 4 (2 von 3) und die Antworttreue bleiben unverändert.'}
          </motion.p>
        )}
      </section>

      {/* Step 2: Dual-Stage Workbench */}
      <section className="glass-panel rounded-3xl p-5 sm:p-7 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
              Schritt 2 · Getrennte Messung von Suche & Antwort
            </p>
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white mt-0.5">
              RAG-Evaluations-Werkbank
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Gold-Set: <span className="font-mono font-semibold">{'{A, C, F}'}</span> (Dok F fehlt aktuell in den Top 4).
            </p>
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

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Left: Retrieval Ranking */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                1. Retrieval · Top-4-Rangliste sortieren
              </h4>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Pfeiltasten / Klick zum Verschieben
              </span>
            </div>

            <div className="space-y-2.5">
              {docs.map((doc, idx) => (
                <motion.div
                  key={doc.id}
                  layout
                  transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                  className={`rounded-2xl border p-3.5 flex items-center justify-between gap-3 ${
                    doc.isRelevant
                      ? 'bg-emerald-500/8 border-emerald-500/35'
                      : 'bg-white/60 dark:bg-slate-900/50 border-slate-200/80 dark:border-slate-700/70'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        Rang {idx + 1}
                      </span>
                      <span>·</span>
                      <span className={doc.isRelevant ? 'text-emerald-600 dark:text-emerald-400 font-medium' : ''}>
                        {doc.isRelevant ? 'im Gold-Set' : 'nicht relevant'}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5 truncate">
                      {doc.title}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-2">
                      {doc.snippet}
                    </p>
                  </div>
                  <div className="flex flex-col gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      aria-label={`${doc.title} nach oben verschieben`}
                      onClick={() => moveDoc(idx, -1)}
                      className="p-1.5 rounded-lg bg-slate-900/5 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:bg-sky-500/15 disabled:opacity-30 transition-colors"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === docs.length - 1}
                      aria-label={`${doc.title} nach unten verschieben`}
                      onClick={() => moveDoc(idx, 1)}
                      className="p-1.5 rounded-lg bg-slate-900/5 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:bg-sky-500/15 disabled:opacity-30 transition-colors"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-1">
              <div className="glass-subtle rounded-2xl p-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Precision@4</div>
                <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  {fmt(retrieval.precisionAtK, 2)}
                </div>
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  {retrieval.hitsInTopK} / {retrieval.k}
                </div>
              </div>
              <div className="glass-subtle rounded-2xl p-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Recall@4</div>
                <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  {fmt(retrieval.recallAtK, 3)}
                </div>
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  {retrieval.hitsInTopK} / {GOLD_IDS.length}
                </div>
              </div>
              <div className="rounded-2xl p-3 bg-sky-500/12 border border-sky-500/30">
                <div className="text-[11px] text-sky-700 dark:text-sky-300">Reciprocal Rank</div>
                <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  {fmt(retrieval.reciprocalRank, 2)}
                </div>
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  1 / Rang {retrieval.firstRelevantRank ?? '–'}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Generation Faithfulness */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                2. Generation · Aussagen gegen Kontext prüfen
              </h4>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Anklicken zum Umschalten
              </span>
            </div>

            <div className="space-y-2.5">
              {INITIAL_CLAIMS.map((claim, idx) => {
                const supported = claimsSupported[claim.id];
                return (
                  <motion.button
                    key={claim.id}
                    type="button"
                    whileTap={{ scale: 0.985 }}
                    onClick={() => toggleClaim(claim.id)}
                    aria-pressed={supported}
                    className={`w-full text-left rounded-2xl border p-3.5 flex items-start gap-3 transition-colors ${
                      supported
                        ? 'bg-emerald-500/8 border-emerald-500/35'
                        : 'bg-rose-500/10 border-rose-500/35'
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                        supported
                          ? 'bg-emerald-500 text-white'
                          : 'bg-rose-500 text-white'
                      }`}
                    >
                      {supported ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Aussage {idx + 1} · {supported ? 'im Kontext belegt' : 'nicht im Kontext belegt'}
                      </div>
                      <div className="text-sm text-slate-900 dark:text-white mt-0.5">
                        {claim.text}
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            <div className="rounded-2xl p-4 bg-violet-500/10 border border-violet-500/25 flex items-center justify-between">
              <div>
                <div className="text-xs text-violet-700 dark:text-violet-300 font-medium">
                  Faithfulness (Antworttreue)
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  {supportedCount} von {INITIAL_CLAIMS.length} überprüfbaren Aussagen im Kontext belegt
                </div>
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {pct(faithfulness, 0)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Step 3: Two-Stage Bi-Encoder -> Cross-Encoder Reranker Simulator */}
      <section className="glass-panel rounded-3xl p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
              Two-Stage Retrieval · Bi-Encoder (Recall) vs. Cross-Encoder (Precision)
            </p>
            <h3 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white mt-0.5">
              Reranker-Effekt & Latenz-Budget vergleichen
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Testfrage: „Darf Bauteil X bei 90 °C betrieben werden?“ — schalte den Cross-Encoder ein oder aus.
            </p>
          </div>
          <button
            type="button"
            aria-pressed={rerankerEnabled}
            onClick={() => setRerankerEnabled((v) => !v)}
            className={`min-h-[42px] rounded-2xl px-4 py-2 text-xs font-semibold transition-colors ${
              rerankerEnabled
                ? 'bg-sky-600 text-white shadow-sm'
                : 'bg-slate-900/6 dark:bg-white/10 text-slate-700 dark:text-slate-200'
            }`}
          >
            {rerankerEnabled ? 'Stufe 2 aktiv: Cross-Encoder Reranker' : 'Nur Stufe 1: Bi-Encoder'}
          </button>
        </div>

        <div className="grid gap-5 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-600 dark:text-slate-300">Kandidaten aus Stufe 1 (Top-k)</span>
                <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                  k = {kCandidates}
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                step={5}
                disabled={!rerankerEnabled}
                value={kCandidates}
                onChange={(e) => setKCandidates(Number(e.target.value))}
                className="w-full disabled:opacity-40"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-600 dark:text-slate-300">Cross-Encoder-Zeit je Paar</span>
                <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                  {fmt(crossMs, 1)} ms
                </span>
              </div>
              <input
                type="range"
                min={0.5}
                max={4}
                step={0.5}
                disabled={!rerankerEnabled}
                value={crossMs}
                onChange={(e) => setCrossMs(Number(e.target.value))}
                className="w-full disabled:opacity-40"
              />
            </div>

            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-700/70 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                <span>Stufe 1 (1 Bi-Encoder-Pass + ANN)</span>
                <span className="font-mono font-semibold tabular-nums">{twoStage.biTotalMs} ms</span>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                <span>Stufe 2 ({rerankerEnabled ? `${kCandidates} Paar-Durchläufe` : 'inaktiv'})</span>
                <span className="font-mono font-semibold tabular-nums">{fmt(twoStage.rerankMs, 1)} ms</span>
              </div>
              <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-900 dark:text-white">
                  Retrieval-Latenz gesamt
                </span>
                <span
                  className={`text-lg font-bold font-mono tabular-nums ${
                    twoStage.totalMs > 150
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  {fmt(twoStage.totalMs, 1)} ms
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {twoStage.totalMs > 150
                  ? 'Überschreitet ein 150-ms-Budget — k reduzieren oder Late Interaction (ColBERT) prüfen.'
                  : 'Liegt innerhalb eines 150-ms-Budgets. Cross-Encoder bleibt ohne Neu-Indexierung tauschbar.'}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-2.5">
            {rankedTwoStage.map((item, idx) => (
              <motion.div
                key={item.id}
                layout
                transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                className={`rounded-2xl border p-3.5 ${
                  item.isAnswer
                    ? 'bg-emerald-500/8 border-emerald-500/40'
                    : 'bg-white/60 dark:bg-slate-900/50 border-slate-200/80 dark:border-slate-700/70'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    Rang {idx + 1} · {item.title}
                  </span>
                  <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400 font-semibold">
                    Score {fmt(rerankerEnabled ? item.crossScore : item.biScore, 2)}
                  </span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 mt-1">{item.snippet}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{item.note}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Step 4: Guided Explanation */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6">
        <p className="text-xs font-medium text-sky-700 dark:text-sky-400 mb-2">
          Schritt 3 · Diagnose & Prüfungsfazit
        </p>
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {diagnosis}
        </p>
      </section>
    </div>
  );
}
