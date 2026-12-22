import test from 'node:test';
import assert from 'node:assert/strict';

import {
  attentionStep,
  batchBreakdown,
  batchNorm1d,
  classificationMetrics,
  cnnOutputSize,
  cosineSimilarity,
  crossEntropyTokenLoss,
  distribution,
  entropy,
  errorCosts,
  faithfulnessScore,
  gini,
  isAnswerClose,
  loraParameterStats,
  parseGermanNumber,
  pcaExplainedVariance,
  perplexityFromLoss,
  ragRetrievalMetrics,
  reconstructionMse,
  regressionMetrics,
  sigmoid,
  timeSeriesForecast,
  twoStageRagLatency,
  vitTokenCount,
  zScore,
} from './math';
import {
  activeMistakes,
  evaluateNumericAnswer,
  isSpacedReviewDue,
  lessonForErrorType,
  pickPracticeVariant,
  recordMistake,
  resolveMistake,
  sanitizePersistedState,
} from './adaptive';
import { createBackup, parseBackup, previewBackup } from './backup';
import { gradePythonExercise, replaceAssignments } from './pythonGrading';
import { parseHash, wissenHash } from './routing';
import { normalizeGerman, searchDocuments } from './search';
import {
  applyChoiceOrder,
  buildExamQuestions,
  buildExamSet,
  createExamAttempt,
  createSeededRandom,
  gradeExam,
  hashSeed,
  isAttemptExpired,
  normalizeChoiceAnswer,
  resolveAttemptQuestions,
  sanitizeExamAttempt,
  shuffleIndices,
} from './examEngine';
import { gradePythonOutput } from './pythonSimulator';
import { sanitizeCaseDraft } from './adaptive';
import { COMPETENCE_MATRIX, EXAM_FORMATS } from '../data/competenceMatrix';
import { outputMatches, runPython } from './pythonSimulator';
import {
  applyRubberBand,
  computeScrubGeometry,
  findNearestTabIndex,
  smoothVelocity,
  stepSpring1D,
} from './navScrub';
import { INITIAL_SCROLL_NAV_STATE, stepScrollNavVisibility } from './navScroll';
import { ALL_EXAM_QUESTIONS, ALL_LESSONS, LAB_BY_ID, SEARCH_DOCUMENTS } from '../data/catalog';
import { ALL_EXAM_CASES, ALL_FORMULAS, ALL_GLOSSARY, ALL_PYTHON_EXERCISES } from '../data/referenceAndExam';
import { ALL_FLASHCARDS, ALL_STUDY_NOTES } from '../data/studyNotesAndFlashcards';
import { getActiveFunctionHelp, getCompletions } from '../data/pythonAutocomplete';

const approx = (actual: number | null | undefined, expected: number, eps = 1e-4) => {
  assert.equal(typeof actual, 'number', `Expected finite number, got ${String(actual)}`);
  assert.ok(
    Math.abs((actual as number) - expected) <= eps,
    `Expected ${expected} ± ${eps}, got ${actual}`
  );
};

test('D5-01 & D5-02: Standardization, classification metrics, error costs & null denominator safety', () => {
  approx(zScore(80, 60, 10), 2);
  assert.equal(zScore(80, 60, 0), null);

  const m = classificationMetrics(18, 6, 2, 74);
  approx(m.precision, 0.75);
  approx(m.recall, 0.9);
  approx(m.f1, 36 / 44);
  approx(m.accuracy, 0.92);
  assert.equal(errorCosts(2, 6, 50, 5), 130);

  // Explicit null denominator safety (no fabricated numbers)
  const emptyPred = classificationMetrics(0, 0, 5, 20);
  assert.equal(emptyPred.precision, null);
  approx(emptyPred.recall, 0);
  assert.equal(classificationMetrics(0, 0, 0, 0).accuracy, null);

  approx(sigmoid(0), 0.5);
  approx(gini(6, 4), 0.48);
  approx(entropy(5, 5), 1);
});

test('D5-03, D5-04, D5-05, D5-06: PCA, Regression, Time Series, CNN & Batches', () => {
  approx(pcaExplainedVariance([6, 3, 1], 2), 0.9);
  assert.equal(pcaExplainedVariance([0, 0], 1), null);

  const reg = regressionMetrics([10, 14, 18], [12, 14, 17]);
  assert.deepEqual(reg.residuals, [-2, 0, 1]);
  approx(reg.mae, 1);
  approx(reg.mse, 5 / 3);
  approx(reg.meanActual, 14);
  approx(reg.sst, 32);
  approx(reg.r2, 1 - 5 / 32);

  // Constant target -> R² undefined (null), not NaN/Infinity
  assert.equal(regressionMetrics([5, 5, 5], [4, 5, 6]).r2, null);

  const ts = timeSeriesForecast([20, 23, 27, 30]);
  assert.deepEqual(ts.diffs, [3, 4, 3]);
  approx(ts.naiveNext, 30);
  approx(ts.driftNext, 30 + 10 / 3);

  assert.equal(cnnOutputSize(28, 3, 1, 2, 1), 14);
  assert.equal(cnnOutputSize(28, 3, 1, 0, 1), null);
  assert.deepEqual(batchBreakdown(103, 16, false), { batches: 7, lastBatchSize: 7 });
  assert.deepEqual(batchBreakdown(103, 16, true), { batches: 6, lastBatchSize: 16 });

  const dist = distribution([10, 12, 12, 13, 14, 15, 25]);
  approx(dist.q2, 13);
  assert.deepEqual(dist.outliers, [25]);
  // Whisker must end at the largest REAL value inside the upper fence (15), never at the fence (19.5)
  assert.deepEqual(dist.whiskers, [10, 15]);

  // BatchNorm1d exact math: [2, 4, 6, 8] -> mean 5, var 5, gamma 2, beta 1
  const bn = batchNorm1d([2, 4, 6, 8], 2, 1, 0);
  assert.ok(bn);
  approx(bn.mean, 5);
  approx(bn.variance, 5);
  approx(bn.normalized[3], 3 / Math.sqrt(5));
  approx(bn.output[3], 2 * (3 / Math.sqrt(5)) + 1);
  // Constant values [4, 4] with eps > 0 do not produce NaN
  const bnConst = batchNorm1d([4, 4], 1, 0, 1e-5);
  assert.ok(bnConst);
  approx(bnConst.output[0], 0);
});

test('D6-01 to D6-05: Autoencoder MSE, Cosine, ViT, Attention Masking, LoRA & RAG Evaluation', () => {
  // D6-01
  approx(reconstructionMse([1, 2, 3], [0.8, 2.2, 2.6]), 0.08);

  // D6-02
  const cos = cosineSimilarity([1, 1], [2, 0]);
  approx(cos.dot, 2);
  approx(cos.similarity, Math.SQRT1_2);
  assert.equal(cosineSimilarity([0, 0], [1, 2]).similarity, null);

  // D6-03
  assert.deepEqual(vitTokenCount(32, 32, 8, true), { patches: 16, tokens: 17 });
  assert.equal(vitTokenCount(32, 30, 8, true), null);

  const unmasked = attentionStep([2, 2], 4, [2, 8], [false, false]);
  approx(unmasked.weights[0], 0.5);
  approx(unmasked.weights[1], 0.5);
  approx(unmasked.output, 5);

  const masked = attentionStep([2, 2], 4, [2, 8], [false, true]);
  approx(masked.weights[0], 1);
  approx(masked.weights[1], 0);
  approx(masked.output, 2);

  // D6-04
  const lora = loraParameterStats(512, 256, 8);
  assert.equal(lora.baseParams, 131072);
  assert.equal(lora.adapterParams, 6144);
  approx(lora.ratioToBase, 0.046875, 1e-8);

  // D6-05
  const rag = ragRetrievalMetrics(['A', 'C', 'F'], ['B', 'C', 'A', 'D']);
  approx(rag.precisionAtK, 0.5);
  approx(rag.recallAtK, 2 / 3);
  assert.equal(rag.firstRelevantRank, 2);
  approx(rag.reciprocalRank, 0.5);
  approx(faithfulnessScore(3, 4), 0.75);
  assert.equal(faithfulnessScore(0, 0), null);
  // D6-03 & D6-05 additions: Cross-Entropy Token Loss, Perplexity & Two-Stage RAG Latency
  approx(crossEntropyTokenLoss(0.25), Math.LN2 * 2, 1e-4);
  approx(crossEntropyTokenLoss(0.5), Math.LN2, 1e-4);
  assert.equal(crossEntropyTokenLoss(0), null);
  assert.equal(crossEntropyTokenLoss(1.2), null);
  approx(perplexityFromLoss(Math.LN2), 2, 1e-4);
  assert.equal(perplexityFromLoss(-0.1), null);

  const latency = twoStageRagLatency(4, 16, 40, 1.5);
  assert.equal(latency.biTotalMs, 20);
  assert.equal(latency.rerankMs, 60);
  assert.equal(latency.totalMs, 80);
});

test('D5-07: German numeric parser & targeted diagnostic evaluation', () => {
  assert.equal(parseGermanNumber('0,9'), 0.9);
  assert.equal(parseGermanNumber('0.9'), 0.9);
  assert.equal(parseGermanNumber('−2,5'), -2.5);
  assert.equal(parseGermanNumber('1.200 €', '€'), 1200);
  assert.equal(parseGermanNumber('6.144 Parameter', 'Parameter'), 6144);
  assert.equal(parseGermanNumber('90 ms', 'ms'), 90);
  assert.equal(parseGermanNumber('50 Durchläufe', 'Durchläufe'), 50);
  assert.equal(parseGermanNumber(''), null);
  assert.equal(parseGermanNumber('abc'), null);
  assert.equal(isAnswerClose(0.8182, 36 / 44, 0.002), true);

  const task = {
    answer: 0.75,
    unit: '',
    tolerance: 0.005,
    roundingNote: 'auf 2 Nachkommastellen',
    diagnostics: [
      {
        wrongValue: 0.9,
        message: 'Das ist der Recall (18/20), nicht Precision (18/24).',
      },
    ],
  };

  assert.equal(evaluateNumericAnswer('', task).status, 'empty');
  assert.equal(evaluateNumericAnswer('0,75', task).status, 'right');
  assert.equal(evaluateNumericAnswer('0.75', task).status, 'right');

  const swapFeedback = evaluateNumericAnswer('0,9', task);
  assert.equal(swapFeedback.status, 'wrong');
  assert.match(swapFeedback.message, /Recall/);

  const pctFeedback = evaluateNumericAnswer('75', task);
  assert.equal(pctFeedback.status, 'wrong');
  assert.match(pctFeedback.message, /Prozentwert/);
});

test('Adaptive mistake tracking and fresh variant selection', () => {
  let mistakes = recordMistake([], {
    errorType: 'precision-recall-verwechselt',
    lessonId: 'metriken-fehlerkosten',
    taskId: 't1',
    note: 'Recall statt Precision gerechnet',
    now: 1000,
  });
  assert.equal(activeMistakes(mistakes).length, 1);

  const lesson = ALL_LESSONS.find((l) => l.id === 'metriken-fehlerkosten');
  assert.ok(lesson && lesson.practiceTasks && lesson.practiceTasks.length >= 2);
  const v0 = pickPracticeVariant(lesson.practiceTasks, 0);
  const v1 = pickPracticeVariant(lesson.practiceTasks, mistakes[0].nextVariantIndex);
  assert.notEqual(v0.id, v1.id);

  mistakes = resolveMistake(mistakes, 'metriken-fehlerkosten', 'precision-recall-verwechselt');
  assert.equal(activeMistakes(mistakes).length, 0);
});

test('Intelligent search: German umlauts, synonyms, typo tolerance, and filters', () => {
  assert.equal(normalizeGerman('Überanpassung & Schwellenwert'), 'ueberanpassung schwellenwert');

  // Synonym search: Überanpassung -> finds Overfitting/Entscheidungsbaum lessons/glossary
  const overfitHits = searchDocuments(SEARCH_DOCUMENTS, 'überanpassung');
  assert.ok(overfitHits.length >= 2, 'Expected synonym hits for Überanpassung');

  // Exact source ID search
  const d605Hits = searchDocuments(SEARCH_DOCUMENTS, 'D6-05');
  assert.ok(d605Hits.length >= 1);
  assert.equal(d605Hits[0].doc.sourceId?.includes('D6-05'), true);

  // Typo tolerance: "Kosinusaehnlichket" (missing i) still finds Cosine lesson/glossary
  const typoHits = searchDocuments(SEARCH_DOCUMENTS, 'Kosinusähnlichket');
  assert.ok(typoHits.length >= 1, 'Expected fuzzy hit for slight typo');

  // Stage filter strictly isolates DQR 6
  const dqr6Only = searchDocuments(SEARCH_DOCUMENTS, 'evaluation', { stage: 'dqr6' });
  assert.ok(dqr6Only.length >= 1);
  assert.ok(dqr6Only.every((r) => !r.doc.stage || r.doc.stage === 'dqr6'));

  // Newly added course-repo gap topics discoverable via synonyms & direct queries
  const bnHits = searchDocuments(SEARCH_DOCUMENTS, 'batchnorm');
  assert.ok(bnHits.some((r) => r.doc.route === '#/lektion/batch-normalization'));
  const boxHits = searchDocuments(SEARCH_DOCUMENTS, 'tukey boxplot');
  assert.ok(boxHits.some((r) => r.doc.route === '#/lektion/boxplot-ausreisser'));
  const rerankHits = searchDocuments(SEARCH_DOCUMENTS, 'reranker');
  assert.ok(rerankHits.some((r) => r.doc.route === '#/lektion/bi-cross-encoder-rag'));
  const colbertHits = searchDocuments(SEARCH_DOCUMENTS, 'colbert');
  assert.ok(colbertHits.some((r) => r.doc.route === '#/lektion/bi-cross-encoder-rag'));
});

test('Exam engine: unanswered null stays offen (never graded right) & timer expiry works', () => {
  const qs = buildExamQuestions(ALL_EXAM_QUESTIONS, 5, () => 0.42);
  assert.equal(qs.length, 5);
  assert.equal(normalizeChoiceAnswer(null, 3), null);
  assert.equal(normalizeChoiceAnswer('', 3), null);
  assert.equal(normalizeChoiceAnswer(0, 3), 0);

  const emptyGrade = gradeExam(qs, [null, undefined, '', null, null]);
  assert.equal(emptyGrade.score, 0);
  assert.equal(emptyGrade.open.length, 5);
  assert.ok(emptyGrade.details.every((d) => d.status === 'offen'));

  const attempt = createExamAttempt(
    qs.map((q) => q.id),
    'kurztest',
    'alle',
    10_000,
    1
  );
  assert.equal(isAttemptExpired(attempt, 10_000 + 30_000), false);
  assert.equal(isAttemptExpired(attempt, 10_000 + 60_000), true);
  assert.ok(sanitizeExamAttempt(attempt));
  assert.equal(sanitizeExamAttempt({ questionIds: ['a', 'a'] }), null);
});

test('Curriculum integrity: all exam cases & Python exercises are consistent and solvable', () => {
  assert.equal(ALL_LESSONS.length, 43);
  assert.equal(ALL_EXAM_CASES.length, 19);
  assert.equal(ALL_FORMULAS.length, 38);
  assert.equal(ALL_GLOSSARY.length, 79);
  assert.equal(ALL_PYTHON_EXERCISES.length, 16);

  const provenanceLessons = ALL_LESSONS.filter((l) => l.provenance);
  assert.ok(provenanceLessons.length >= 9, 'Expected verified provenance on newly added & upgraded lessons');
  for (const l of provenanceLessons) {
    assert.ok(l.provenance!.paths.length >= 1, `Missing file paths on ${l.id}`);
  }
  const rerankerCase = ALL_EXAM_CASES.find((c) => c.id === 'rag-reranker-entscheidung-dqr6');
  assert.ok(rerankerCase && rerankerCase.provenance && rerankerCase.provenance.paths.length >= 2);

  for (const ex of ALL_PYTHON_EXERCISES) {
    const starterRun = runPython(ex.starter);
    assert.equal(
      starterRun.error === null && outputMatches(starterRun.output, ex.expected),
      false,
      `Starter code for ${ex.id} should not already pass`
    );
    const solutionRun = runPython(ex.solution);
    assert.equal(solutionRun.error, null, `Solution for ${ex.id} failed: ${solutionRun.error?.message}`);
    assert.equal(
      outputMatches(solutionRun.output, ex.expected),
      true,
      `Solution output for ${ex.id} did not match expected: ${solutionRun.output}`
    );
  }

  // Infinite loop safety
  const loopRun = runPython('while True:\n    pass', { maxSteps: 500 });
  assert.ok(loopRun.error && loopRun.error.kind === 'RuntimeError');
});

test('Course expansion: new lessons, cases, formulas and glossary are structurally valid', () => {
  const expansionLessonIds = [
    'statistik-grundlagen', 'csv-preprocessing', 'pruning-ensembles',
    'backpropagation-optimierer', 'cnn-faltung-pooling', 'sdlc-iso25010',
    'python-grundlagen-oop', 'regression-multilinear', 'reinforcement-grundlagen',
    'perzeptron-neuron', 'verzweigungen-verschachtelt',
    'vae-elbo', 'word2vec-skipgram', 'transformer-vertieft', 'llm-evaluation-m4',
    'agenten-skills-mcp', 'pdf-pipeline', 'resnet-superposition',
  ];
  for (const id of expansionLessonIds) {
    const lesson = ALL_LESSONS.find((l) => l.id === id);
    assert.ok(lesson, `Missing expansion lesson ${id}`);
    assert.ok(lesson!.provenance && lesson!.provenance.paths.length >= 1, `${id} needs provenance`);
    assert.ok(lesson!.steps.length >= 3, `${id} needs at least 3 steps`);
    assert.ok(lesson!.quiz.choices.length >= 2, `${id} quiz needs choices`);
    assert.ok(
      lesson!.quiz.correct >= 0 && lesson!.quiz.correct < lesson!.quiz.choices.length,
      `${id} quiz correct index out of range`
    );
    for (const task of lesson!.practiceTasks ?? []) {
      assert.ok(Number.isFinite(task.answer), `${id}/${task.id} answer must be finite`);
      assert.ok(task.solutionSteps.length >= 1, `${id}/${task.id} needs solution steps`);
    }
    if (lesson!.pythonExerciseId) {
      assert.ok(
        ALL_PYTHON_EXERCISES.some((e) => e.id === lesson!.pythonExerciseId),
        `${id} references unknown python exercise ${lesson!.pythonExerciseId}`
      );
    }
    if (lesson!.labId) {
      assert.ok(LAB_BY_ID.has(lesson!.labId), `${id} references unknown lab ${lesson!.labId}`);
    }
  }

  const expansionCaseIds = [
    'eisverkauf-regression-dqr5', 'statistik-boxplot-fall-dqr5', 'pruning-baum-fall-dqr5',
    'cnn-faltung-fall-dqr5', 'perzeptron-pizza-fall-dqr5', 'vae-fall-dqr6', 'word2vec-fall-dqr6',
    'llm-evaluation-fall-dqr6', 'agenten-pdf-fall-dqr6',
  ];
  for (const id of expansionCaseIds) {
    const examCase = ALL_EXAM_CASES.find((c) => c.id === id);
    assert.ok(examCase, `Missing expansion exam case ${id}`);
    assert.ok(examCase!.tasks.length >= 3, `${id} needs at least 3 tasks`);
    assert.ok(LAB_BY_ID.has(examCase!.labId), `${id} references unknown lab ${examCase!.labId}`);
    for (const task of examCase!.tasks) {
      assert.ok(Number.isFinite(task.answer), `${id} task answer must be finite`);
    }
  }

  assert.equal(new Set(ALL_FORMULAS.map((f) => f.id)).size, ALL_FORMULAS.length, 'Duplicate formula ids');
  assert.equal(new Set(ALL_GLOSSARY.map((g) => g.term)).size, ALL_GLOSSARY.length, 'Duplicate glossary terms');
  assert.ok(SEARCH_DOCUMENTS.length >= ALL_LESSONS.length + ALL_EXAM_CASES.length + ALL_FORMULAS.length + ALL_GLOSSARY.length);
});

test('Liquid nav dock scrub physics: rubber-band resistance, variable-width interpolation & stretch bounds', () => {
  // Inside bounds -> unmodified
  assert.equal(applyRubberBand(120, 50, 300), 120);
  // Past left/right bounds -> asymptotically damped and never exceeds maxStretch
  const leftPull = applyRubberBand(-50, 50, 300, 14);
  assert.ok(leftPull < 50 && leftPull > 36, `Expected left rubber band in (36, 50), got ${leftPull}`);
  const rightPull = applyRubberBand(900, 50, 300, 14);
  assert.ok(rightPull > 300 && rightPull < 314, `Expected right rubber band in (300, 314), got ${rightPull}`);

  // Variable-width desktop tabs
  const rects = [
    { left: 0, width: 100 },   // center 50
    { left: 104, width: 80 },  // center 144
    { left: 188, width: 92 },  // center 234
  ];

  assert.equal(findNearestTabIndex(48, rects), 0);
  assert.equal(findNearestTabIndex(140, rects), 1);
  assert.equal(findNearestTabIndex(240, rects), 2);

  // Midpoint between center 0 (50) and center 1 (144) is 97 -> width should interpolate to (100+80)/2 = 90
  const mid = computeScrubGeometry({ pointerX: 97, rects, velocityX: 0 });
  approx(mid.pillWidth, 90, 0.01);
  approx(mid.pillX, 97 - 45, 0.01);
  assert.ok(mid.scaleX > 1.04 && mid.scaleY > 1.05, 'Lens lifts subtly when held still');

  // High-speed swipe stretches horizontally and slightly squishes vertically within safe bounds
  const fast = computeScrubGeometry({ pointerX: 150, rects, velocityX: 2.0 });
  assert.ok(fast.scaleX > mid.scaleX && fast.scaleX <= 1.24, `Unexpected fast scaleX ${fast.scaleX}`);
  assert.ok(fast.scaleY < mid.scaleY && fast.scaleY >= 0.95, `Unexpected fast scaleY ${fast.scaleY}`);
  assert.ok(fast.glintPercent > 60 && fast.glintPercent <= 85);

  // Reduced motion keeps neutral 1:1 scale
  const reduced = computeScrubGeometry({ pointerX: 150, rects, velocityX: 2.0, reducedMotion: true });
  assert.equal(reduced.scaleX, 1);
  assert.equal(reduced.scaleY, 1);

  // Empty rects safety
  const empty = computeScrubGeometry({ pointerX: 100, rects: [] });
  assert.equal(empty.targetIndex, 0);
  assert.equal(empty.pillWidth, 0);
});

test('Scroll-reactive nav visibility: hides on downward scroll, reveals on upward scroll, guards edges & jitter', () => {
  const viewportHeight = 844;
  const documentHeight = 2600;

  // Stays visible near top (including negative iOS overscroll)
  let s = stepScrollNavVisibility(INITIAL_SCROLL_NAV_STATE, {
    scrollY: -20,
    viewportHeight,
    documentHeight,
  });
  assert.equal(s.visible, true);

  s = stepScrollNavVisibility(s, { scrollY: 40, viewportHeight, documentHeight });
  assert.equal(s.visible, true);

  // Small downward movement below hideThreshold doesn't flicker hide
  s = stepScrollNavVisibility(s, { scrollY: 60, viewportHeight, documentHeight });
  assert.equal(s.visible, true);

  // Intentional downward scroll past hideThreshold hides navigation
  s = stepScrollNavVisibility(s, { scrollY: 110, viewportHeight, documentHeight });
  assert.equal(s.visible, false);

  // Tiny upward jitter (< 10px) keeps it hidden
  s = stepScrollNavVisibility(s, { scrollY: 105, viewportHeight, documentHeight });
  assert.equal(s.visible, false);

  // Intentional upward scroll (>= 10px) immediately reveals navigation
  s = stepScrollNavVisibility(s, { scrollY: 92, viewportHeight, documentHeight });
  assert.equal(s.visible, true);

  // Scroll down again to hide, then verify reaching near bottom automatically reveals
  s = stepScrollNavVisibility(s, { scrollY: 320, viewportHeight, documentHeight });
  assert.equal(s.visible, false);
  s = stepScrollNavVisibility(s, {
    scrollY: documentHeight - viewportHeight - 10,
    viewportHeight,
    documentHeight,
  });
  assert.equal(s.visible, true);

  // Locked visible (scrubbing / search open / focus) never hides even on large downward scroll
  const locked = stepScrollNavVisibility(
    { visible: true, lastScrollY: 200, accumulatedDelta: 0 },
    { scrollY: 600, viewportHeight, documentHeight, lockedVisible: true }
  );
  assert.equal(locked.visible, true);
});

test('High-refresh-rate parity: 60Hz, 120Hz, and 240Hz produce identical spring and velocity response', () => {
  const cfg = { stiffness: 450, damping: 28, mass: 0.72, precision: 0.02, velocityPrecision: 0.05 };

  const simulateSpring = (hz: number, totalMs: number) => {
    const dt = 1000 / hz;
    const frames = Math.round(totalMs / dt);
    let state = { value: 0, velocity: 0, settled: false };
    for (let i = 0; i < frames; i += 1) {
      state = stepSpring1D(state, 200, dt, cfg);
    }
    return state;
  };

  // Mid-flight parity at 150ms across 60Hz, 120Hz, and 240Hz (within < 0.2px!)
  const s60 = simulateSpring(60, 150);
  const s120 = simulateSpring(120, 150);
  const s240 = simulateSpring(240, 150);
  assert.ok(Math.abs(s60.value - s240.value) < 0.25, `60Hz (${s60.value}) vs 240Hz (${s240.value}) drifted`);
  assert.ok(Math.abs(s120.value - s240.value) < 0.15, `120Hz (${s120.value}) vs 240Hz (${s240.value}) drifted`);

  // Clean rest convergence at 900ms so rAF loop sleeps at 0% CPU
  const settled240 = simulateSpring(240, 900);
  assert.equal(settled240.settled, true);
  assert.equal(settled240.value, 200);
  assert.equal(settled240.velocity, 0);

  // Continuous-time velocity smoothing parity for a constant 1.2 px/ms swipe over 50ms
  const simulateVel = (hz: number) => {
    const dt = 1000 / hz;
    const steps = Math.round(50 / dt);
    let v = 0;
    for (let i = 0; i < steps; i += 1) {
      v = smoothVelocity(v, 1.2 * dt, dt, 22);
    }
    return v;
  };
  const v60 = simulateVel(60);
  const v120 = simulateVel(120);
  const v240 = simulateVel(240);
  assert.ok(Math.abs(v60 - v240) < 0.02, `Velocity 60Hz (${v60}) vs 240Hz (${v240}) diverged`);
  assert.ok(Math.abs(v120 - v240) < 0.01, `Velocity 120Hz (${v120}) vs 240Hz (${v240}) diverged`);
});





test('Exam choice shuffling: seeded, stable, blind first option does not win', () => {
  const set1 = buildExamSet(ALL_EXAM_QUESTIONS, 10, 42);
  const set2 = buildExamSet(ALL_EXAM_QUESTIONS, 10, 42);
  assert.deepEqual(set1.questions.map((q) => [q.id, q.correct]), set2.questions.map((q) => [q.id, q.correct]));
  assert.deepEqual(set1.choiceOrders, set2.choiceOrders);
  // Correct answer is not always at position 1 (the P0 bug)
  const correctPositions = set1.questions.map((q) => q.correct);
  assert.ok(correctPositions.some((p) => p !== 0), 'Expected at least one correct answer away from position 0');
  assert.ok(correctPositions.some((p) => p > 0));
  // Blind "always first displayed option" must not score 10/10
  const blind = gradeExam(set1.questions, set1.questions.map(() => 0));
  assert.ok(blind.score < set1.questions.length, `Blind first-choice scored ${blind.score}/${set1.questions.length}`);
  // Every choiceOrder is a true permutation
  for (const q of set1.questions) {
    assert.deepEqual([...set1.choiceOrders[q.id]].sort((a, b) => a - b), [0, 1, 2, 3].slice(0, q.choices.length));
  }
  // Grading follows the displayed order; source questions are not mutated
  const base = ALL_EXAM_QUESTIONS[0];
  const before = { choices: [...base.choices], correct: base.correct };
  const shuffled = applyChoiceOrder(base, shuffleIndices(base.choices.length, createSeededRandom(7)));
  assert.deepEqual({ choices: base.choices, correct: base.correct }, before);
  assert.equal(shuffled.choices[shuffled.correct], before.choices[before.correct]);
  // Attempt round-trip: stored orders rebuild exactly the same display
  const attempt = sanitizeExamAttempt({
    questionIds: set1.questions.map((q) => q.id),
    answers: set1.questions.map(() => null),
    mode: 'kurztest', stageFilter: 'alle', startedAt: 1000, endsAt: 999999,
    choiceOrders: set1.choiceOrders, seed: 42,
  });
  assert.ok(attempt);
  const rebuilt = resolveAttemptQuestions(attempt!, new Map(ALL_EXAM_QUESTIONS.map((q) => [q.id, q])));
  assert.deepEqual(rebuilt.map((q) => [q.id, q.choices, q.correct]), set1.questions.map((q) => [q.id, q.choices, q.correct]));
  // Duplicate / out-of-range orders are dropped, not trusted
  const bad = sanitizeExamAttempt({ questionIds: ['a'], answers: [null], mode: 'ueben', choiceOrders: { a: [0, 0, 2] } });
  assert.ok(bad && bad.choiceOrders === undefined);
  // buildExamQuestions with a fixed RNG is deterministic too
  assert.deepEqual(
    buildExamQuestions(ALL_EXAM_QUESTIONS, 5, createSeededRandom(99)).map((q) => q.id),
    buildExamQuestions(ALL_EXAM_QUESTIONS, 5, createSeededRandom(99)).map((q) => q.id)
  );
  assert.ok(hashSeed('a') !== hashSeed('b'));
});

test('Python strict grading: numeric tokens, not substrings', () => {
  assert.equal(gradePythonOutput('2', ['2']).pass, true);
  assert.equal(gradePythonOutput('12', ['2']).pass, false);
  assert.equal(gradePythonOutput('print(12)', ['2']).pass, false);
  assert.equal(gradePythonOutput('0.7071067811865476', ['0.7071']).pass, true);
  assert.equal(gradePythonOutput('6144\n4.6875', ['6144', '4.6875']).pass, true);
  assert.equal(gradePythonOutput('6144', ['6144', '4.6875']).pass, false);
  assert.equal(gradePythonOutput('Wert: 0,5', ['0.5']).pass, true); // German decimal comma in output is accepted
  // Equivalent solution: extra output lines are fine
  assert.equal(gradePythonOutput('Ergebnis\n2\nfertig', ['2']).pass, true);
  // Every real exercise solution passes strict grading
  for (const ex of ALL_PYTHON_EXERCISES) {
    const run = runPython(ex.solution);
    assert.equal(run.error, null, `${ex.id} solution errored`);
    assert.equal(gradePythonOutput(run.output, ex.expected).pass, true, `${ex.id} strict grade failed: ${run.output}`);
  }
});

test('Search: typo without umlaut / missing letter still finds Überanpassung', () => {
  assert.ok(searchDocuments(SEARCH_DOCUMENTS, 'uberapassung').length >= 1);
  assert.ok(searchDocuments(SEARCH_DOCUMENTS, 'ueberanpassung').length >= 1);
  assert.ok(searchDocuments(SEARCH_DOCUMENTS, 'Recall').length >= 1);
  assert.ok(searchDocuments(SEARCH_DOCUMENTS, 'Trefferquote').length >= 1);
});

test('Competence matrix: unique ids, lesson references exist, formats separated', () => {
  assert.equal(new Set(COMPETENCE_MATRIX.map((e) => e.id)).size, COMPETENCE_MATRIX.length);
  for (const e of COMPETENCE_MATRIX) {
    assert.ok(['belegt', 'kursbezogen belegt', 'ergaenzend', 'offen'].includes(e.coverage), e.id);
    assert.ok(e.source.length > 5 && e.learningGoal.length > 10, e.id);
    for (const lid of e.lessonIds) assert.ok(ALL_LESSONS.some((l) => l.id === lid), `${e.id} -> ${lid}`);
  }
  assert.deepEqual(EXAM_FORMATS.map((f) => f.profile).sort(), ['dqr5', 'dqr6', 'zq']);
  assert.match(EXAM_FORMATS.find((f) => f.profile === 'zq')!.duration, /60/);
});

test('Case draft sanitization keeps valid drafts, rejects corrupt ones', () => {
  const ok = sanitizeCaseDraft({ inputs: ['0,5', ''], notes: { 0: 'Begründung' }, checkedRubric: { '0-1': true }, updatedAt: 5 });
  assert.deepEqual(ok?.inputs, ['0,5', '']);
  assert.equal(sanitizeCaseDraft({ inputs: 'kaputt' }), null);
  assert.equal(sanitizeCaseDraft(null), null);
  assert.equal(sanitizeCaseDraft({ inputs: [1] }), null);
});

const ROUTE_CATALOG = {
  lessonIds: new Set(ALL_LESSONS.map((l) => l.id)),
  labIds: new Set(LAB_BY_ID.keys()),
  caseIds: new Set(ALL_EXAM_CASES.map((c) => c.id)),
  pythonIds: new Set(ALL_PYTHON_EXERCISES.map((e) => e.id)),
};

test('Routing: unknown IDs become not-found, valid old links keep working', () => {
  assert.deepEqual(parseHash('#/lektion/gibts-nicht', ROUTE_CATALOG), { view: 'not-found', path: '/lektion/gibts-nicht' });
  assert.deepEqual(parseHash('#/labor/gibts-nicht', ROUTE_CATALOG).view, 'not-found');
  assert.deepEqual(parseHash('#/fall/gibts-nicht', ROUTE_CATALOG).view, 'not-found');
  assert.deepEqual(parseHash('#/python/gibts-nicht', ROUTE_CATALOG).view, 'not-found');
  assert.deepEqual(parseHash('#/lektion', ROUTE_CATALOG).view, 'not-found');
  assert.deepEqual(parseHash('#/unbekannt', ROUTE_CATALOG).view, 'not-found');
  assert.deepEqual(parseHash('#/lektion/landkarte', ROUTE_CATALOG), { view: 'lesson', id: 'landkarte', variant: 0 });
  assert.deepEqual(parseHash('#/lektion/landkarte?v=2', ROUTE_CATALOG), { view: 'lesson', id: 'landkarte', variant: 2 });
  assert.deepEqual(parseHash('#/fall/rag-kundenservice-dqr6', ROUTE_CATALOG), { view: 'exam', tab: 'faelle', caseId: 'rag-kundenservice-dqr6' });
  assert.deepEqual(parseHash('#/pruefung?tab=ihk', ROUTE_CATALOG), { view: 'exam', tab: 'ihk', caseId: null });
  assert.deepEqual(parseHash('#/python/erste-zeile', ROUTE_CATALOG), { view: 'python', id: 'erste-zeile' });
  assert.deepEqual(parseHash(wissenHash('formeln', 'sigmoid'), ROUTE_CATALOG), { view: 'wissen', tab: 'formeln', query: 'sigmoid', stage: 'alle' });
  assert.deepEqual(parseHash(wissenHash('glossar', 'PCA', 'dqr5'), ROUTE_CATALOG), { view: 'wissen', tab: 'glossar', query: 'PCA', stage: 'dqr5' });
  assert.deepEqual(parseHash('#/heft', ROUTE_CATALOG), { view: 'wissen', tab: 'heft', query: '', stage: 'alle' });
  assert.deepEqual(parseHash('#/karten', ROUTE_CATALOG), { view: 'wissen', tab: 'karten', query: '', stage: 'alle' });
  assert.deepEqual(parseHash('', ROUTE_CATALOG), { view: 'home' });
});

test('Python grading: fixed print fails changed cases, real computation passes', async () => {
  const zscore = ALL_PYTHON_EXERCISES.find((e) => e.id === 'erste-zeile')!;
  assert.ok(zscore.testCases?.length, 'z-score exercise needs changed test cases');
  const runner = async (code: string) => runPython(code);
  const fixed = await gradePythonExercise('print(2)', zscore, runner);
  assert.equal(fixed.pass, false, 'print(2) must not count as solved');
  assert.ok(fixed.cases.length > 1 && fixed.cases.slice(1).every((c) => !c.pass));
  const solved = await gradePythonExercise(zscore.solution, zscore, runner);
  assert.equal(solved.pass, true, JSON.stringify(solved.cases));
  assert.equal(replaceAssignments('x = 80', { y: 1 }), null);
  assert.equal(replaceAssignments('x = 80\nprint(x)', { x: 50 }), 'x = 50\nprint(x)');
});

test('Backup: roundtrip keeps drafts/code, invalid files are rejected without state', () => {
  const state = sanitizePersistedState(
    { doneLessons: ['landkarte'], pythonDone: ['erste-zeile'], pythonCode: { 'erste-zeile': 'print(2)' }, caseDrafts: { 'zq-b-chancen-ethik': { inputs: ['82'], notes: {}, checkedRubric: {}, showSolutionIdx: {}, updatedAt: 42 } }, mistakes: [{ id: 'm1', errorType: 'pca-varianz', lessonId: 'pca-varianz', wrongCount: 1, resolvedCount: 0, lastWrongAt: 1000, lastWrongNote: '', nextVariantIndex: 1 }] },
    ROUTE_CATALOG.lessonIds
  );
  const env = createBackup(state, 12345);
  const preview = previewBackup(env, ROUTE_CATALOG.lessonIds);
  assert.deepEqual(preview, { exportedAt: 12345, doneLessons: 1, mistakes: 1, caseDrafts: 1, pythonDone: 1, pythonCodeEntries: 1, hasRunningExam: false, hasFinishedExam: false });
  const restored = parseBackup(env, ROUTE_CATALOG.lessonIds);
  assert.equal(restored?.doneLessons.length, 1);
  assert.equal(restored?.caseDrafts['zq-b-chancen-ethik']?.inputs[0], '82');
  assert.equal(parseBackup({ ...env, format: 'kaputt' }, ROUTE_CATALOG.lessonIds), null);
  assert.equal(parseBackup({ ...env, version: 99 }, ROUTE_CATALOG.lessonIds), null);
  assert.equal(parseBackup(null, ROUTE_CATALOG.lessonIds), null);
  assert.equal(previewBackup({ format: 'kaputt' }, ROUTE_CATALOG.lessonIds), null);
});

test('Mistakes: every error type maps to a real lesson; spaced review uses fixed 24h rule', () => {
  // Sampled error types resolve via lessonForErrorType to existing lessons.
  const lessonIds = new Set(ALL_LESSONS.map((l) => l.id));
  const types = ['precision-recall-verwechselt', 'pca-varianz', 'lora-parameter', 'rag-evaluation', 'grundlagen-konzept', 'cross-entropy-loss'] as const;
  for (const t of types) {
    const lid = lessonForErrorType(t);
    assert.ok(lid && lessonIds.has(lid), `${t} -> ${lid}`);
  }
  const base = { id: 'm', errorType: 'pca-varianz' as const, lessonId: 'pca-varianz', wrongCount: 1, resolvedCount: 1, lastWrongAt: 1_000_000, lastWrongNote: '', nextVariantIndex: 2 };
  assert.equal(isSpacedReviewDue(base, 1_000_000 + 23 * 3_600_000), false);
  assert.equal(isSpacedReviewDue(base, 1_000_000 + 24 * 3_600_000), true);
  assert.equal(isSpacedReviewDue({ ...base, resolvedCount: 0 }, 1_000_000), true);
});

test('Competence matrix: caseIds exist and new starter cases are valid', () => {
  for (const e of COMPETENCE_MATRIX) {
    for (const cid of e.caseIds ?? []) {
      const c = ALL_EXAM_CASES.find((x) => x.id === cid);
      assert.ok(c, `${e.id} -> unknown case ${cid}`);
      assert.ok(c.tasks.length >= 2 && c.reasoning?.length, `${cid} needs numeric tasks and reasoning`);
      for (const t of c.tasks) assert.ok(Number.isFinite(t.answer), `${cid} task answer finite`);
    }
  }
});

test('Lernheft, Karteikarten, flashcardProgress & Python autocomplete integrity', () => {
  // Every lesson has a complete Hefteintrag
  assert.equal(ALL_STUDY_NOTES.length, ALL_LESSONS.length);
  for (const n of ALL_STUDY_NOTES) {
    assert.ok(n.merksatz.length > 10, `Empty merksatz on ${n.id}`);
    assert.ok(n.stichpunkte.length >= 2, `Expected >=2 bullet points on ${n.id}`);
    assert.ok(n.pruefungstipp.length > 10, `Empty pruefungstipp on ${n.id}`);
  }

  // Unique flashcard IDs and valid fields
  assert.ok(ALL_FLASHCARDS.length >= 30);
  assert.equal(new Set(ALL_FLASHCARDS.map((c) => c.id)).size, ALL_FLASHCARDS.length);

  // flashcardProgress sanitization + backup roundtrip
  const state = sanitizePersistedState(
    {
      doneLessons: ['landkarte'],
      flashcardProgress: {
        'fc-leakage': { box: 3, lastReviewedAt: 1000 },
        'bad-box': { box: 99, lastReviewedAt: 1000 },
      },
    },
    ROUTE_CATALOG.lessonIds
  );
  assert.deepEqual(state.flashcardProgress, {
    'fc-leakage': { box: 3, lastReviewedAt: 1000 },
  });
  const restored = parseBackup(createBackup(state, 5000), ROUTE_CATALOG.lessonIds);
  assert.equal(restored?.flashcardProgress['fc-leakage']?.box, 3);

  // Python autocomplete finds builtins, math helpers, and user-defined variables
  const acBuiltin = getCompletions('pr', 2);
  assert.ok(acBuiltin.items.some((i) => i.label === 'print'));
  const acMath = getCompletions('math.sq', 7);
  assert.ok(acMath.items.some((i) => i.label === 'math.sqrt'));
  const acVar = getCompletions('schwelle = 0.5\nsch', 18);
  assert.ok(acVar.items.some((i) => i.label === 'schwelle' && i.kind === 'variable'));

  // Active function signature help
  const help = getActiveFunctionHelp('round(val, ', 11);
  assert.equal(help?.label, 'round');
  assert.ok(help?.signature?.includes('round('));

  // Extra exam cases are valid & unique
  assert.equal(new Set(ALL_EXAM_CASES.map((c) => c.id)).size, ALL_EXAM_CASES.length);
  assert.equal(new Set(ALL_EXAM_QUESTIONS.map((q) => q.id)).size, ALL_EXAM_QUESTIONS.length);
});
