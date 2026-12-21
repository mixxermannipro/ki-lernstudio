import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, CheckCircle2, RotateCw, SkipForward, Sparkles } from 'lucide-react';
import { ALL_FLASHCARDS } from '../data/studyNotesAndFlashcards';
import { STAGE_SHORT } from '../data/catalog';
import { normalizeGerman } from '../lib/search';
import { SPRING_BOUNCY, SPRING_SNAPPY } from '../lib/motion';
import type { FlashcardProgress } from '../lib/adaptive';
import type { DqrStage } from '../types/learning';

interface FlashcardsViewProps {
  stage: 'alle' | DqrStage;
  filter: string;
  progress: Record<string, FlashcardProgress>;
  onRateCard: (cardId: string, box: 1 | 2 | 3) => void;
  onNavigate: (route: string) => void;
}

type DeckMode = 'alle' | 'unsicher' | 'top';

export function FlashcardsView({
  stage,
  filter,
  progress,
  onRateCard,
  onNavigate,
}: FlashcardsViewProps) {
  const [deckMode, setDeckMode] = useState<DeckMode>('alle');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const normFilter = normalizeGerman(filter);

  const deck = useMemo(() => {
    return ALL_FLASHCARDS.filter((card) => {
      if (stage !== 'alle' && card.stage !== stage) return false;
      if (deckMode === 'top' && !card.pruefungsrelevant) return false;
      if (deckMode === 'unsicher') {
        const p = progress[card.id];
        if (p && p.box === 3) return false;
      }
      if (!normFilter) return true;
      return normalizeGerman(
        `${card.front} ${card.back} ${card.category} ${card.sourceId ?? ''}`
      ).includes(normFilter);
    });
  }, [stage, deckMode, progress, normFilter]);

  const safeIndex = deck.length > 0 ? index % deck.length : 0;
  const card = deck[safeIndex] ?? null;

  const stats = useMemo(() => {
    let box1 = 0;
    let box2 = 0;
    let box3 = 0;
    for (const c of ALL_FLASHCARDS) {
      const p = progress[c.id];
      if (!p || p.box === 1) box1 += 1;
      else if (p.box === 2) box2 += 1;
      else box3 += 1;
    }
    return { box1, box2, box3, total: ALL_FLASHCARDS.length };
  }, [progress]);

  const handleRate = useCallback(
    (box: 1 | 2 | 3) => {
      if (!card) return;
      onRateCard(card.id, box);
      setFlipped(false);
      setIndex((i) => i + 1);
    },
    [card, onRateCard]
  );

  const handleSkip = useCallback(() => {
    setFlipped(false);
    setIndex((i) => i + 1);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === '1' && flipped) {
        handleRate(1);
      } else if (e.key === '2' && flipped) {
        handleRate(2);
      } else if (e.key === '3' && flipped) {
        handleRate(3);
      } else if (e.key === 'ArrowRight') {
        handleSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [flipped, handleRate, handleSkip]);

  const cardBox = card ? progress[card.id]?.box ?? null : null;

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Mastery Strip + Deck Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full p-1 glass-subtle gap-0.5">
          {(
            [
              { id: 'alle', label: 'Alle Karten' },
              { id: 'top', label: 'Prüfungs-Top' },
              { id: 'unsicher', label: 'Noch unsicher' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setDeckMode(m.id);
                setIndex(0);
                setFlipped(false);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                deckMode === m.id
                  ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-xs tabular-nums">
          <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-300">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            {stats.box1} offen
          </span>
          <span className="inline-flex items-center gap-1.5 text-sky-700 dark:text-sky-300">
            <span className="h-2 w-2 rounded-full bg-sky-500" />
            {stats.box2} in Übung
          </span>
          <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            {stats.box3} sicher
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-1.5 rounded-full bg-slate-200/80 dark:bg-white/10 overflow-hidden flex">
        <div
          className="h-full bg-emerald-500 transition-all duration-300"
          style={{ width: `${(stats.box3 / Math.max(1, stats.total)) * 100}%` }}
        />
        <div
          className="h-full bg-sky-500 transition-all duration-300"
          style={{ width: `${(stats.box2 / Math.max(1, stats.total)) * 100}%` }}
        />
      </div>

      {!card ? (
        <div className="glass-panel rounded-3xl p-10 text-center space-y-3">
          <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            Keine Karten in dieser Auswahl
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Entweder hast du schon alle als „Sicher“ markiert oder dein Suchfilter ist zu eng.
          </p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
            <span>
              Karte {safeIndex + 1} von {deck.length}
            </span>
            <span>
              {cardBox === 3
                ? 'Sicher'
                : cardBox === 2
                  ? 'In Übung'
                  : 'Noch offen'}
            </span>
          </div>

          {/* 3D Flip Card */}
          <div className="flashcard-scene">
            <motion.button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              animate={{ rotateY: flipped ? 180 : 0 }}
              transition={SPRING_BOUNCY}
              className="flashcard-inner w-full min-h-[290px] sm:min-h-[320px] text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-[2rem]"
              aria-label={flipped ? 'Vorderseite zeigen' : 'Antwort aufdecken'}
            >
              {/* Front Face */}
              <div className="flashcard-face glass-panel rounded-[2rem] p-7 sm:p-10 min-h-[290px] sm:min-h-[320px] flex flex-col justify-between gap-6">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full px-2.5 py-0.5 font-medium bg-slate-900/6 dark:bg-white/10 text-slate-700 dark:text-slate-200">
                      {STAGE_SHORT[card.stage]}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 font-medium">
                      {card.category}
                    </span>
                    {card.sourceId && (
                      <span className="text-slate-400 dark:text-slate-500">
                        · {card.sourceId}
                      </span>
                    )}
                  </div>
                  {card.pruefungsrelevant && (
                    <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium bg-sky-500/10 text-sky-700 dark:text-sky-300">
                      <Sparkles className="w-3 h-3" />
                      Prüfungsrelevant
                    </span>
                  )}
                </div>

                <div className="space-y-3 my-auto">
                  <p className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-white leading-snug text-balance">
                    {card.front}
                  </p>
                  {card.hint && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Tipp: {card.hint}
                    </p>
                  )}
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-600 dark:text-sky-400">
                  <RotateCw className="w-3.5 h-3.5" />
                  Klicken oder Leertaste für die Antwort
                </div>
              </div>

              {/* Back Face */}
              <div className="flashcard-face flashcard-back absolute inset-0 liquid-card rounded-[2rem] p-7 sm:p-10 min-h-[290px] sm:min-h-[320px] flex flex-col justify-between gap-6">
                <div className="flex items-center justify-between text-xs text-sky-700 dark:text-sky-300 font-semibold">
                  <span>Antwort</span>
                  <span className="text-slate-400 font-normal">{card.category}</span>
                </div>

                <div className="my-auto">
                  <p className="text-sm sm:text-base leading-relaxed text-slate-900 dark:text-white whitespace-pre-line font-medium">
                    {card.back}
                  </p>
                </div>

                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Wie sicher sitzt das? Bewerte unten mit 1, 2 oder 3.
                </div>
              </div>
            </motion.button>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              {flipped ? (
                <>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    transition={SPRING_SNAPPY}
                    onClick={() => handleRate(1)}
                    className="rounded-full px-4 py-2.5 text-xs font-semibold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30"
                  >
                    1 · Nochmal
                  </motion.button>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    transition={SPRING_SNAPPY}
                    onClick={() => handleRate(2)}
                    className="rounded-full px-4 py-2.5 text-xs font-semibold bg-sky-500/15 text-sky-800 dark:text-sky-300 border border-sky-500/30"
                  >
                    2 · Gut
                  </motion.button>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    transition={SPRING_SNAPPY}
                    onClick={() => handleRate(3)}
                    className="rounded-full px-4 py-2.5 text-xs font-semibold bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30"
                  >
                    3 · Sicher
                  </motion.button>
                </>
              ) : (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  transition={SPRING_SNAPPY}
                  onClick={() => setFlipped(true)}
                  className="rounded-full px-5 py-2.5 text-xs font-semibold bg-[#0071e3] text-white hover:bg-[#0077ed] transition-colors"
                >
                  Antwort zeigen
                </motion.button>
              )}
            </div>

            <div className="flex items-center gap-2">
              {card.lessonId && (
                <button
                  type="button"
                  onClick={() => onNavigate(`#/lektion/${card.lessonId}`)}
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium glass-subtle text-slate-700 dark:text-slate-200 hover:bg-slate-900/8 dark:hover:bg-white/12 transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Zur Lektion
                </button>
              )}
              <button
                type="button"
                onClick={handleSkip}
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium glass-subtle text-slate-700 dark:text-slate-200 hover:bg-slate-900/8 dark:hover:bg-white/12 transition-colors"
              >
                <SkipForward className="w-3.5 h-3.5" />
                Weiter
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
