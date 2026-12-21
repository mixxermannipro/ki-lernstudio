import type { ExamStudioTab } from '../components/ExamStudioView';

export type WissenTab = 'heft' | 'karten' | 'formeln' | 'glossar';

export type RouteView =
  | { view: 'home' }
  | { view: 'lesson'; id: string; variant: number }
  | { view: 'lab'; id: string }
  | { view: 'exam'; tab: ExamStudioTab; caseId: string | null }
  | { view: 'python'; id: string | null }
  | { view: 'wissen'; tab: WissenTab; query: string; stage: 'alle' | 'dqr5' | 'dqr6' }
  | { view: 'not-found'; path: string };

export interface RouteCatalog {
  lessonIds: ReadonlySet<string>;
  labIds: ReadonlySet<string>;
  caseIds: ReadonlySet<string>;
  pythonIds: ReadonlySet<string>;
}

function parseVariant(raw: string | null): number {
  const n = Number(raw ?? '0');
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
}

/**
 * Parses a hash route. Unknown top-level routes AND unknown lesson/lab/case/
 * Python IDs become an explicit not-found route instead of silently showing
 * the first catalog entry. Valid old links keep working unchanged.
 */
export function parseHash(rawHash: string, catalog: RouteCatalog): RouteView {
  const clean = (rawHash || '#/').replace(/^#/, '');
  const [pathPart, queryPart = ''] = clean.split('?');
  const params = new URLSearchParams(queryPart);
  const segs = pathPart.split('/').filter(Boolean);

  if (segs.length === 0) return { view: 'home' };

  if (segs[0] === 'lektion') {
    if (!segs[1] || !catalog.lessonIds.has(segs[1])) {
      return { view: 'not-found', path: clean };
    }
    return { view: 'lesson', id: segs[1], variant: parseVariant(params.get('v')) };
  }
  if (segs[0] === 'labor') {
    if (!segs[1] || !catalog.labIds.has(segs[1])) {
      return { view: 'not-found', path: clean };
    }
    return { view: 'lab', id: segs[1] };
  }
  if (segs[0] === 'pruefung') {
    const rawTab = params.get('tab');
    const tab: ExamStudioTab =
      rawTab === 'fehler' || rawTab === 'faelle' || rawTab === 'ihk' ? rawTab : 'kurztest';
    return { view: 'exam', tab, caseId: null };
  }
  if (segs[0] === 'fall') {
    if (!segs[1] || !catalog.caseIds.has(segs[1])) {
      return { view: 'not-found', path: clean };
    }
    return { view: 'exam', tab: 'faelle', caseId: segs[1] };
  }
  if (segs[0] === 'python') {
    if (segs[1] && !catalog.pythonIds.has(segs[1])) {
      return { view: 'not-found', path: clean };
    }
    return { view: 'python', id: segs[1] ?? null };
  }
  if (segs[0] === 'heft' || segs[0] === 'karten' || segs[0] === 'wissen' || segs[0] === 'formeln' || segs[0] === 'glossar') {
    const rawTab = params.get('tab');
    const tab: WissenTab =
      segs[0] === 'heft' || rawTab === 'heft'
        ? 'heft'
        : segs[0] === 'karten' || rawTab === 'karten'
          ? 'karten'
          : segs[0] === 'glossar' || rawTab === 'glossar'
            ? 'glossar'
            : 'formeln';
    const rawStage = params.get('stage');
    const stage = rawStage === 'dqr5' || rawStage === 'dqr6' ? rawStage : 'alle';
    return { view: 'wissen', tab, query: params.get('q') ?? '', stage };
  }
  return { view: 'not-found', path: clean };
}

export function wissenHash(tab: WissenTab, query: string, stage?: 'alle' | 'dqr5' | 'dqr6'): string {
  const params = new URLSearchParams();
  params.set('tab', tab);
  if (query) params.set('q', query);
  if (stage && stage !== 'alle') params.set('stage', stage);
  return `#/wissen?${params.toString()}`;
}

export function lessonHash(id: string, variant = 0): string {
  return variant > 0 ? `#/lektion/${id}?v=${variant}` : `#/lektion/${id}`;
}
