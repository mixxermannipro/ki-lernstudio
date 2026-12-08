// Feedback als vorausgefülltes GitHub-Issue. Kein Backend, kein Token, keine Kosten.
// Der Link öffnet github.com/issues/new; der Absender braucht einen GitHub-Account.
export const REPO = 'https://github.com/mixxermannipro/ki-lernstudio';
export const FEEDBACK_KINDS = {
  bug: { id: 'bug', label: 'Fehler melden', githubLabel: 'bug', titlePrefix: '[Fehler] ' },
  wunsch: { id: 'wunsch', label: 'Wunsch / Idee', githubLabel: 'feedback', titlePrefix: '[Wunsch] ' },
  lerninhalt: { id: 'lerninhalt', label: 'Lerninhalt', githubLabel: 'lerninhalt', titlePrefix: '[Lerninhalt] ' },
};
export function feedbackUrl(kind, context = {}) {
  const def = FEEDBACK_KINDS[kind] ?? FEEDBACK_KINDS.wunsch;
  const page = context.page ?? 'Startseite';
  const lesson = context.lesson ? `\nLektion: ${context.lesson}` : '';
  const body = `Seite: ${page}${lesson}\nAdresse: ${context.url ?? ''}\n\nWas ist aufgefallen?\n\nWas soll stattdessen passieren?\n`;
  const params = new URLSearchParams({
    labels: def.githubLabel,
    title: def.titlePrefix + (context.title ?? page),
    body,
  });
  return `${REPO}/issues/new?${params.toString()}`;
}
export function feedbackLinks(context = {}) {
  return Object.values(FEEDBACK_KINDS).map((kind) =>
    `<a class="secondary" target="_blank" rel="noopener" href="${feedbackUrl(kind.id, context)}">${kind.label}</a>`).join('');
}
