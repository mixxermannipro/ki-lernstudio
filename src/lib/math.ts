/**
 * Pure mathematical functions, German numeric parsing, and verified formulas
 * for DQR 5 and DQR 6 curriculum units and interactive labs.
 */

export const deNumber = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 4 });

export function fmt(value: number | null | undefined, digits = 4): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return 'nicht definiert';
  }
  return new Intl.NumberFormat('de-DE', { maximumFractionDigits: digits }).format(value);
}

export function pct(value: number | null | undefined, digits = 2): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return 'nicht definiert';
  }
  return `${fmt(value * 100, digits)} %`;
}

export function ratio(a: number, b: number): number | null {
  return b === 0 ? null : a / b;
}

export function sigmoid(z: number): number {
  return 1 / (1 + Math.exp(-z));
}

export function mean(xs: number[]): number {
  if (xs.length === 0) return NaN;
  return xs.reduce((a, b) => a + b, 0) / xs.length;
}

export function gini(a: number, b: number): number {
  const n = a + b;
  if (n === 0) return 0;
  return 1 - (a / n) ** 2 - (b / n) ** 2;
}

export function entropy(a: number, b: number): number {
  const n = a + b;
  if (n === 0) return 0;
  return [a, b].reduce((h, count) => (count > 0 ? h - (count / n) * Math.log2(count / n) : h), 0);
}

function medianSorted(xs: number[]): number {
  const n = xs.length;
  if (n === 0) return NaN;
  return n % 2 === 1 ? xs[(n - 1) / 2] : mean([xs[n / 2 - 1], xs[n / 2]]);
}

export interface DistributionStats {
  xs: number[];
  q1: number;
  q2: number;
  q3: number;
  iqr: number;
  fences: [number, number];
  whiskers: [number, number];
  outliers: number[];
  average: number;
  variance: number;
  sampleVariance: number | null;
}

export function distribution(values: number[]): DistributionStats {
  const xs = [...values].sort((a, b) => a - b);
  const mid = Math.floor(xs.length / 2);
  const q2 = medianSorted(xs);
  const q1 = mid > 0 ? medianSorted(xs.slice(0, mid)) : q2;
  const q3 = mid > 0 ? medianSorted(xs.slice(Math.ceil(xs.length / 2))) : q2;
  const iqr = q3 - q1;
  const fences: [number, number] = [q1 - 1.5 * iqr, q3 + 1.5 * iqr];
  const inside = xs.filter((x) => x >= fences[0] && x <= fences[1]);
  const average = mean(xs);
  const squares = xs.reduce((sum, x) => sum + (x - average) ** 2, 0);
  return {
    xs,
    q1,
    q2,
    q3,
    iqr,
    fences,
    whiskers: [inside[0] ?? xs[0], inside[inside.length - 1] ?? xs[xs.length - 1]],
    outliers: xs.filter((x) => x < fences[0] || x > fences[1]),
    average,
    variance: squares / xs.length,
    sampleVariance: ratio(squares, xs.length - 1),
  };
}

export interface ClassificationMetrics {
  accuracy: number | null;
  precision: number | null;
  recall: number | null;
  f1: number | null;
  total: number;
}

export function classificationMetrics(
  tp: number,
  fp: number,
  fn: number,
  tn: number
): ClassificationMetrics {
  const total = tp + fp + fn + tn;
  return {
    accuracy: ratio(tp + tn, total),
    precision: ratio(tp, tp + fp),
    recall: ratio(tp, tp + fn),
    f1: ratio(2 * tp, 2 * tp + fp + fn),
    total,
  };
}

export function errorCosts(fn: number, fp: number, costFn: number, costFp: number): number {
  return fn * costFn + fp * costFp;
}

/** D5-01: Standardization z = (x - mean) / std */
export function zScore(x: number, avg: number, std: number): number | null {
  return ratio(x - avg, std);
}

/** D5-03: PCA explained variance ratio for first k eigenvalues */
export function pcaExplainedVariance(eigenvalues: number[], k: number): number | null {
  const total = eigenvalues.reduce((s, v) => s + v, 0);
  if (total <= 0) return null;
  const sumK = eigenvalues.slice(0, Math.max(0, k)).reduce((s, v) => s + v, 0);
  return sumK / total;
}

/** D5-04: Regression metrics (residuals = actual - predicted) */
export interface RegressionMetrics {
  residuals: number[];
  mae: number;
  mse: number;
  rmse: number;
  sse: number;
  sst: number;
  r2: number | null;
  meanActual: number;
}

export function regressionMetrics(actual: number[], predicted: number[]): RegressionMetrics {
  const n = actual.length;
  const residuals = actual.map((y, i) => y - predicted[i]);
  const mae = mean(residuals.map(Math.abs));
  const sse = residuals.reduce((s, e) => s + e * e, 0);
  const mse = sse / n;
  const rmse = Math.sqrt(mse);
  const meanActual = mean(actual);
  const sst = actual.reduce((s, y) => s + (y - meanActual) ** 2, 0);
  const r2 = sst === 0 ? null : 1 - sse / sst;
  return { residuals, mae, mse, rmse, sse, sst, r2, meanActual };
}

/** D5-05: First-order differences & drift forecast */
export interface TimeSeriesForecast {
  diffs: number[];
  meanDrift: number;
  naiveNext: number;
  driftNext: number;
}

export function timeSeriesForecast(series: number[]): TimeSeriesForecast {
  const diffs: number[] = [];
  for (let i = 1; i < series.length; i++) {
    diffs.push(series[i] - series[i - 1]);
  }
  const meanDrift = diffs.length ? mean(diffs) : 0;
  const naiveNext = series[series.length - 1];
  return {
    diffs,
    meanDrift,
    naiveNext,
    driftNext: naiveNext + meanDrift,
  };
}

/** D5-06: CNN spatial output size floor((N + 2P - D*(K-1) - 1)/S) + 1 */
export function cnnOutputSize(
  inputSize: number,
  kernel: number,
  padding = 0,
  stride = 1,
  dilation = 1
): number | null {
  if (stride <= 0 || kernel <= 0 || dilation <= 0) return null;
  const effectiveKernel = dilation * (kernel - 1) + 1;
  const raw = Math.floor((inputSize + 2 * padding - effectiveKernel) / stride) + 1;
  return raw > 0 ? raw : null;
}

export function batchBreakdown(totalSamples: number, batchSize: number, dropLast = false) {
  if (batchSize <= 0 || totalSamples <= 0) return { batches: 0, lastBatchSize: 0 };
  const full = Math.floor(totalSamples / batchSize);
  const remainder = totalSamples % batchSize;
  if (dropLast) {
    return { batches: full, lastBatchSize: full > 0 ? batchSize : 0 };
  }
  return {
    batches: remainder > 0 ? full + 1 : full,
    lastBatchSize: remainder > 0 ? remainder : batchSize,
  };
}

/** DQR 5 (merkzettel_batch_normalization.md): Batch Normalization across one feature column in a mini-batch */
export interface BatchNormResult {
  mean: number;
  variance: number;
  std: number;
  normalized: number[];
  output: number[];
}

export function batchNorm1d(
  values: number[],
  gamma = 1,
  beta = 0,
  eps = 0
): BatchNormResult | null {
  if (values.length === 0) return null;
  const avg = mean(values);
  const variance = values.reduce((sum, z) => sum + (z - avg) ** 2, 0) / values.length;
  const denom = Math.sqrt(variance + Math.max(0, eps));
  if (denom === 0) return null;
  const normalized = values.map((z) => (z - avg) / denom);
  const output = normalized.map((zHat) => gamma * zHat + beta);
  return { mean: avg, variance, std: denom, normalized, output };
}

/** D6-01: Autoencoder reconstruction MSE */
export function reconstructionMse(input: number[], reconstructed: number[]): number {
  const sq = input.map((v, i) => (v - reconstructed[i]) ** 2);
  return mean(sq);
}

/** D6-02: Cosine similarity (undefined/null for zero vectors) */
export function cosineSimilarity(a: number[], b: number[]): {
  dot: number;
  normA: number;
  normB: number;
  similarity: number | null;
} {
  const dot = a.reduce((sum, v, i) => sum + v * b[i], 0);
  const normA = Math.hypot(...a);
  const normB = Math.hypot(...b);
  const denom = normA * normB;
  return {
    dot,
    normA,
    normB,
    similarity: denom === 0 ? null : dot / denom,
  };
}

/** D6-03: Vision Transformer patch token count & Scaled Dot-Product Attention */
export function vitTokenCount(
  imageHeight: number,
  imageWidth: number,
  patchSize: number,
  includeCls = true
): { patches: number; tokens: number } | null {
  if (patchSize <= 0 || imageHeight % patchSize !== 0 || imageWidth % patchSize !== 0) {
    return null;
  }
  const patches = (imageHeight / patchSize) * (imageWidth / patchSize);
  return { patches, tokens: patches + (includeCls ? 1 : 0) };
}

export function softmaxMasked(scores: number[], masked: boolean[]): number[] {
  const allowed = scores.filter((_, i) => !masked[i]);
  if (allowed.length === 0) return scores.map(() => 0);
  const maxScore = Math.max(...allowed);
  const exps = scores.map((s, i) => (masked[i] ? 0 : Math.exp(s - maxScore)));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => (sum === 0 ? 0 : e / sum));
}

export function attentionStep(
  rawScores: number[],
  dk: number,
  values: number[],
  masked: boolean[]
): { scaledScores: number[]; weights: number[]; output: number } {
  const scale = Math.sqrt(Math.max(1, dk));
  const scaledScores = rawScores.map((s) => s / scale);
  const weights = softmaxMasked(scaledScores, masked);
  const output = weights.reduce((sum, w, i) => sum + w * values[i], 0);
  return { scaledScores, weights, output };
}

/** D6-04: LoRA adapter parameter calculation ΔW = B·A */
export function loraParameterStats(rows: number, cols: number, rank: number) {
  const baseParams = rows * cols;
  const bParams = rows * rank;
  const aParams = rank * cols;
  const adapterParams = bParams + aParams;
  const ratioToBase = ratio(adapterParams, baseParams);
  return { baseParams, bParams, aParams, adapterParams, ratioToBase };
}

/** D6-05: RAG Retrieval & Faithfulness Evaluation */
export interface RagEvalResult {
  k: number;
  hitsInTopK: number;
  precisionAtK: number | null;
  recallAtK: number | null;
  firstRelevantRank: number | null;
  reciprocalRank: number;
}

export function ragRetrievalMetrics(goldIds: string[], topKIds: string[]): RagEvalResult {
  const gold = new Set(goldIds);
  const k = topKIds.length;
  let hits = 0;
  let firstRelevantRank: number | null = null;
  topKIds.forEach((id, idx) => {
    if (gold.has(id)) {
      hits++;
      if (firstRelevantRank === null) firstRelevantRank = idx + 1;
    }
  });
  return {
    k,
    hitsInTopK: hits,
    precisionAtK: ratio(hits, k),
    recallAtK: ratio(hits, gold.size),
    firstRelevantRank,
    reciprocalRank: firstRelevantRank ? 1 / firstRelevantRank : 0,
  };
}

export function faithfulnessScore(supportedClaims: number, totalClaims: number): number | null {
  return ratio(supportedClaims, totalClaims);
}

/** DQR 6 (Arbeitsblatt_B_Loss.md): Next-Token Cross-Entropy Loss L_t = -ln(p) and Perplexity exp(avgLoss) */
export function crossEntropyTokenLoss(prob: number): number | null {
  if (!Number.isFinite(prob) || prob <= 0 || prob > 1) return null;
  return -Math.log(prob);
}

export function perplexityFromLoss(avgLoss: number): number | null {
  if (!Number.isFinite(avgLoss) || avgLoss < 0) return null;
  return Math.exp(avgLoss);
}

/** DQR 6 (handreichung-retrieval-teil-a/b/c): Two-Stage RAG latency & pass budget */
export function twoStageRagLatency(
  biEncodeMs: number,
  annSearchMs: number,
  kCandidates: number,
  crossPerDocMs: number
): { biTotalMs: number; rerankMs: number; totalMs: number } {
  const safeK = Math.max(0, Math.round(kCandidates));
  const biTotalMs = Math.max(0, biEncodeMs) + Math.max(0, annSearchMs);
  const rerankMs = safeK * Math.max(0, crossPerDocMs);
  return {
    biTotalMs,
    rerankMs,
    totalMs: biTotalMs + rerankMs,
  };
}

/**
 * German-aware numeric parser.
 * Accepts both "0,9" and "0.9", minus sign "−", optional units ("%", "PP", "€", "h", "s", "Stück", "Bit", "Tokens"),
 * and German thousand dots for Euro or large integer amounts (e.g. "1.200 €" or "6.144").
 */
export function parseGermanNumber(raw: string, unit = ''): number | null {
  if (!raw || typeof raw !== 'string') return null;
  let text = raw.trim().replace(/\u2212/g, '-').replace(/\s+/g, ' ');
  if (!text) return null;

  const unitPatterns: Record<string, RegExp> = {
    '%': /\s*(?:%|Prozent)$/i,
    'PP': /\s*(?:PP|Prozentpunkte)$/i,
    '€': /\s*(?:€|EUR|Euro)$/i,
    'h': /\s*(?:h|Std\.?|Stunden?)$/i,
    'h²': /\s*h(?:²|\^2)$/i,
    's': /\s*(?:s|Sek\.?|Sekunden?)$/i,
    'Stück': /\s*(?:Stück|Teile?)$/i,
    'Bit': /\s*Bit$/i,
    'Tokens': /\s*Tokens?$/i,
    'Patches': /\s*Patches?$/i,
    'Parameter': /\s*Parameter$/i,
    'Batches': /\s*Batches?$/i,
    'ms': /\s*(?:ms|Millisekunden?)$/i,
    'Durchläufe': /\s*(?:Durchläufe|Durchlaeufe|Passes?)$/i,
  };

  if (unit && unitPatterns[unit]) {
    text = text.replace(unitPatterns[unit], '').trim();
  } else {
    // Also strip trailing % if user typed it when not needed or matches general units
    text = text.replace(/\s*(?:€|%|Stück|ms)$/i, '').trim();
  }

  // Handle German thousands separator like 1.200 or 6.144 or 1.200,50
  if (/^[+-]?\d{1,3}(?:\.\d{3})+(?:,\d+)?$/.test(text)) {
    text = text.replace(/\./g, '').replace(',', '.');
  } else {
    // Replace single comma with dot
    const commaCount = (text.match(/,/g) ?? []).length;
    const dotCount = (text.match(/\./g) ?? []).length;
    if (commaCount === 1 && dotCount === 0) {
      text = text.replace(',', '.');
    } else if (commaCount > 1 || dotCount > 1) {
      return null;
    }
  }

  if (!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(text)) return null;
  const value = Number(text);
  return Number.isFinite(value) ? value : null;
}

export function parseNumberSeries(raw: string): number[] | null {
  const parts = raw
    .trim()
    .split(/[;\s]+/)
    .filter(Boolean);
  if (parts.length < 2 || parts.length > 24) return null;
  const nums = parts.map((p) => parseGermanNumber(p));
  if (nums.some((n) => n === null || Math.abs(n) > 1e6)) return null;
  return nums as number[];
}

export function isAnswerClose(actual: number, expected: number, tolerance = 0.005): boolean {
  return Math.abs(actual - expected) <= tolerance + 1e-9;
}
