import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Search } from 'lucide-react';
import { ALL_FORMULAS, ALL_GLOSSARY } from '../data/referenceAndExam';
import { STAGE_SHORT } from '../data/catalog';
import { normalizeGerman } from '../lib/search';
import { wissenHash } from '../lib/routing';
import type { DqrStage } from '../types/learning';

interface KnowledgeViewProps {
  initialTab?: 'formeln' | 'glossar';
  initialQuery?: string;
  initialStage?: 'alle' | DqrStage;
  onNavigate: (route: string) => void;
}

export function KnowledgeView({
  initialTab = 'formeln',
  initialQuery = '',
  initialStage = 'alle',
  onNavigate,
}: KnowledgeViewProps) {
  const [tab, setTab] = useState<'formeln' | 'glossar'>(initialTab);
  const [stage, setStage] = useState<'alle' | DqrStage>(initialStage);
  const [filter, setFilter] = useState(initialQuery);
  const firstSync = useRef(true);

  // Keep the URL in sync (debounced for typing) so Back/Forward restores the selection.
  useEffect(() => {
    if (firstSync.current) {
      firstSync.current = false;
      return;
    }
    const t = window.setTimeout(() => onNavigate(wissenHash(tab, filter, stage)), 350);
    return () => window.clearTimeout(t);
  }, [tab, stage, filter, onNavigate]);

  useEffect(() => {
    setTab(initialTab);
    setStage(initialStage);
    setFilter(initialQuery);
  }, [initialTab, initialStage, initialQuery]);

  const normFilter = normalizeGerman(filter);

  const visibleFormulas = useMemo(
    () =>
      ALL_FORMULAS.filter((f) => {
        if (stage !== 'alle' && f.stage !== stage) return false;
        if (!normFilter) return true;
        return normalizeGerman(`${f.name} ${f.equation} ${f.symbols} ${f.example} ${f.sourceId ?? ''}`).includes(
          normFilter
        );
      }),
    [stage, normFilter]
  );

  const visibleGlossary = useMemo(
    () =>
      ALL_GLOSSARY.filter((g) => {
        if (stage !== 'alle' && g.stage !== stage) return false;
        if (!normFilter) return true;
        return normalizeGerman(`${g.term} ${g.definition} ${g.sourceId ?? ''}`).includes(normFilter);
      }),
    [stage, normFilter]
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
            Nachschlagewerk · DQR 5 & DQR 6
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-1 text-balance">
            Formelsammlung & Glossar
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div role="tablist" aria-label="Bereich wählen" className="inline-flex rounded-2xl p-1 glass-subtle isolate">
            {(
              [
                { id: 'formeln', label: `Formeln (${ALL_FORMULAS.length})` },
                { id: 'glossar', label: `Glossar (${ALL_GLOSSARY.length})` },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`relative px-3.5 py-1.5 text-xs font-medium rounded-xl transition-colors ${
                  tab === t.id
                    ? 'text-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {tab === t.id && (
                  <motion.span
                    layoutId="wissenTabPill"
                    transition={{ type: 'spring', stiffness: 450, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-white dark:bg-slate-800 shadow-sm z-0"
                  />
                )}
                <span className="relative z-10">{t.label}</span>
              </button>
            ))}
          </div>

          <div role="tablist" aria-label="Stufe filtern" className="inline-flex rounded-2xl p-1 glass-subtle">
            {(['alle', 'dqr5', 'dqr6'] as const).map((s) => (
              <button
                key={s}
                type="button"
                role="tab"
                aria-selected={stage === s}
                onClick={() => setStage(s)}
                className={`px-3 py-1.5 text-xs font-medium rounded-xl transition-colors ${
                  stage === s
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {s === 'alle' ? 'Alle' : STAGE_SHORT[s]}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder={tab === 'formeln' ? 'Formel oder Symbol filtern…' : 'Fachbegriff filtern…'}
          aria-label="Einträge filtern"
          className="w-full rounded-2xl bg-white/80 dark:bg-slate-900/75 border border-slate-200 dark:border-slate-700 pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
        />
      </div>

      {tab === 'formeln' && visibleFormulas.length === 0 && (
        <p role="status" className="text-sm text-slate-600 dark:text-slate-300 glass-panel rounded-2xl p-4">
          Keine Formel passt zu „{filter}“{stage !== 'alle' ? ` für ${STAGE_SHORT[stage]}` : ''}. Prüfe die Schreibweise oder entferne den Filter – die Suche versteht z. B. „Sigmoid“ und „z-Score“.
        </p>
      )}
      {tab === 'glossar' && visibleGlossary.length === 0 && (
        <p role="status" className="text-sm text-slate-600 dark:text-slate-300 glass-panel rounded-2xl p-4">
          Kein Begriff passt zu „{filter}“{stage !== 'alle' ? ` für ${STAGE_SHORT[stage]}` : ''}. Prüfe die Schreibweise oder entferne den Filter.
        </p>
      )}
      {tab === 'formeln' ? (
        <div className="grid gap-4 md:grid-cols-2">
          {visibleFormulas.map((f) => (
            <div key={f.id} className="glass-panel rounded-3xl p-5 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {STAGE_SHORT[f.stage]} {f.sourceId ? `· ${f.sourceId}` : ''}
                </div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">{f.name}</h2>
                <div className="formula-box rounded-xl px-3.5 py-2.5 font-mono text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                  {f.equation}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{f.symbols}</p>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  Beispiel: {f.example}
                </p>
              </div>
              {f.labId && (
                <button
                  type="button"
                  onClick={() => onNavigate(`#/labor/${f.labId}`)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline self-start"
                >
                  Im Labor testen <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {visibleGlossary.map((g) => (
            <div key={g.term} className="glass-panel rounded-2xl p-4 sm:p-5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">{g.term}</h2>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {STAGE_SHORT[g.stage]} {g.sourceId ? `· ${g.sourceId}` : ''}
                </span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {g.definition}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
