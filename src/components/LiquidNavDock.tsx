import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  clampIndex,
  computeScrubGeometry,
  findNearestTabIndex,
  smoothVelocity,
  stepSpring1D,
  type Spring1DState,
  type SpringConfig,
  type TabRect,
} from '../lib/navScrub';

export interface LiquidNavItem {
  readonly id: string;
  readonly label: string;
  readonly route: string;
  readonly Icon: ComponentType<{ className?: string }>;
}

interface LiquidNavDockProps {
  items: readonly LiquidNavItem[];
  activeId: string;
  onNavigate: (route: string) => void;
  variant: 'desktop' | 'mobile';
  ariaLabel: string;
  hidden?: boolean;
  onScrubbingChange?: (scrubbing: boolean) => void;
}

const SPRING_POS_SETTLE: SpringConfig = {
  stiffness: 450,
  damping: 28,
  mass: 0.72,
  precision: 0.05,
  velocityPrecision: 0.25,
};
const SPRING_POS_SCRUB: SpringConfig = {
  stiffness: 780,
  damping: 38,
  mass: 0.42,
  precision: 0.05,
  velocityPrecision: 0.25,
};
const SPRING_SCALE: SpringConfig = {
  stiffness: 430,
  damping: 25,
  mass: 0.64,
  precision: 0.0005,
  velocityPrecision: 0.002,
};
const SPRING_GLINT: SpringConfig = {
  stiffness: 320,
  damping: 28,
  mass: 1,
  precision: 0.1,
  velocityPrecision: 0.4,
};

interface PillPhysicsState {
  x: Spring1DState;
  width: Spring1DState;
  scaleX: Spring1DState;
  scaleY: Spring1DState;
  glint: Spring1DState;
  targetX: number;
  targetWidth: number;
  targetScaleX: number;
  targetScaleY: number;
  targetGlint: number;
  scrubMode: boolean;
  lastAppliedWidth: number;
}

function makeSpringState(value: number): Spring1DState {
  return { value, velocity: 0, settled: true };
}

export function LiquidNavDock({
  items,
  activeId,
  onNavigate,
  variant,
  ariaLabel,
  hidden = false,
  onScrubbingChange,
}: LiquidNavDockProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const trackRef = useRef<HTMLDivElement | null>(null);
  const pillRef = useRef<HTMLDivElement | null>(null);
  const causticRef = useRef<HTMLDivElement | null>(null);
  const hoverSpotRef = useRef<HTMLDivElement | null>(null);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const rectsRef = useRef<TabRect[]>([]);

  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.id === activeId)
  );

  const [measured, setMeasured] = useState(false);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const [hoveringTrack, setHoveringTrack] = useState(false);

  // Demand-driven 240Hz-substepped spring state (runs at native vsync: 60/120/144/240/360Hz, sleeps at 0% CPU at rest)
  const physicsRef = useRef<PillPhysicsState>({
    x: makeSpringState(0),
    width: makeSpringState(0),
    scaleX: makeSpringState(1),
    scaleY: makeSpringState(1),
    glint: makeSpringState(50),
    targetX: 0,
    targetWidth: 0,
    targetScaleX: 1,
    targetScaleY: 1,
    targetGlint: 50,
    scrubMode: false,
    lastAppliedWidth: -1,
  });

  const rafRef = useRef<{ id: number | null; lastTime: number }>({ id: null, lastTime: 0 });

  const dragStateRef = useRef<{
    pointerId: number | null;
    startClientX: number;
    lastClientX: number;
    lastTime: number;
    velocityX: number;
    movedBeyondTap: boolean;
    liftedByHold: boolean;
    initialIndex: number;
    currentTargetIndex: number;
    holdTimer: number | null;
    handledPointerUpAt: number;
  }>({
    pointerId: null,
    startClientX: 0,
    lastClientX: 0,
    lastTime: 0,
    velocityX: 0,
    movedBeyondTap: false,
    liftedByHold: false,
    initialIndex: activeIndex,
    currentTargetIndex: activeIndex,
    holdTimer: null,
    handledPointerUpAt: 0,
  });

  const applyPillDom = useCallback(() => {
    const pillEl = pillRef.current;
    if (!pillEl) return;
    const p = physicsRef.current;

    // Pure GPU-composited transform (translate3d + scale3d) for 120Hz/240Hz fluidity
    pillEl.style.transform = `translate3d(${p.x.value.toFixed(2)}px, 0, 0) scale3d(${p.scaleX.value.toFixed(4)}, ${p.scaleY.value.toFixed(4)}, 1)`;

    // Only write layout width when it meaningfully changes (0 layout writes during mobile scrubbing!)
    if (Math.abs(p.width.value - p.lastAppliedWidth) > 0.12) {
      p.lastAppliedWidth = p.width.value;
      pillEl.style.width = `${p.width.value.toFixed(2)}px`;
    }

    if (causticRef.current) {
      causticRef.current.style.setProperty('--glint-x', `${p.glint.value.toFixed(1)}%`);
    }
  }, []);

  const stopPhysicsLoop = useCallback(() => {
    if (rafRef.current.id !== null) {
      window.cancelAnimationFrame(rafRef.current.id);
      rafRef.current.id = null;
    }
  }, []);

  const startPhysicsLoop = useCallback(() => {
    if (rafRef.current.id !== null) return;
    rafRef.current.lastTime = performance.now();

    const tick = (now: number) => {
      const dtMs = Math.max(0.5, now - rafRef.current.lastTime);
      rafRef.current.lastTime = now;

      const p = physicsRef.current;
      const posCfg = p.scrubMode ? SPRING_POS_SCRUB : SPRING_POS_SETTLE;

      p.x = stepSpring1D(p.x, p.targetX, dtMs, posCfg);
      p.width = stepSpring1D(p.width, p.targetWidth, dtMs, posCfg);
      p.scaleX = stepSpring1D(p.scaleX, p.targetScaleX, dtMs, SPRING_SCALE);
      p.scaleY = stepSpring1D(p.scaleY, p.targetScaleY, dtMs, SPRING_SCALE);
      p.glint = stepSpring1D(p.glint, p.targetGlint, dtMs, SPRING_GLINT);

      applyPillDom();

      const allSettled =
        p.x.settled && p.width.settled && p.scaleX.settled && p.scaleY.settled && p.glint.settled;

      if (allSettled) {
        rafRef.current.id = null;
      } else {
        rafRef.current.id = window.requestAnimationFrame(tick);
      }
    };

    rafRef.current.id = window.requestAnimationFrame(tick);
  }, [applyPillDom]);

  const setPillTargets = useCallback(
    (
      targets: {
        x: number;
        width: number;
        scaleX: number;
        scaleY: number;
        glint: number;
        scrubMode: boolean;
      },
      instant = false
    ) => {
      const p = physicsRef.current;
      p.targetX = targets.x;
      p.targetWidth = targets.width;
      p.targetScaleX = targets.scaleX;
      p.targetScaleY = targets.scaleY;
      p.targetGlint = targets.glint;
      p.scrubMode = targets.scrubMode;

      if (instant || prefersReducedMotion) {
        stopPhysicsLoop();
        p.x = makeSpringState(targets.x);
        p.width = makeSpringState(targets.width);
        p.scaleX = makeSpringState(targets.scaleX);
        p.scaleY = makeSpringState(targets.scaleY);
        p.glint = makeSpringState(targets.glint);
        applyPillDom();
      } else {
        startPhysicsLoop();
      }
    },
    [applyPillDom, prefersReducedMotion, startPhysicsLoop, stopPhysicsLoop]
  );

  const snapLensToIndex = useCallback(
    (index: number, instant = false) => {
      const rects = rectsRef.current;
      if (rects.length === 0) return;
      const safeIdx = clampIndex(index, rects.length);
      const rect = rects[safeIdx];
      if (!rect || rect.width <= 0) return;

      setPillTargets(
        {
          x: rect.left,
          width: rect.width,
          scaleX: 1,
          scaleY: 1,
          glint: 50,
          scrubMode: false,
        },
        instant
      );
    },
    [setPillTargets]
  );

  const measureTabs = useCallback(
    (instant = false) => {
      const track = trackRef.current;
      if (!track) return;
      const measuredRects: TabRect[] = items.map((_, idx) => {
        const el = buttonRefs.current[idx];
        if (!el) return { left: 0, width: 0 };
        return {
          left: el.offsetLeft,
          width: el.offsetWidth,
        };
      });

      if (measuredRects.some((r) => r.width > 0)) {
        rectsRef.current = measuredRects;
        setMeasured(true);
        if (dragStateRef.current.pointerId === null) {
          snapLensToIndex(activeIndex, instant);
        }
      }
    },
    [activeIndex, items, snapLensToIndex]
  );

  useLayoutEffect(() => {
    measureTabs(!measured);
  }, [measureTabs, measured]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => measureTabs(true));
    ro.observe(track);
    for (const btn of buttonRefs.current) {
      if (btn) ro.observe(btn);
    }
    return () => ro.disconnect();
  }, [measureTabs]);

  // Sync smoothly whenever activeId changes from external navigation (search, links, back/forward)
  useEffect(() => {
    if (dragStateRef.current.pointerId === null && rectsRef.current.length > 0) {
      snapLensToIndex(activeIndex, false);
    }
  }, [activeIndex, snapLensToIndex]);

  useEffect(() => {
    onScrubbingChange?.(isScrubbing);
  }, [isScrubbing, onScrubbingChange]);

  useEffect(() => {
    return () => {
      stopPhysicsLoop();
      if (dragStateRef.current.holdTimer !== null) {
        window.clearTimeout(dragStateRef.current.holdTimer);
      }
    };
  }, [stopPhysicsLoop]);

  const triggerMicroHaptic = useCallback(() => {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(6);
      } catch {
        // Ignore on unsupported platforms
      }
    }
  }, []);

  const applyScrubAtClientX = useCallback(
    (clientX: number, velocityX: number) => {
      const track = trackRef.current;
      const rects = rectsRef.current;
      if (!track || rects.length === 0) return;

      const trackBox = track.getBoundingClientRect();
      const pointerX = clientX - trackBox.left;
      const geo = computeScrubGeometry({
        pointerX,
        rects,
        velocityX,
        reducedMotion: prefersReducedMotion,
      });

      setPillTargets(
        {
          x: geo.pillX,
          width: geo.pillWidth,
          scaleX: geo.scaleX,
          scaleY: geo.scaleY,
          glint: geo.glintPercent,
          scrubMode: true,
        },
        false
      );

      if (geo.targetIndex !== dragStateRef.current.currentTargetIndex) {
        dragStateRef.current.currentTargetIndex = geo.targetIndex;
        setPreviewIndex(geo.targetIndex);
        triggerMicroHaptic();
      }
    },
    [prefersReducedMotion, setPillTargets, triggerMicroHaptic]
  );

  const clearHoldTimer = () => {
    if (dragStateRef.current.holdTimer !== null) {
      window.clearTimeout(dragStateRef.current.holdTimer);
      dragStateRef.current.holdTimer = null;
    }
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    const track = trackRef.current;
    if (!track) return;

    if (rectsRef.current.length === 0 || rectsRef.current.every((r) => r.width === 0)) {
      measureTabs(true);
    }

    const trackBox = track.getBoundingClientRect();
    const pointerX = e.clientX - trackBox.left;
    const pressedIndex = findNearestTabIndex(pointerX, rectsRef.current);

    clearHoldTimer();
    dragStateRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      lastClientX: e.clientX,
      lastTime: e.timeStamp || performance.now(),
      velocityX: 0,
      movedBeyondTap: false,
      liftedByHold: false,
      initialIndex: pressedIndex,
      currentTargetIndex: pressedIndex,
      holdTimer: null,
      handledPointerUpAt: dragStateRef.current.handledPointerUpAt,
    };

    try {
      track.setPointerCapture(e.pointerId);
    } catch {
      // Safe fallback if synthetic pointer event lacks capture
    }

    // Holding briefly lifts the refractive droplet immediately like iOS 26
    dragStateRef.current.holdTimer = window.setTimeout(() => {
      if (dragStateRef.current.pointerId === e.pointerId) {
        dragStateRef.current.liftedByHold = true;
        setIsScrubbing(true);
        setPreviewIndex(dragStateRef.current.currentTargetIndex);
        applyScrubAtClientX(dragStateRef.current.lastClientX, 0);
      }
    }, 105);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    if (track && variant === 'desktop' && e.pointerType === 'mouse' && hoverSpotRef.current) {
      const box = track.getBoundingClientRect();
      hoverSpotRef.current.style.setProperty('--spot-x', `${(e.clientX - box.left).toFixed(1)}px`);
    }

    const drag = dragStateRef.current;
    if (drag.pointerId !== e.pointerId) return;

    // Sample all coalesced high-frequency events (120Hz ProMotion touch, 240Hz–1000Hz mice)
    const nativeEvt = e.nativeEvent as globalThis.PointerEvent;
    const samples =
      typeof nativeEvt.getCoalescedEvents === 'function' ? nativeEvt.getCoalescedEvents() : [];

    if (samples.length > 0) {
      for (const s of samples) {
        const t = s.timeStamp || performance.now();
        const dt = t - drag.lastTime;
        const dx = s.clientX - drag.lastClientX;
        if (dt > 0.25) {
          drag.velocityX = smoothVelocity(drag.velocityX, dx, dt, 22);
          drag.lastTime = t;
          drag.lastClientX = s.clientX;
        }
      }
    } else {
      const now = e.timeStamp || performance.now();
      const dt = Math.max(0.5, now - drag.lastTime);
      const dx = e.clientX - drag.lastClientX;
      drag.velocityX = smoothVelocity(drag.velocityX, dx, dt, 22);
      drag.lastClientX = e.clientX;
      drag.lastTime = now;
    }

    if (!drag.movedBeyondTap && Math.abs(e.clientX - drag.startClientX) >= 5) {
      drag.movedBeyondTap = true;
      clearHoldTimer();
      setIsScrubbing(true);
      setPreviewIndex(drag.currentTargetIndex);
    }

    if (drag.movedBeyondTap || drag.liftedByHold) {
      applyScrubAtClientX(e.clientX, drag.velocityX);
    }
  };

  const finishScrub = (e: ReactPointerEvent<HTMLDivElement>, commit: boolean) => {
    const drag = dragStateRef.current;
    if (drag.pointerId !== e.pointerId) return;

    clearHoldTimer();
    const track = trackRef.current;
    if (track && track.hasPointerCapture?.(e.pointerId)) {
      try {
        track.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if already released
      }
    }

    const chosenIndex =
      drag.movedBeyondTap || drag.liftedByHold ? drag.currentTargetIndex : drag.initialIndex;

    drag.pointerId = null;
    drag.velocityX = 0;
    drag.handledPointerUpAt = performance.now();

    setIsScrubbing(false);
    setPreviewIndex(null);

    if (commit) {
      const targetItem = items[clampIndex(chosenIndex, items.length)];
      snapLensToIndex(chosenIndex, false);
      if (targetItem) {
        onNavigate(targetItem.route);
      }
    } else {
      snapLensToIndex(activeIndex, false);
    }
  };

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') {
      return;
    }
    e.preventDefault();
    let nextIdx = activeIndex;
    if (e.key === 'ArrowRight') nextIdx = (activeIndex + 1) % items.length;
    if (e.key === 'ArrowLeft') nextIdx = (activeIndex - 1 + items.length) % items.length;
    if (e.key === 'Home') nextIdx = 0;
    if (e.key === 'End') nextIdx = items.length - 1;

    const target = items[nextIdx];
    buttonRefs.current[nextIdx]?.focus();
    if (target) onNavigate(target.route);
  };

  const highlightedIndex = previewIndex !== null ? previewIndex : activeIndex;
  const highlightedId = items[highlightedIndex]?.id ?? activeId;
  const isMobile = variant === 'mobile';
  const mobileHidden = isMobile && hidden && !isScrubbing;

  return (
    <motion.nav
      aria-label={ariaLabel}
      aria-hidden={mobileHidden || undefined}
      data-testid={isMobile ? 'mobile-nav-dock' : 'desktop-nav-dock'}
      data-scrubbing={isScrubbing ? 'true' : 'false'}
      data-preview-id={highlightedId}
      data-nav-hidden={mobileHidden ? 'true' : 'false'}
      initial={false}
      animate={
        isMobile
          ? mobileHidden
            ? prefersReducedMotion
              ? { opacity: 0 }
              : { y: 92, scale: 0.92, opacity: 0 }
            : prefersReducedMotion
              ? { opacity: 1 }
              : { y: 0, scale: 1, opacity: 1 }
          : undefined
      }
      transition={
        prefersReducedMotion
          ? { duration: 0.14 }
          : mobileHidden
            ? { type: 'spring', stiffness: 360, damping: 34, mass: 0.85 }
            : { type: 'spring', stiffness: 430, damping: 29, mass: 0.76 }
      }
      className={
        isMobile
          ? `md:hidden fixed bottom-2.5 inset-x-3 max-w-[420px] mx-auto z-30 rounded-full liquid-dock-shell-mobile p-[5px] will-change-transform ${
              mobileHidden ? 'pointer-events-none' : ''
            }`
          : 'hidden md:flex items-center rounded-full liquid-dock-shell p-[4px]'
      }
    >
      <div
        ref={trackRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(e) => finishScrub(e, true)}
        onPointerCancel={(e) => finishScrub(e, false)}
        onPointerEnter={() => setHoveringTrack(true)}
        onPointerLeave={() => setHoveringTrack(false)}
        onKeyDown={handleKeyDown}
        className={
          isMobile
            ? 'relative grid grid-cols-5 items-center w-full select-none touch-none isolate cursor-grab active:cursor-grabbing'
            : 'relative flex items-center gap-0.5 select-none touch-none isolate cursor-grab active:cursor-grabbing'
        }
      >
        {/* Subtle desktop hover ambient glass glow inside the capsule (zero-GC CSS var update) */}
        {!isMobile && !prefersReducedMotion && (
          <div
            ref={hoverSpotRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full z-0 transition-opacity duration-300"
            style={{
              background:
                'radial-gradient(125px circle at var(--spot-x, 50%) 50%, var(--dock-hover-glow), transparent 72%)',
              opacity: hoveringTrack && !isScrubbing ? 1 : 0,
            }}
          />
        )}

        {/* Active / Scrubbing Apple Liquid Glass Lens Pill ("Die Pille") — 240Hz GPU-composited */}
        <div
          ref={pillRef}
          aria-hidden="true"
          data-testid={isMobile ? 'mobile-nav-pill' : 'desktop-nav-pill'}
          className={`pointer-events-none absolute top-0 bottom-0 left-0 rounded-full overflow-hidden z-10 ${
            isScrubbing ? 'liquid-lens-pill liquid-lens-pill-scrubbing' : 'liquid-lens-pill'
          }`}
          style={{
            opacity: measured ? 1 : 0,
            transformOrigin: 'center center',
          }}
        >
          {/* Specular glass caustic shimmer following scrub momentum */}
          <div
            ref={causticRef}
            className="absolute inset-0 rounded-full pointer-events-none transition-opacity duration-150"
            style={{
              background:
                'radial-gradient(66% 110% at var(--glint-x, 50%) 8%, var(--lens-caustic-peak) 0%, var(--lens-caustic-mid) 46%, transparent 78%)',
              opacity: isScrubbing ? 0.9 : 0.52,
            }}
          />
          {/* Crisp inner top bevel reflection */}
          <div className="absolute inset-x-3 top-[1px] h-[1px] rounded-full bg-white/90 dark:bg-white/38 pointer-events-none" />
        </div>

        {/* Navigation Destinations */}
        {items.map(({ id, label, route, Icon }, idx) => {
          const isCurrentRoute = activeId === id;
          const isHighlighted = highlightedIndex === idx;

          return (
            <button
              key={id}
              ref={(el) => {
                buttonRefs.current[idx] = el;
              }}
              type="button"
              aria-current={isCurrentRoute ? 'page' : undefined}
              onClick={(e) => {
                if (e.detail === 0 || performance.now() - dragStateRef.current.handledPointerUpAt > 350) {
                  onNavigate(route);
                }
              }}
              className={
                isMobile
                  ? `relative z-20 min-h-[48px] flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 ${
                      isHighlighted
                        ? 'text-[#0071e3] dark:text-[#78c0ff]'
                        : 'text-slate-600 dark:text-slate-300/85'
                    }`
                  : `relative z-20 inline-flex items-center justify-center gap-1.5 px-3.5 lg:px-4 py-1.5 rounded-full text-[13.5px] whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 ${
                      isHighlighted
                        ? 'text-slate-950 dark:text-white font-semibold'
                        : 'text-slate-600 dark:text-slate-300 font-medium hover:text-slate-900 dark:hover:text-white'
                    }`
              }
            >
              <motion.span
                className={
                  isMobile
                    ? 'flex flex-col items-center justify-center gap-0.5'
                    : 'inline-flex items-center gap-1.5'
                }
                animate={
                  prefersReducedMotion
                    ? undefined
                    : {
                        scale: isScrubbing && isHighlighted ? 1.07 : 1,
                        y: isScrubbing && isHighlighted && isMobile ? -0.5 : 0,
                      }
                }
                transition={{ type: 'spring', stiffness: 520, damping: 28 }}
              >
                <Icon
                  className={
                    isMobile
                      ? `w-[19px] h-[19px] transition-transform duration-200 ${
                          isHighlighted ? 'stroke-[2.25]' : 'stroke-[1.85]'
                        }`
                      : `hidden lg:inline-block w-3.5 h-3.5 shrink-0 transition-colors duration-200 ${
                          isHighlighted
                            ? 'text-[#0071e3] dark:text-[#66b8ff] stroke-[2.2]'
                            : 'text-slate-400 dark:text-slate-400/90 stroke-[1.9]'
                        }`
                  }
                />
                <span
                  className={
                    isMobile
                      ? `text-[10.5px] leading-tight tracking-[-0.01em] ${
                          isHighlighted ? 'font-semibold' : 'font-medium'
                        }`
                      : undefined
                  }
                >
                  {label}
                </span>
              </motion.span>
            </button>
          );
        })}
      </div>
    </motion.nav>
  );
}
