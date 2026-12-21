import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  ClipboardCheck,
  Code2,
  FlaskConical,
  Monitor,
  Moon,
  Search,
  Sigma,
  Sun,
  X,
} from 'lucide-react';
import { SEARCH_DOCUMENTS } from '../data/catalog';
import { KIND_LABELS, searchDocuments, type SearchItemKind } from '../lib/search';
import type { DifficultyLevel, DqrStage, ThemeMode } from '../types/learning';

interface SmartSearchModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (route: string) => void;
  theme: ThemeMode;
  onThemeChange: (mode: ThemeMode) => void;
}

const SUGGESTED_QUERIES = [
  'BatchNorm',
  'Boxplot',
  'Cross-Encoder',
  'Überanpassung',
  'Precision Recall',
  'LoRA',
  'D6-05',
];

function kindIcon(kind: SearchItemKind) {
  switch (kind) {
    case 'lektion':
      return BookOpen;
    case 'aufgabe':
      return Calculator;
    case 'labor':
      return FlaskConical;
    case 'fall':
      return ClipboardCheck;
    case 'formel':
      return Sigma;
    case 'python':
      return Code2;
    default:
      return BookOpen;
  }
}

export function SmartSearchModal({
  open,
  onClose,
  onNavigate,
  theme,
  onThemeChange,
}: SmartSearchModalProps) {
  const [query, setQuery] = useState('');
  const [stage, setStage] = useState<'alle' | DqrStage>('alle');
  const [level, setLevel] = useState<'alle' | DifficultyLevel>('alle');
  const [kind, setKind] = useState<'alle' | SearchItemKind>('alle');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const results = useMemo(
    () => searchDocuments(SEARCH_DOCUMENTS, query, { stage, level, kind }, 24),
    [query, stage, level, kind]
  );

  useEffect(() => {
    if (open) {
      openerRef.current = document.activeElement as HTMLElement | null;
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 40);
    } else if (openerRef.current) {
      openerRef.current.focus();
      openerRef.current = null;
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, stage, level, kind]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        // Focus trap: Tab / Shift+Tab never leave the open dialog.
        const dialog = dialogRef.current;
        if (!dialog) return;
        const focusable = [...dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
        )].filter((el) => !el.closest('.sr-only'));
        if (focusable.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => Math.min(Math.max(results.length - 1, 0), i + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => Math.max(0, i - 1));
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        onNavigate(results[activeIndex].doc.route);
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, results, activeIndex, onNavigate, onClose]);

  const handleSelect = (route: string) => {
    onNavigate(route);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[8vh] px-4 pb-8"
          role="dialog"
          aria-modal="true"
          aria-label="Intelligente Suche"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/35 dark:bg-slate-950/65 backdrop-blur-md"
          />

          {/* Glass Spotlight Card */}
          <motion.div
            ref={dialogRef}
            initial={{ opacity: 0, scale: 0.94, y: -16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="relative w-full max-w-2xl glass-panel rounded-3xl overflow-hidden shadow-2xl border border-white/60 dark:border-white/15"
          >
            {/* Input Bar */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-200/70 dark:border-slate-800">
              <Search className="w-5 h-5 text-sky-500 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                role="searchbox"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Suche Themen, Formeln, Rechenaufgaben, Synonyme (z. B. Überanpassung, D6-05)…"
                aria-label="Suchbegriff eingeben"
                className="w-full bg-transparent text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none border-0"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Suche leeren"
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="text-xs font-mono px-2 py-1 rounded-lg bg-slate-900/5 dark:bg-white/10 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                ESC
              </button>
            </div>

            {/* Filters Row */}
            <div className="flex flex-wrap items-center gap-2 px-5 py-2.5 border-b border-slate-200/60 dark:border-slate-800/80 bg-white/30 dark:bg-slate-900/30 text-xs">
              <select
                aria-label="Stufe filtern"
                value={stage}
                onChange={(e) => setStage(e.target.value as 'alle' | DqrStage)}
                className="rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-slate-800 dark:text-slate-200"
              >
                <option value="alle">Alle Stufen (DQR 5 + 6)</option>
                <option value="dqr5">Nur DQR 5</option>
                <option value="dqr6">Nur DQR 6</option>
              </select>

              <select
                aria-label="Niveau filtern"
                value={level}
                onChange={(e) => setLevel(e.target.value as 'alle' | DifficultyLevel)}
                className="rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-slate-800 dark:text-slate-200"
              >
                <option value="alle">Alle Niveaus</option>
                <option value="anfaenger">Anfänger</option>
                <option value="fortgeschritten">Fortgeschritten</option>
                <option value="profi">Profi</option>
              </select>

              <select
                aria-label="Typ filtern"
                value={kind}
                onChange={(e) => setKind(e.target.value as 'alle' | SearchItemKind)}
                className="rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-slate-800 dark:text-slate-200"
              >
                <option value="alle">Alle Typen</option>
                <option value="lektion">Lektionen</option>
                <option value="aufgabe">Rechenaufgaben</option>
                <option value="labor">Labore</option>
                <option value="fall">Prüfungsfälle</option>
                <option value="formel">Formeln</option>
                <option value="glossar">Glossar</option>
                <option value="python">Python</option>
              </select>

              <span className="ml-auto text-slate-500 dark:text-slate-400 tabular-nums">
                {results.length} Treffer
              </span>
            </div>

            {/* Quick Suggestions when query empty */}
            {!query.trim() && (
              <div className="px-5 py-2.5 border-b border-slate-200/50 dark:border-slate-800/60 flex flex-wrap items-center gap-1.5 text-xs">
                <span className="text-slate-500 dark:text-slate-400 mr-1">Schnellsuche:</span>
                {SUGGESTED_QUERIES.map((sq) => (
                  <button
                    key={sq}
                    type="button"
                    onClick={() => setQuery(sq)}
                    className="px-2.5 py-1 rounded-xl bg-slate-900/5 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:bg-sky-500/15 hover:text-sky-700 dark:hover:text-sky-300 transition-colors"
                  >
                    {sq}
                  </button>
                ))}
              </div>
            )}

            {/* Results List */}
            <div className="max-h-[48vh] overflow-y-auto divide-y divide-slate-200/50 dark:divide-slate-800/60">
              {results.length === 0 ? (
                <div className="px-6 py-10 text-center space-y-2">
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Kein direkter Treffer für „{query}“
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Probiere ein Synonym (z. B. „Verwechslungsmatrix“, „Skalieren“, „Treue“) oder setze die Filter zurück.
                  </p>
                </div>
              ) : (
                results.map((res, idx) => {
                  const Icon = kindIcon(res.doc.kind);
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={res.doc.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => handleSelect(res.doc.route)}
                      className={`w-full text-left px-5 py-3 flex items-center gap-3.5 transition-colors ${
                        isActive
                          ? 'bg-sky-500/12 dark:bg-sky-500/20'
                          : 'hover:bg-slate-900/4 dark:hover:bg-white/5'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-xl bg-slate-900/5 dark:bg-white/10 flex items-center justify-center shrink-0 text-sky-600 dark:text-sky-400">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {res.doc.title}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {KIND_LABELS[res.doc.kind]} · {res.doc.subtitle}
                        </div>
                      </div>
                      <ArrowRight
                        className={`w-4 h-4 shrink-0 transition-transform ${
                          isActive ? 'text-sky-500 translate-x-0.5' : 'text-slate-400'
                        }`}
                      />
                    </button>
                  );
                })
              )}
            </div>

            {/* Footer with Appearance switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-t border-slate-200/70 dark:border-slate-800 bg-white/40 dark:bg-slate-900/50 text-xs text-slate-500 dark:text-slate-400">
              <span>↑↓ Navigieren · ↵ Öffnen · Toleriert Umlaute, Synonyme & Tippfehler</span>
              <div className="inline-flex items-center gap-1 rounded-xl p-0.5 bg-slate-900/6 dark:bg-white/10">
                {(
                  [
                    { id: 'system', label: 'System', Icon: Monitor },
                    { id: 'light', label: 'Hell', Icon: Sun },
                    { id: 'dark', label: 'Dunkel', Icon: Moon },
                  ] as const
                ).map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onThemeChange(id)}
                    aria-pressed={theme === id}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg transition-colors ${
                      theme === id
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-3 h-3" />
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
