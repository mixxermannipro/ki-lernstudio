import type { DifficultyLevel, DqrStage } from '../types/learning';

export type SearchItemKind =
  | 'lektion'
  | 'aufgabe'
  | 'labor'
  | 'fall'
  | 'formel'
  | 'glossar'
  | 'python';

export interface SearchDocument {
  id: string;
  kind: SearchItemKind;
  title: string;
  subtitle: string;
  body: string;
  stage?: DqrStage;
  level?: DifficultyLevel;
  sourceId?: string;
  route: string;
  keywords?: string[];
}

export interface SearchResult {
  doc: SearchDocument;
  score: number;
  matchedTerms: string[];
}

export interface SearchFilters {
  stage?: 'alle' | DqrStage;
  level?: 'alle' | DifficultyLevel;
  kind?: 'alle' | SearchItemKind;
}

const SYNONYMS: Record<string, string[]> = {
  ueberanpassung: ['overfitting', 'pruning', 'generalisierung', 'entscheidungsbaum'],
  overfitting: ['ueberanpassung', 'generalisierung', 'pruning'],
  unteranpassung: ['underfitting', 'bias'],
  verwechslungsmatrix: ['confusion', 'matrix', 'tp', 'fp', 'fn', 'tn'],
  konfusionsmatrix: ['confusion', 'matrix', 'precision', 'recall', 'f1'],
  genauigkeit: ['accuracy', 'precision', 'recall', 'metrik'],
  trefferquote: ['recall', 'sensitivitaet'],
  fehlalarm: ['fp', 'fehlerkosten', 'schwellenwert'],
  schwelle: ['schwellenwert', 'threshold', 'sigmoid', 'roc'],
  einbettung: ['embedding', 'word2vec', 'vektor', 'kosinus'],
  vektor: ['embedding', 'kosinus', 'skalarprodukt', 'norm'],
  kosinus: ['cosine', 'embedding', 'word2vec', 'aehnlichkeit'],
  faltung: ['cnn', 'kernel', 'stride', 'padding', 'pytorch'],
  bild: ['cnn', 'vit', 'vision', 'patch', 'kamera'],
  zeitreihe: ['arima', 'sarima', 'adf', 'drift', 'differenzierung', 'saison'],
  prognose: ['zeitreihe', 'regression', 'drift', 'mae', 'rmse'],
  streuung: ['varianz', 'standardabweichung', 'iqr', 'boxplot', 'tukey'],
  ausreisser: ['boxplot', 'tukey', 'robust', 'dbscan', 'anomalie'],
  skalieren: ['skalierung', 'minmax', 'zscore', 'standardisierung', 'robust'],
  leck: ['leakage', 'datenleck', 'aufteilung', 'split'],
  dimensionsreduktion: ['pca', 'eigenwert', 'varianz', 'autoencoder'],
  anomalie: ['autoencoder', 'rekonstruktion', 'mse', 'ausreisser'],
  aufmerksamkeit: ['attention', 'transformer', 'softmax', 'maske', 'kausal'],
  maske: ['attention', 'kausal', 'decoder', 'transformer'],
  adapter: ['lora', 'rang', 'finetuning', 'anpassung'],
  suche: ['rag', 'retrieval', 'precision@k', 'recall@k', 'mrr', 'embedding'],
  treue: ['faithfulness', 'rag', 'halluzination', 'kontext'],
  drift: ['kovariatendrift', 'konzeptdrift', 'betrieb', 'monitoring'],
  agent: ['langgraph', 'graph', 'werkzeug', 'zustand'],
  pdf: ['extraktion', 'ocr', 'dokument', 'aufbereitung'],
  baum: ['entscheidungsbaum', 'gini', 'entropie', 'pruning', 'random forest', 'bagging', 'boosting'],
  bagging: ['bootstrap', 'random forest', 'ensemble', 'varianz', 'baum'],
  boosting: ['ensemble', 'baum', 'random forest', 'sequenziell'],
  batchnorm: ['batch normalization', 'normalisierung', 'gamma', 'beta', 'running stats', 'pytorch'],
  normalisierung: ['batchnorm', 'batch normalization', 'skalierung', 'zscore'],
  boxplot: ['quartil', 'iqr', 'tukey', 'whisker', 'ausreisser', 'median'],
  quartil: ['boxplot', 'iqr', 'q1', 'q3', 'median', 'whisker'],
  iqr: ['interquartilsabstand', 'boxplot', 'tukey', 'ausreisser'],
  reranker: ['cross-encoder', 'crossencoder', 'bi-encoder', 'two-stage', 'rag', 'precision'],
  crossencoder: ['cross-encoder', 'reranker', 'bi-encoder', 'rag', 'colbert'],
  biencoder: ['bi-encoder', 'embedding', 'recall', 'reranker', 'rag'],
  colbert: ['late interaction', 'maxsim', 'bi-encoder', 'cross-encoder', 'rag'],
  perplexity: ['cross-entropy', 'loss', 'logarithmus', 'transformer', 'next-token'],
  harness: ['verifikation', 'sdd', 'testen', 'endogen', 'agent'],
  nachbar: ['knn', 'distanz', 'euklidisch', 'manhattan'],
  kosten: ['fehlerkosten', 'oekonomie', 'defekt', 'entscheidung'],
  recht: ['datenschutz', 'vertrag', 'agb', 'urheberrecht', 'ihk'],
  pruefung: ['ihk', 'kurztest', 'fall', 'operatoren', 'klausur'],
  code: ['python', 'simulator', 'schleife', 'funktion'],
};

export function normalizeGerman(input: string): string {
  return input
    .toLocaleLowerCase('de')
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9@._\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Lightweight Levenshtein distance capped at maxDist for typo-tolerant matching */
function editDistanceCapped(a: string, b: string, maxDist = 2): number {
  if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
  if (a === b) return 0;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const curr = [i];
    let minInRow = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      const val = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      curr.push(val);
      if (val < minInRow) minInRow = val;
    }
    if (minInRow > maxDist) return maxDist + 1;
    prev = curr;
  }
  return prev[b.length];
}

function expandTerm(term: string): string[] {
  const expanded = new Set<string>([term]);
  for (const [key, list] of Object.entries(SYNONYMS)) {
    const nearKey =
      key === term ||
      (term.length >= 4 && key.startsWith(term)) ||
      (term.length >= 5 && editDistanceCapped(term, key, 2) <= 2);
    if (nearKey) list.forEach((syn) => expanded.add(syn));
  }
  return [...expanded];
}

export function searchDocuments(
  docs: SearchDocument[],
  rawQuery: string,
  filters: SearchFilters = {},
  limit = 40
): SearchResult[] {
  const filtered = docs.filter((doc) => {
    if (filters.stage && filters.stage !== 'alle' && doc.stage && doc.stage !== filters.stage) {
      return false;
    }
    if (filters.level && filters.level !== 'alle' && doc.level && doc.level !== filters.level) {
      return false;
    }
    if (filters.kind && filters.kind !== 'alle' && doc.kind !== filters.kind) {
      return false;
    }
    return true;
  });

  const normalizedQuery = normalizeGerman(rawQuery);
  if (!normalizedQuery) {
    return filtered.slice(0, limit).map((doc) => ({ doc, score: 1, matchedTerms: [] }));
  }

  const queryTerms = normalizedQuery.split(' ').filter(Boolean);
  const results: SearchResult[] = [];

  for (const doc of filtered) {
    const titleNorm = normalizeGerman(doc.title);
    const subtitleNorm = normalizeGerman(doc.subtitle);
    const sourceNorm = normalizeGerman(doc.sourceId ?? '');
    const keywordsNorm = normalizeGerman((doc.keywords ?? []).join(' '));
    const bodyNorm = normalizeGerman(doc.body);
    const allTokens = `${titleNorm} ${subtitleNorm} ${keywordsNorm} ${sourceNorm}`
      .split(' ')
      .filter((t) => t.length >= 3);

    let totalScore = 0;
    const matchedTerms: string[] = [];
    let allTermsMatched = true;

    for (const term of queryTerms) {
      let termBest = 0;
      const candidates = expandTerm(term);

      for (let cIdx = 0; cIdx < candidates.length; cIdx++) {
        const cand = candidates[cIdx];
        const isDirect = cIdx === 0;
        const mult = isDirect ? 1 : 0.62;

        if (sourceNorm && sourceNorm === cand) {
          termBest = Math.max(termBest, 120 * mult);
        } else if (titleNorm === cand) {
          termBest = Math.max(termBest, 110 * mult);
        } else if (titleNorm.startsWith(cand)) {
          termBest = Math.max(termBest, 85 * mult);
        } else if (titleNorm.includes(cand)) {
          termBest = Math.max(termBest, 65 * mult);
        } else if (keywordsNorm.includes(cand)) {
          termBest = Math.max(termBest, 52 * mult);
        } else if (subtitleNorm.includes(cand)) {
          termBest = Math.max(termBest, 42 * mult);
        } else if (bodyNorm.includes(cand)) {
          termBest = Math.max(termBest, 24 * mult);
        } else if (isDirect && cand.length >= 5) {
          // Typo-tolerant fallback against title/keyword tokens
          const fuzzyHit = allTokens.some((tok) => editDistanceCapped(cand, tok, cand.length >= 7 ? 2 : 1) <= (cand.length >= 7 ? 2 : 1));
          if (fuzzyHit) {
            termBest = Math.max(termBest, 32);
          }
        }
      }

      if (termBest > 0) {
        totalScore += termBest;
        matchedTerms.push(term);
      } else {
        allTermsMatched = false;
      }
    }

    if (allTermsMatched && totalScore > 0) {
      // Slight priority boost for lessons, labs, and exam cases over raw glossary entries
      const kindBonus: Record<SearchItemKind, number> = {
        lektion: 8,
        labor: 7,
        aufgabe: 6,
        fall: 6,
        formel: 4,
        python: 4,
        glossar: 2,
      };
      results.push({
        doc,
        score: totalScore + kindBonus[doc.kind],
        matchedTerms,
      });
    }
  }

  return results.sort((a, b) => b.score - a.score || a.doc.title.localeCompare(b.doc.title, 'de')).slice(0, limit);
}

export const KIND_LABELS: Record<SearchItemKind, string> = {
  lektion: 'Lektion',
  aufgabe: 'Rechenaufgabe',
  labor: 'Labor',
  fall: 'Prüfungsfall',
  formel: 'Formel',
  glossar: 'Glossar',
  python: 'Python',
};
