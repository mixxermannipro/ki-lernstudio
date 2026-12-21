import { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles } from 'lucide-react';
import {
  getActiveFunctionHelp,
  getCompletions,
  type CompletionItem,
  type CompletionKind,
} from '../data/pythonAutocomplete';
import { SPRING_SNAPPY } from '../lib/motion';

interface PythonCodeEditorProps {
  id?: string;
  value: string;
  onChange: (next: string) => void;
  onRunCheck?: () => void;
}

const KEYWORDS = new Set([
  'def', 'return', 'if', 'elif', 'else', 'for', 'while', 'in', 'not', 'and', 'or',
  'import', 'from', 'as', 'class', 'pass', 'break', 'continue', 'True', 'False', 'None',
  'try', 'except', 'finally', 'with', 'lambda', 'yield',
]);

const BUILTINS = new Set([
  'print', 'len', 'sum', 'round', 'abs', 'min', 'max', 'range', 'sorted',
  'zip', 'enumerate', 'float', 'int', 'str', 'list', 'dict', 'set', 'type', 'bool',
]);

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function highlightPython(code: string): string {
  const tokenRe = /(#[^\n]*|f?(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b\d+(?:\.\d+)?\b|\b[a-zA-Z_]\w*\b)/g;
  let result = '';
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = tokenRe.exec(code)) !== null) {
    result += escapeHtml(code.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith('#')) {
      result += `<span class="py-com">${escapeHtml(tok)}</span>`;
    } else if (tok.startsWith('"') || tok.startsWith("'") || tok.startsWith('f"') || tok.startsWith("f'")) {
      result += `<span class="py-str">${escapeHtml(tok)}</span>`;
    } else if (/^\d/.test(tok)) {
      result += `<span class="py-num">${escapeHtml(tok)}</span>`;
    } else if (KEYWORDS.has(tok)) {
      result += `<span class="py-kw">${escapeHtml(tok)}</span>`;
    } else if (BUILTINS.has(tok)) {
      result += `<span class="py-bi">${escapeHtml(tok)}</span>`;
    } else {
      const nextChar = code[m.index + tok.length];
      if (nextChar === '(') {
        result += `<span class="py-fn">${escapeHtml(tok)}</span>`;
      } else {
        result += escapeHtml(tok);
      }
    }
    last = m.index + tok.length;
  }
  result += escapeHtml(code.slice(last));
  // Trailing newline keeps <pre> height synced with <textarea>
  return result + '\n';
}

const KIND_LABELS: Record<CompletionKind, string> = {
  keyword: 'Keyword',
  builtin: 'Builtin',
  math: 'math',
  method: 'Methode',
  variable: 'Lokal',
  snippet: 'Snippet',
};

export function PythonCodeEditor({
  id = 'python-editor',
  value,
  onChange,
  onRunCheck,
}: PythonCodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);

  const [cursorPos, setCursorPos] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(0);

  const highlighted = useMemo(() => highlightPython(value), [value]);
  const lineCount = useMemo(() => value.split('\n').length, [value]);

  const query = useMemo(
    () => (menuOpen ? getCompletions(value, cursorPos, 7) : { token: '', startIndex: cursorPos, items: [] }),
    [menuOpen, value, cursorPos]
  );

  const signatureHelp = useMemo(
    () => getActiveFunctionHelp(value, cursorPos),
    [value, cursorPos]
  );

  const syncScroll = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    if (preRef.current) {
      preRef.current.scrollTop = ta.scrollTop;
      preRef.current.scrollLeft = ta.scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = ta.scrollTop;
    }
  };

  const applyCompletion = (item: CompletionItem) => {
    const ta = textareaRef.current;
    const { startIndex } = getCompletions(value, cursorPos, 7);
    const replaceFrom = item.kind === 'method' && value[cursorPos - 1] === '.'
      ? cursorPos - 1
      : startIndex;
    const before = value.slice(0, replaceFrom);
    const after = value.slice(cursorPos);
    const next = before + item.insertText + after;
    const nextCursor = before.length + item.insertText.length;
    onChange(next);
    setMenuOpen(false);
    setSelectedIdx(0);
    window.requestAnimationFrame(() => {
      if (ta) {
        ta.focus();
        ta.selectionStart = ta.selectionEnd = nextCursor;
        setCursorPos(nextCursor);
      }
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const nextVal = e.target.value;
    const pos = e.target.selectionStart ?? nextVal.length;
    onChange(nextVal);
    setCursorPos(pos);
    const res = getCompletions(nextVal, pos, 7);
    setMenuOpen(res.items.length > 0 && res.token.length >= 2);
    setSelectedIdx(0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const ta = e.currentTarget;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;

    // Ctrl+Space explicitly opens autocomplete
    if (e.ctrlKey && e.code === 'Space') {
      e.preventDefault();
      setCursorPos(start);
      setMenuOpen(true);
      setSelectedIdx(0);
      return;
    }

    // Navigate active autocomplete popover
    if (menuOpen && query.items.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIdx((i) => (i + 1) % query.items.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIdx((i) => (i - 1 + query.items.length) % query.items.length);
        return;
      }
      if (e.key === 'Tab' || e.key === 'Enter') {
        e.preventDefault();
        applyCompletion(query.items[selectedIdx] ?? query.items[0]);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setMenuOpen(false);
        return;
      }
    }

    if (e.key === 'Escape') {
      ta.blur();
      return;
    }

    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      onRunCheck?.();
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      if (e.shiftKey) {
        const before = value.slice(0, start);
        const lineStart = before.lastIndexOf('\n') + 1;
        const spaces = /^ */.exec(value.slice(lineStart))?.[0].length ?? 0;
        const remove = Math.min(4, spaces);
        if (remove > 0) {
          const next = value.slice(0, lineStart) + value.slice(lineStart + remove);
          onChange(next);
          window.requestAnimationFrame(() => {
            ta.selectionStart = ta.selectionEnd = Math.max(lineStart, start - remove);
          });
        }
        return;
      }
      const next = value.slice(0, start) + '    ' + value.slice(end);
      onChange(next);
      window.requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + 4;
      });
      return;
    }

    // Auto-indent on Enter (adds +4 spaces after a trailing colon)
    if (e.key === 'Enter') {
      const before = value.slice(0, start);
      const lineStart = before.lastIndexOf('\n') + 1;
      const currentLine = before.slice(lineStart);
      const indentMatch = /^ */.exec(currentLine);
      const baseIndent = indentMatch ? indentMatch[0] : '';
      const extra = currentLine.trimEnd().endsWith(':') ? '    ' : '';
      const insertion = '\n' + baseIndent + extra;
      e.preventDefault();
      const next = before + insertion + value.slice(end);
      const nextPos = start + insertion.length;
      onChange(next);
      window.requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = nextPos;
        setCursorPos(nextPos);
      });
    }
  };

  return (
    <div className="space-y-2 relative">
      <div className="relative flex rounded-2xl overflow-hidden bg-[#121216] border border-white/10 shadow-inner">
        {/* Line Numbers Gutter */}
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="select-none py-4 px-3 text-right font-mono text-xs sm:text-[13px] leading-[1.65] text-zinc-600 bg-[#0d0d11] border-r border-white/5 overflow-hidden shrink-0 tabular-nums"
        >
          {Array.from({ length: Math.max(12, lineCount) }, (_, i) => (
            <div key={i + 1}>{i + 1}</div>
          ))}
        </div>

        {/* Highlighted Backdrop + Transparent Input */}
        <div className="relative flex-1 min-h-[300px] max-h-[460px]">
          <pre
            ref={preRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 m-0 p-4 font-mono text-xs sm:text-[13px] leading-[1.65] text-zinc-100 whitespace-pre overflow-hidden"
            dangerouslySetInnerHTML={{ __html: highlighted }}
          />
          <textarea
            ref={textareaRef}
            id={id}
            rows={Math.max(12, lineCount)}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            value={value}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onScroll={syncScroll}
            onClick={(e) => setCursorPos(e.currentTarget.selectionStart ?? 0)}
            onBlur={() => window.setTimeout(() => setMenuOpen(false), 120)}
            aria-label="Python Code-Editor"
            className="relative z-10 w-full h-full min-h-[300px] max-h-[460px] resize-y bg-transparent text-transparent caret-sky-400 p-4 font-mono text-xs sm:text-[13px] leading-[1.65] whitespace-pre overflow-auto focus:outline-none selection:bg-sky-500/30"
          />
        </div>
      </div>

      {/* Floating Autocomplete Popover */}
      <AnimatePresence>
        {menuOpen && query.items.length > 0 && (
          <motion.ul
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={SPRING_SNAPPY}
            role="listbox"
            aria-label="Autovervollständigung"
            className="absolute left-12 right-4 bottom-10 z-30 rounded-2xl liquid-card p-1.5 shadow-2xl space-y-0.5 max-h-56 overflow-y-auto"
          >
            {query.items.map((item, idx) => {
              const active = idx === selectedIdx;
              return (
                <li key={item.label} role="option" aria-selected={active}>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      applyCompletion(item);
                    }}
                    className={`w-full text-left rounded-xl px-3 py-2 flex items-center justify-between gap-3 text-xs transition-colors ${
                      active
                        ? 'bg-sky-500/18 text-slate-950 dark:text-white'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-900/5 dark:hover:bg-white/8'
                    }`}
                  >
                    <div className="min-w-0 flex items-center gap-2">
                      <span className="font-mono font-semibold text-sky-700 dark:text-sky-300 shrink-0">
                        {item.label}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {item.detail}
                      </span>
                    </div>
                    <span className="rounded-full px-2 py-0.5 text-[10px] font-medium bg-slate-900/6 dark:bg-white/10 text-slate-500 dark:text-slate-300 shrink-0">
                      {KIND_LABELS[item.kind]}
                    </span>
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>

      {/* Subtle Bottom Helper Bar: Signature Help & Shortcuts */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-slate-500 dark:text-slate-400 min-h-[20px]">
        {signatureHelp ? (
          <span className="inline-flex items-center gap-1.5 text-sky-700 dark:text-sky-300 font-medium">
            <Sparkles className="w-3 h-3 shrink-0" />
            <code className="font-mono font-semibold">{signatureHelp.signature}</code>
            <span className="text-slate-500 dark:text-slate-400 font-normal">
              — {signatureHelp.detail}
            </span>
          </span>
        ) : (
          <span>
            Tab = Einrücken · Strg+Leertaste = Vorschläge · ⌘/Strg+Enter = Prüfen
          </span>
        )}
        <span className="font-mono tabular-nums">{lineCount} Zeilen</span>
      </div>
    </div>
  );
}
