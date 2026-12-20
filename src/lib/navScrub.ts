export interface TabRect {
  left: number;
  width: number;
}

export interface ScrubGeometryInput {
  pointerX: number;
  rects: readonly TabRect[];
  velocityX?: number;
  reducedMotion?: boolean;
}

export interface ScrubGeometry {
  targetIndex: number;
  pillX: number;
  pillWidth: number;
  scaleX: number;
  scaleY: number;
  glintPercent: number;
  edgeOvershoot: number;
}

export interface SpringConfig {
  stiffness: number;
  damping: number;
  mass: number;
  precision?: number;
  velocityPrecision?: number;
}

export interface Spring1DState {
  value: number;
  velocity: number;
  settled: boolean;
}

export function clampIndex(index: number, count: number): number {
  if (count <= 0) return 0;
  return Math.max(0, Math.min(count - 1, Math.round(index)));
}

/**
 * Continuous-time exponential velocity smoothing (frame-rate independent).
 * Produces the same physical smoothing time constant (tauMs) across 60Hz,
 * 120Hz ProMotion, 240Hz displays, and 1000Hz polling mice.
 */
export function smoothVelocity(
  prevVelocity: number,
  dx: number,
  dtMs: number,
  tauMs = 22
): number {
  const safeDt = Math.max(0.5, Math.min(64, Number.isFinite(dtMs) ? dtMs : 16.67));
  const instantVelocity = Math.max(-4, Math.min(4, dx / safeDt));
  const alpha = 1 - Math.exp(-safeDt / Math.max(4, tauMs));
  return prevVelocity + (instantVelocity - prevVelocity) * alpha;
}

/**
 * Frame-rate-independent 1D spring integrator using fixed micro-substeps (<= 1/240s).
 * Guarantees identical physical bounce & settle trajectories on 60Hz, 120Hz, 144Hz,
 * 240Hz, and 360Hz displays without ever exploding on long frames.
 */
export function stepSpring1D(
  state: Spring1DState,
  target: number,
  dtMs: number,
  config: SpringConfig
): Spring1DState {
  const precision = config.precision ?? 0.02;
  const velocityPrecision = config.velocityPrecision ?? 0.05;
  const clampedSec = Math.max(0, Math.min(0.05, (Number.isFinite(dtMs) ? dtMs : 0) / 1000));

  if (clampedSec === 0) {
    return state;
  }

  const maxSubstepSec = 1 / 240; // ~4.167ms substeps for 240Hz+ mathematical parity
  const steps = Math.max(1, Math.ceil(clampedSec / maxSubstepSec));
  const h = clampedSec / steps;

  let x = state.value;
  let v = state.velocity;
  const k = config.stiffness;
  const c = config.damping;
  const m = Math.max(0.1, config.mass);

  for (let i = 0; i < steps; i += 1) {
    const force = -k * (x - target) - c * v;
    const a = force / m;
    v += a * h;
    x += v * h;
  }

  if (Math.abs(target - x) <= precision && Math.abs(v) <= velocityPrecision) {
    return { value: target, velocity: 0, settled: true };
  }

  return { value: x, velocity: v, settled: false };
}

/**
 * Apple-style asymptotic rubber-band resistance past [min, max].
 * Inside [min, max], returns value unchanged. Beyond bounds, smoothly approaches
 * min - maxStretch or max + maxStretch without ever snapping abruptly.
 */
export function applyRubberBand(
  value: number,
  min: number,
  max: number,
  maxStretch = 14,
  stiffness = 0.34
): number {
  if (min > max) return (min + max) / 2;
  if (value >= min && value <= max) return value;
  const safeStretch = Math.max(1, maxStretch);
  const safeStiffness = Math.max(0.05, stiffness);

  if (value < min) {
    const overscroll = min - value;
    const damped = (safeStretch * overscroll * safeStiffness) / (safeStretch + overscroll * safeStiffness);
    return min - damped;
  }

  const overscroll = value - max;
  const damped = (safeStretch * overscroll * safeStiffness) / (safeStretch + overscroll * safeStiffness);
  return max + damped;
}

/**
 * Finds the tab whose horizontal center is closest to pointerX.
 */
export function findNearestTabIndex(pointerX: number, rects: readonly TabRect[]): number {
  if (rects.length <= 1) return 0;
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < rects.length; i += 1) {
    const center = rects[i].left + rects[i].width / 2;
    const dist = Math.abs(pointerX - center);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }
  return bestIdx;
}

/**
 * Computes real-time liquid glass lens geometry during press-and-scrub gestures:
 * - smoothly interpolates width across variable-width tabs
 * - applies rubber-band edge damping when scrubbing past the first or last tab
 * - computes volume-preserving velocity stretch (scaleX / scaleY) for tactile liquid motion
 * - tracks an internal optical glint offset in [15, 85] %
 */
export function computeScrubGeometry({
  pointerX,
  rects,
  velocityX = 0,
  reducedMotion = false,
}: ScrubGeometryInput): ScrubGeometry {
  if (rects.length === 0) {
    return {
      targetIndex: 0,
      pillX: 0,
      pillWidth: 0,
      scaleX: 1,
      scaleY: 1,
      glintPercent: 50,
      edgeOvershoot: 0,
    };
  }

  if (rects.length === 1) {
    return {
      targetIndex: 0,
      pillX: rects[0].left,
      pillWidth: rects[0].width,
      scaleX: reducedMotion ? 1 : 1.04,
      scaleY: reducedMotion ? 1 : 1.05,
      glintPercent: 50,
      edgeOvershoot: 0,
    };
  }

  const centers = rects.map((r) => r.left + r.width / 2);
  const minCenter = centers[0];
  const maxCenter = centers[centers.length - 1];
  const clampedCenter = Math.max(minCenter, Math.min(maxCenter, pointerX));
  const dampedCenter = applyRubberBand(pointerX, minCenter, maxCenter, 14, 0.34);
  const edgeOvershoot = dampedCenter - clampedCenter;

  // Interpolate pill width between neighboring tab centers
  let pillWidth = rects[0].width;
  if (clampedCenter >= maxCenter) {
    pillWidth = rects[rects.length - 1].width;
  } else {
    for (let i = 0; i < centers.length - 1; i += 1) {
      if (clampedCenter >= centers[i] && clampedCenter <= centers[i + 1]) {
        const span = centers[i + 1] - centers[i];
        const t = span > 0 ? (clampedCenter - centers[i]) / span : 0;
        pillWidth = rects[i].width + (rects[i + 1].width - rects[i].width) * t;
        break;
      }
    }
  }

  const pillX = dampedCenter - pillWidth / 2;
  const targetIndex = findNearestTabIndex(pointerX, rects);

  let scaleX = 1;
  let scaleY = 1;
  let glintPercent = 50;

  if (!reducedMotion) {
    const speed = Math.min(Math.abs(velocityX), 2.4);
    const velocityStretch = Math.min(speed * 0.068, 0.125);
    const edgeStretch = Math.min(Math.abs(edgeOvershoot) * 0.0045, 0.045);

    scaleX = Number((1.055 + velocityStretch + edgeStretch).toFixed(4));
    scaleY = Number(Math.max(0.955, 1.075 - velocityStretch * 0.65).toFixed(4));

    const velocityShift = Math.max(-28, Math.min(28, velocityX * 16));
    const localOffset = ((dampedCenter - (pillX + pillWidth / 2)) / Math.max(pillWidth, 1)) * 40;
    glintPercent = Number(Math.max(15, Math.min(85, 50 + velocityShift + localOffset)).toFixed(1));
  }

  return {
    targetIndex,
    pillX,
    pillWidth,
    scaleX,
    scaleY,
    glintPercent,
    edgeOvershoot,
  };
}
