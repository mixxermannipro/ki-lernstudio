import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LAB_CATALOG, STAGE_SHORT } from '../../data/catalog';
import { MetricCostLab } from './MetricCostLab';
import { RagEvalLab } from './RagEvalLab';
import { AttentionLab } from './AttentionLab';
import {
  BoxplotBatchNormLab,
  GiniSplitLab,
  KnnScalerLab,
  LangGraphSimLab,
  LoraAutoencoderLab,
  PcaCnnTsLab,
  RegressionErrorLab,
  SigmoidLab,
} from './ClassicLabs';

interface LabsViewProps {
  activeLabId: string;
  onSelectLab: (labId: string) => void;
}

export function LabsView({ activeLabId, onSelectLab }: LabsViewProps) {
  const [stageFilter, setStageFilter] = useState<'alle' | 'dqr5' | 'dqr6'>('alle');

  const currentLab =
    LAB_CATALOG.find((l) => l.id === activeLabId) ?? LAB_CATALOG[0];

  const visibleLabs = LAB_CATALOG.filter(
    (l) => stageFilter === 'alle' || l.stage === stageFilter
  );

  const renderLab = () => {
    switch (currentLab.id) {
      case 'metrik-kosten':
        return <MetricCostLab />;
      case 'rag-werkbank':
        return <RagEvalLab />;
      case 'attention-werkbank':
        return <AttentionLab />;
      case 'lora-rechner':
        return <LoraAutoencoderLab />;
      case 'langgraph-sim':
        return <LangGraphSimLab />;
      case 'sigmoid':
        return <SigmoidLab />;
      case 'gini':
        return <GiniSplitLab />;
      case 'knn-scaler':
        return <KnnScalerLab />;
      case 'fehler':
        return <RegressionErrorLab />;
      case 'boxplot-batchnorm':
        return <BoxplotBatchNormLab />;
      case 'pca-cnn-ts':
        return <PcaCnnTsLab />;
      default:
        return <MetricCostLab />;
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
            Interaktive Werkbänke · Vorhersage, Experiment & Erklärung
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-balance text-slate-900 dark:text-white mt-1">
            Rechen- & Simulationslabore
          </h1>
        </div>

        {/* Apple-style segmented stage filter */}
        <div
          role="tablist"
          aria-label="Stufe filtern"
          className="inline-flex rounded-2xl p-1 glass-subtle isolate"
        >
          {(
            [
              { id: 'alle', label: `Alle (${LAB_CATALOG.length})` },
              { id: 'dqr5', label: 'DQR 5' },
              { id: 'dqr6', label: 'DQR 6' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={stageFilter === tab.id}
              onClick={() => setStageFilter(tab.id)}
              className={`relative min-h-[38px] px-3.5 py-1.5 text-xs font-medium rounded-xl transition-colors ${
                stageFilter === tab.id
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {stageFilter === tab.id && (
                <motion.span
                  layoutId="labStagePill"
                  transition={{ type: 'spring', stiffness: 450, damping: 30 }}
                  className="absolute inset-0 rounded-xl bg-white dark:bg-slate-800 shadow-sm z-0"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          ))}
        </div>
      </header>

      {/* Lab Selector Grid: Balanced 2 rows (6 + 5) on desktop, zero single-card orphan */}
      <nav aria-label="Labor auswählen" className="grid gap-2 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
        {visibleLabs.map((lab) => {
          const isActive = lab.id === currentLab.id;
          return (
            <motion.button
              key={lab.id}
              type="button"
              whileHover={{ y: -1.5 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 450, damping: 26 }}
              onClick={() => onSelectLab(lab.id)}
              className={`text-left rounded-2xl px-3 py-2.5 border transition-all min-w-0 ${
                isActive
                  ? 'glass-panel border-sky-500/60 ring-1 ring-sky-500/30'
                  : 'glass-subtle border-transparent hover:border-slate-300/80 dark:hover:border-slate-700/80'
              }`}
            >
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {STAGE_SHORT[lab.stage]} · {lab.sourceId}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white mt-0.5 leading-snug truncate">
                {lab.shortTitle}
              </div>
            </motion.button>
          );
        })}
      </nav>

      {/* Active Lab Stage */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentLab.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
        >
          {renderLab()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
