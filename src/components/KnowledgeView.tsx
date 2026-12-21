import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Search } from 'lucide-react';
import { ALL_FORMULAS, ALL_GLOSSARY } from '../data/referenceAndExam';
import { ALL_FLASHCARDS, ALL_STUDY_NOTES } from '../data/studyNotesAndFlashcards';
import { STAGE_SHORT } from '../data/catalog';
import { normalizeGerman } from '../lib/search';
import { wissenHash, type WissenTab } from '../lib/routing';
import { SPRING_SNAPPY } from '../lib/motion';
import type { FlashcardProgress } from '../lib/adaptive';
import type { DqrStage } from '../types/learning';
import { StudyNotebookView } from './StudyNotebookView';
import { FlashcardsView } from './FlashcardsView';

interface KnowledgeViewProps {
  initialTab?: WissenTab;
  initialQuery?: string;
  initialStage?: 'alle' | DqrStage;
  flashcardProgress?: Record<string, FlashcardProgress>;
  onRateFlashcard?: (cardId: string, box: 1 | 2 | 3) => void;
  onNavigate: (route: string) => void;
}

export function KnowledgeView({
  initialTab = 'formeln',
  initialQuery = '',
  initialStage = 'alle',
  flashcardProgress = {},
  onRateFlashcard = () => undefined,
  onNavigate,
}: KnowledgeViewProps) {
  const [tab, setTab] = useState<WissenTab>(initialTab);
  const [stage, setStage] = useState<'alle' | DqrStage>(initialStage);
  const [filter, setFilter] = useState(initialQuery);
  const firstSync = useRef(true);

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
        return normalizeGerman(
          `${f.name} ${f.equation} ${f.symbols} ${f.example} ${f.sourceId ?? ''}`
        ).includes(normFilter);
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

  const placeholderByTab: Record<WissenTab, string> = {
    heft: 'Hefteintrag oder Merksatz filtern…',
    karten: 'Karteikarte filtern…',
    formeln: 'Formel oder Symbol filtern…',
    glossar: 'Fachbegriff filtern…',
  };

  return (
    <div className="space-y-6">
      <header className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
              Wissen & Wiederholung · DQR 5 & DQR 6
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-0.5 text-balance">
              {tab === 'heft'
                ? 'Lernheft & Merksätze'
                : tab === 'karten'
                  ? 'Karteikarten'
                  : tab === 'glossar'
                    ? 'Glossar'
                    : 'Formelsammlung'}
            </h1>
          </div>

          <div role="tablist" aria-label="Stufe filtern" className="inline-flex rounded-full p-1 glass-subtle">
            {(['alle', 'dqr5', 'dqr6'] as const).map((s) => (
              <button
                key={s}
                type="button"
                role="tab"
                aria-selected={stage === s}
                onClick={() => setStage(s)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors ${
                  stage === s
                    ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {s === 'alle' ? 'Alle' : STAGE_SHORT[s]}
              </button>
            ))}
          </div>
        </div>

        {/* Clean 4-Tab Apple Segmented Control */}
        <div className="flex flex-wrap items-center justify-between gap-3 no-print">
          <div
            role="tablist"
            aria-label="Bereich wählen"
            className="inline-flex flex-wrap rounded-full p-1 glass-subtle isolate gap-0.5"
          >
            {(
              [
                { id: 'heft', label: `Lernheft (${ALL_STUDY_NOTES.length})` },
                { id: 'karten', label: `Karteikarten (${ALL_FLASHCARDS.length})` },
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
                className={`relative px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors ${
                  tab === t.id
                    ? 'text-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab === t.id && (
                  <motion.span
                    layoutId="wissenTabPill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-full bg-white dark:bg-zinc-800 shadow-xs z-0"
                  />
                )}
                <span className="relative z-10">{t.label}</span>
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
            <input
              type="search"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder={placeholderByTab[tab]}
              aria-label="Einträge filtern"
              className="w-full rounded-full bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-white/10 pl-10 pr-4 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
        </div>
      </header>

      {tab === 'heft' && (
        <StudyNotebookView stage={stage} filter={filter} onNavigate={onNavigate} />
      )}

      {tab === 'karten' && (
        <FlashcardsView
          stage={stage}
          filter={filter}
          progress={flashcardProgress}
          onRateCard={onRateFlashcard}
          onNavigate={onNavigate}
        />
      )}

      {tab === 'formeln' && visibleFormulas.length === 0 && (
        <p role="status" className="text-sm text-slate-600 dark:text-slate-300 glass-panel rounded-2xl p-5">
          Keine Formel passt zu „{filter}“{stage !== 'alle' ? ` für ${STAGE_SHORT[stage]}` : ''}.
        </p>
      )}

      {tab === 'glossar' && visibleGlossary.length === 0 && (
        <p role="status" className="text-sm text-slate-600 dark:text-slate-300 glass-panel rounded-2xl p-5">
          Kein Begriff passt zu „{filter}“{stage !== 'alle' ? ` für ${STAGE_SHORT[stage]}` : ''}.
        </p>
      )}

      {tab === 'formeln' && visibleFormulas.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {visibleFormulas.map((f) => (
            <div key={f.id} className="glass-panel rounded-3xl p-5 flex flex-col justify-between gap-3">
              <div className="space-y-2.5">
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {STAGE_SHORT[f.stage]} {f.sourceId ? `· ${f.sourceId}` : ''}
                </div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">{f.name}</h2>
                <div className="formula-box rounded-2xl px-4 py-3 font-mono text-xs sm:text-sm font-semibold">
                  {f.equation}
                </div>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{f.symbols}</p>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  Beispiel: {f.example}
                </p>
              </div>
              {f.labId && (
                <button
                  type="button"
                  onClick={() => onNavigate(`#/labor/${f.labId}`)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline self-start pt-1"
                >
                  Im Labor testen <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'glossar' && visibleGlossary.length > 0 && (
        <div className="grid gap-3 md:grid-cols-2">
          {visibleGlossary.map((g) => (
            <div key={g.term} className="glass-panel rounded-2xl p-5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[15px] font-semibold text-slate-900 dark:text-white">{g.term}</h2>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 shrink-0">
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
