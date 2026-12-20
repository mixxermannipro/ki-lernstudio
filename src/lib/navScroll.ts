export interface ScrollNavState {
  visible: boolean;
  lastScrollY: number;
  accumulatedDelta: number;
}

export interface ScrollNavStepInput {
  scrollY: number;
  viewportHeight: number;
  documentHeight: number;
  lockedVisible?: boolean;
  topPinThreshold?: number;
  bottomRevealThreshold?: number;
  hideThreshold?: number;
  showThreshold?: number;
}

export const INITIAL_SCROLL_NAV_STATE: ScrollNavState = {
  visible: true,
  lastScrollY: 0,
  accumulatedDelta: 0,
};

/**
 * Pure iOS-style scroll visibility state machine with hysteresis:
 * - Always visible near the top of the page (including negative iOS overscroll)
 * - Hides smoothly after intentional downward scrolling past hideThreshold
 * - Reappears quickly after intentional upward scrolling past showThreshold
 * - Automatically reveals near the bottom of the page
 * - Never hides while lockedVisible is true (e.g., scrubbing, modal open, focus inside)
 */
export function stepScrollNavVisibility(
  prev: ScrollNavState,
  {
    scrollY,
    viewportHeight,
    documentHeight,
    lockedVisible = false,
    topPinThreshold = 52,
    bottomRevealThreshold = 40,
    hideThreshold = 26,
    showThreshold = 10,
  }: ScrollNavStepInput
): ScrollNavState {
  const safeY = Math.max(0, Number.isFinite(scrollY) ? scrollY : 0);

  if (lockedVisible || safeY <= topPinThreshold) {
    return {
      visible: true,
      lastScrollY: safeY,
      accumulatedDelta: 0,
    };
  }

  // Reveal automatically when reaching the bottom of a scrollable page
  const maxScroll = Math.max(0, documentHeight - viewportHeight);
  if (maxScroll > topPinThreshold && safeY >= maxScroll - bottomRevealThreshold) {
    return {
      visible: true,
      lastScrollY: safeY,
      accumulatedDelta: 0,
    };
  }

  const delta = safeY - prev.lastScrollY;
  if (Math.abs(delta) < 0.5) {
    return prev;
  }

  // Reset accumulator on direction reversal so small jitters don't carry over
  const sameDirection =
    (delta > 0 && prev.accumulatedDelta >= 0) ||
    (delta < 0 && prev.accumulatedDelta <= 0);
  const nextAccumulated = sameDirection ? prev.accumulatedDelta + delta : delta;

  if (nextAccumulated >= hideThreshold) {
    return {
      visible: false,
      lastScrollY: safeY,
      accumulatedDelta: 0,
    };
  }

  if (nextAccumulated <= -showThreshold) {
    return {
      visible: true,
      lastScrollY: safeY,
      accumulatedDelta: 0,
    };
  }

  return {
    visible: prev.visible,
    lastScrollY: safeY,
    accumulatedDelta: nextAccumulated,
  };
}
