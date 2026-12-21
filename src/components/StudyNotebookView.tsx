import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Layers,
  Lightbulb,
  Printer,
  Sparkles,
} from 'lucide-react';
import { ALL_STUDY_NOTES, type StudyNote } from '../data/studyNotesAndFlashcards';
import { STAGE_SHORT } from '../data/catalog';
import { normalizeGerman } from '../lib/search';
import { SPRING_BOUNCY, SPRING_SNAPPY } from '../lib/motion';
import type { DqrStage } from '../types/learning';

interface StudyNotebookViewProps {
  stage: 'alle' | DqrStage;
  filter: string;
  onNavigate: (route: string) => void;
}

export function StudyNotebookView({ stage, filter, onNavigate }: StudyNotebookViewProps) {
  const normFilter = normalizeGerman(filter);
  const visibleNotes = useMemo(
    () =>
      ALL_STUDY_NOTES.filter((note) => {
        if (stage !== 'alle' && note.stage !== stage) return false;
        if (!normFilter) return true;
        return normalizeGerman(
          `${note.title} ${note.merksatz} ${note.stichpunkte.join(' ')} ${note.pruefungstipp} ${note.stolperfalle} ${note.fachbegriffe.join(' ')} ${note.sourceId}`
        ).includes(normFilter);
      }),
    [stage, normFilter]
  );

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const activeNote: StudyNote | null = useMemo(() => {
    if (visibleNotes.length === 0) return null;
    if (selectedId) {
      const found = visibleNotes.find((n) => n.id === selectedId);
      if (found) return found;
    }
    return visibleNotes[0];
  }, [visibleNotes, selectedId]);

  if (visibleNotes.length === 0) {
    return (
      <div className="glass-panel rounded-3xl p-8 text-center space-y-2" role="status">
        <p className="text-sm font-medium text-slate-900 dark:text-white">
          Kein Hefteintrag passt zu „{filter}“{stage !== 'alle' ? ` (${STAGE_SHORT[stage]})` : ''}.
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Entferne den Filter oder wechsle die DQR-Stufe.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-12 items-start">
      {/* Sidebar: Clean Apple Notes list */}
      <aside className="lg:col-span-4 no-print">
        <div className="glass-panel rounded-3xl p-2.5 max-h-[68vh] overflow-y-auto space-y-1">
          {visibleNotes.map((note) => {
            const active = activeNote?.id === note.id;
            return (
              <motion.button
                key={note.id}
                type="button"
                whileTap={{ scale: 0.985 }}
                transition={SPRING_SNAPPY}
                onClick={() => setSelectedId(note.id)}
                className={`w-full text-left rounded-2xl px-3.5 py-2.5 transition-colors ${
                  active
                    ? 'bg-sky-500/12 text-slate-950 dark:text-white'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-900/5 dark:hover:bg-white/5'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="font-medium">
                    {STAGE_SHORT[note.stage]} · {note.sourceId}
                  </span>
                  {active && (
                    <span className="h-1.5 w-1.5 rounded-full bg-sky-500 shrink-0" />
                  )}
                </div>
                <div className="text-[13px] font-semibold leading-snug mt-0.5 line-clamp-1">
                  {note.title}
                </div>
              </motion.button>
            );
          })}
        </div>
      </aside>

      {/* Main Sheet: Calm school-notebook Hefteintrag */}
      {activeNote && (
        <motion.article
          key={activeNote.id}
          initial={{ opacity: 0, y: 10, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={SPRING_BOUNCY}
          className="lg:col-span-8 notebook-sheet rounded-3xl p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200/70 dark:border-white/10 pb-5">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center rounded-full px-2.5 py-0.5 bg-slate-900/6 dark:bg-white/10 text-slate-700 dark:text-slate-200">
                  {STAGE_SHORT[activeNote.stage]}
                </span>
                <span>{activeNote.sourceId}</span>
                <span>·</span>
                <span>{activeNote.ihkArea}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
                {activeNote.title}
              </h2>
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_SNAPPY}
              onClick={() => window.print()}
              className="no-print inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium glass-subtle text-slate-700 dark:text-slate-200 hover:bg-slate-900/8 dark:hover:bg-white/12 transition-colors shrink-0"
            >
              <Printer className="w-3.5 h-3.5" />
              Drucken / PDF
            </motion.button>
          </div>

          {/* Merksatz */}
          <section className="rounded-2xl p-4 sm:p-5 bg-sky-500/8 dark:bg-sky-500/12 border border-sky-500/20 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-300">
              <Sparkles className="w-3.5 h-3.5" />
              Merksatz
            </div>
            <p className="text-[15px] font-medium leading-relaxed text-slate-900 dark:text-white">
              {activeNote.merksatz}
            </p>
          </section>

          {/* Stichpunkte */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Das Wichtigste in Stichpunkten
            </h3>
            <ul className="space-y-2.5">
              {activeNote.stichpunkte.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200"
                >
                  <span className="mt-2 h-1.5 w-1.5 rounded-full bg-sky-500 shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Kernformel */}
          {activeNote.formel && (
            <section className="formula-box rounded-2xl p-4 space-y-1 overflow-x-auto">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Kernformel
              </div>
              <div className="font-mono text-sm sm:text-[15px] font-semibold text-slate-900 dark:text-white break-words">
                {activeNote.formel}
              </div>
              {activeNote.formelSymbole && (
                <div className="text-xs text-slate-600 dark:text-slate-400 pt-0.5">
                  {activeNote.formelSymbole}
                </div>
              )}
            </section>
          )}

          {/* Stolperfalle + Prüfungstipp */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl p-4 bg-amber-500/8 dark:bg-amber-500/12 border border-amber-500/20 space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
                <AlertTriangle className="w-3.5 h-3.5" />
                Stolperfalle
              </div>
              <p className="text-xs sm:text-[13px] leading-relaxed text-slate-700 dark:text-slate-200">
                {activeNote.stolperfalle}
              </p>
            </div>

            <div className="rounded-2xl p-4 bg-emerald-500/8 dark:bg-emerald-500/12 border border-emerald-500/20 space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                <Lightbulb className="w-3.5 h-3.5" />
                Prüfungstipp
              </div>
              <p className="text-xs sm:text-[13px] leading-relaxed text-slate-700 dark:text-slate-200">
                {activeNote.pruefungstipp}
              </p>
            </div>
          </div>

          {/* Fachbegriffe */}
          {activeNote.fachbegriffe.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Fachbegriffe
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {activeNote.fachbegriffe.map((term) => (
                  <span
                    key={term}
                    className="rounded-full px-3 py-1 text-xs font-medium bg-slate-900/5 dark:bg-white/8 text-slate-700 dark:text-slate-200"
                  >
                    {term}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="no-print pt-3 border-t border-slate-200/70 dark:border-white/10 flex flex-wrap gap-2.5">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={SPRING_SNAPPY}
              onClick={() => onNavigate(`#/lektion/${activeNote.lessonId}`)}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold bg-[#0071e3] text-white hover:bg-[#0077ed] transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Ganze Lektion öffnen
              <ArrowRight className="w-3.5 h-3.5" />
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={SPRING_SNAPPY}
              onClick={() => onNavigate(`#/wissen?tab=karten&stage=${activeNote.stage}`)}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium glass-subtle text-slate-800 dark:text-slate-200 hover:bg-slate-900/8 dark:hover:bg-white/12 transition-colors"
            >
              <Layers className="w-3.5 h-3.5" />
              Passende Karteikarten
            </motion.button>
          </div>
        </motion.article>
      )}
    </div>
  );
}
