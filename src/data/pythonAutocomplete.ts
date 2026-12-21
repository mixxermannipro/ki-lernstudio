export type CompletionKind = 'keyword' | 'builtin' | 'math' | 'method' | 'variable' | 'snippet';

export interface CompletionItem {
  label: string;
  insertText: string;
  kind: CompletionKind;
  detail: string;
  signature?: string;
}

export interface PythonSnippet {
  id: string;
  title: string;
  category: 'Grundlagen' | 'Mathe & Statistik' | 'KI & ML';
  code: string;
}

export const PYTHON_COMPLETIONS: CompletionItem[] = [
  // Keywords
  { label: 'def', insertText: 'def name(x):\n    return x', kind: 'keyword', detail: 'Eigene Funktion definieren' },
  { label: 'return', insertText: 'return ', kind: 'keyword', detail: 'Ergebnis aus Funktion zurückgeben' },
  { label: 'if', insertText: 'if bedingung:\n    ', kind: 'keyword', detail: 'Bedingung prüfen' },
  { label: 'elif', insertText: 'elif bedingung:\n    ', kind: 'keyword', detail: 'Weitere Bedingung prüfen' },
  { label: 'else', insertText: 'else:\n    ', kind: 'keyword', detail: 'Sonst-Zweig' },
  { label: 'for', insertText: 'for x in liste:\n    ', kind: 'keyword', detail: 'Schleife über Sequenz' },
  { label: 'while', insertText: 'while bedingung:\n    ', kind: 'keyword', detail: 'Schleife solange Bedingung wahr' },
  { label: 'import', insertText: 'import math', kind: 'keyword', detail: 'Modul einbinden' },
  { label: 'from', insertText: 'from math import sqrt, exp, log', kind: 'keyword', detail: 'Einzelne Funktionen importieren' },
  { label: 'class', insertText: 'class Modell:\n    def __init__(self):\n        pass', kind: 'keyword', detail: 'Klasse (OOP) definieren' },
  { label: 'True', insertText: 'True', kind: 'keyword', detail: 'Wahrheitswert wahr' },
  { label: 'False', insertText: 'False', kind: 'keyword', detail: 'Wahrheitswert falsch' },
  { label: 'None', insertText: 'None', kind: 'keyword', detail: 'Leerer / fehlender Wert' },
  { label: 'and', insertText: 'and ', kind: 'keyword', detail: 'Logisches UND' },
  { label: 'or', insertText: 'or ', kind: 'keyword', detail: 'Logisches ODER' },
  { label: 'not', insertText: 'not ', kind: 'keyword', detail: 'Logische Verneinung' },
  { label: 'in', insertText: 'in ', kind: 'keyword', detail: 'Prüft Zugehörigkeit (z. B. x in liste)' },

  // Builtins
  { label: 'print', insertText: 'print(', kind: 'builtin', signature: 'print(*werte, sep=" ", end="\\n")', detail: 'Gibt Werte in der Konsole aus' },
  { label: 'len', insertText: 'len(', kind: 'builtin', signature: 'len(objekt)', detail: 'Anzahl der Elemente (z. B. Liste/String)' },
  { label: 'sum', insertText: 'sum(', kind: 'builtin', signature: 'sum(iterable, start=0)', detail: 'Summe aller Zahlen einer Liste' },
  { label: 'round', insertText: 'round(', kind: 'builtin', signature: 'round(zahl, stellen=0)', detail: 'Rundet eine Zahl auf n Nachkommastellen' },
  { label: 'abs', insertText: 'abs(', kind: 'builtin', signature: 'abs(x)', detail: 'Betrag |x| (immer ≥ 0)' },
  { label: 'min', insertText: 'min(', kind: 'builtin', signature: 'min(iterable)', detail: 'Kleinster Wert' },
  { label: 'max', insertText: 'max(', kind: 'builtin', signature: 'max(iterable)', detail: 'Größter Wert' },
  { label: 'range', insertText: 'range(', kind: 'builtin', signature: 'range(start, stop, step=1)', detail: 'Erzeugt Zahlenfolge (stop exklusiv)' },
  { label: 'sorted', insertText: 'sorted(', kind: 'builtin', signature: 'sorted(iterable, reverse=False)', detail: 'Gibt eine sortierte Kopie zurück' },
  { label: 'zip', insertText: 'zip(', kind: 'builtin', signature: 'zip(liste_a, liste_b)', detail: 'Paart Elemente zweier Listen' },
  { label: 'enumerate', insertText: 'enumerate(', kind: 'builtin', signature: 'enumerate(iterable, start=0)', detail: 'Liefert (Index, Wert)-Paare' },
  { label: 'float', insertText: 'float(', kind: 'builtin', signature: 'float(x)', detail: 'Wandelt in Kommazahl um' },
  { label: 'int', insertText: 'int(', kind: 'builtin', signature: 'int(x)', detail: 'Wandelt in Ganzzahl um' },
  { label: 'str', insertText: 'str(', kind: 'builtin', signature: 'str(x)', detail: 'Wandelt in Text um' },
  { label: 'list', insertText: 'list(', kind: 'builtin', signature: 'list(iterable)', detail: 'Erstellt eine Liste' },
  { label: 'dict', insertText: 'dict(', kind: 'builtin', signature: 'dict(**eintraege)', detail: 'Erstellt ein Dictionary' },
  { label: 'set', insertText: 'set(', kind: 'builtin', signature: 'set(iterable)', detail: 'Menge ohne Duplikate' },
  { label: 'type', insertText: 'type(', kind: 'builtin', signature: 'type(x)', detail: 'Zeigt den Datentyp' },

  // math module functions
  { label: 'math.sqrt', insertText: 'math.sqrt(', kind: 'math', signature: 'math.sqrt(x)', detail: 'Quadratwurzel √x' },
  { label: 'math.exp', insertText: 'math.exp(', kind: 'math', signature: 'math.exp(x)', detail: 'Exponentialfunktion e^x (z. B. Sigmoid)' },
  { label: 'math.log', insertText: 'math.log(', kind: 'math', signature: 'math.log(x)', detail: 'Natürlicher Logarithmus ln(x)' },
  { label: 'math.log2', insertText: 'math.log2(', kind: 'math', signature: 'math.log2(x)', detail: 'Zweierlogarithmus log₂(x) (z. B. Entropie)' },
  { label: 'math.floor', insertText: 'math.floor(', kind: 'math', signature: 'math.floor(x)', detail: 'Abrunden (z. B. CNN-Ausgabegröße)' },
  { label: 'math.ceil', insertText: 'math.ceil(', kind: 'math', signature: 'math.ceil(x)', detail: 'Aufrunden (z. B. Anzahl Batches)' },
  { label: 'math.pi', insertText: 'math.pi', kind: 'math', detail: 'Kreiszahl π ≈ 3,14159' },
  { label: 'math.e', insertText: 'math.e', kind: 'math', detail: 'Eulersche Zahl e ≈ 2,71828' },

  // Common methods
  { label: '.append', insertText: '.append(', kind: 'method', signature: 'liste.append(element)', detail: 'Hängt Element ans Listenende an' },
  { label: '.extend', insertText: '.extend(', kind: 'method', signature: 'liste.extend(andere_liste)', detail: 'Fügt mehrere Elemente hinzu' },
  { label: '.sort', insertText: '.sort()', kind: 'method', signature: 'liste.sort(reverse=False)', detail: 'Sortiert Liste direkt (in-place)' },
  { label: '.keys', insertText: '.keys()', kind: 'method', detail: 'Alle Schlüssel eines Dictionary' },
  { label: '.values', insertText: '.values()', kind: 'method', detail: 'Alle Werte eines Dictionary' },
  { label: '.items', insertText: '.items()', kind: 'method', detail: 'Alle (Schlüssel, Wert)-Paare' },
  { label: '.split', insertText: '.split(', kind: 'method', signature: 'text.split(trenner)', detail: 'Teilt Text in eine Liste auf' },
  { label: '.strip', insertText: '.strip()', kind: 'method', detail: 'Entfernt Leerzeichen vorn & hinten' },
  { label: '.lower', insertText: '.lower()', kind: 'method', detail: 'Wandelt Text in Kleinbuchstaben um' },
  { label: '.join', insertText: '.join(', kind: 'method', signature: 'trenner.join(liste)', detail: 'Verbindet Liste zu einem Text' },
];

export const PYTHON_SNIPPETS: PythonSnippet[] = [
  {
    id: 'snip-zscore',
    title: 'z-Score & Standardisierung',
    category: 'Mathe & Statistik',
    code: `werte = [10, 20, 30, 40, 50]\nmu = sum(werte) / len(werte)\nvar = sum((x - mu) ** 2 for x in werte) / len(werte)\nstd = var ** 0.5\nz_werte = [round((x - mu) / std, 3) for x in werte]\nprint("mu:", mu, "std:", round(std, 3))\nprint("z:", z_werte)`,
  },
  {
    id: 'snip-metrics',
    title: 'Konfusionsmatrix & Fehlerkosten',
    category: 'KI & ML',
    code: `tp, fp, fn, tn = 18, 6, 2, 74\nprecision = tp / (tp + fp)\nrecall = tp / (tp + fn)\nf1 = 2 * tp / (2 * tp + fp + fn)\nkosten = fn * 50 + fp * 5\nprint(f"Precision={precision:.3f}, Recall={recall:.3f}, F1={f1:.3f}, Kosten={kosten} €")`,
  },
  {
    id: 'snip-sigmoid',
    title: 'Sigmoid-Funktion',
    category: 'KI & ML',
    code: `import math\n\ndef sigmoid(z):\n    return 1 / (1 + math.exp(-z))\n\nfor z in [-2, 0, 1, 2]:\n    print(f"z={z}: {round(sigmoid(z), 4)}")`,
  },
  {
    id: 'snip-cnn',
    title: 'CNN-Ausgabegröße & Batches',
    category: 'KI & ML',
    code: `import math\n\ndef cnn_out(n, k, p=0, s=1):\n    return math.floor((n + 2 * p - k) / s) + 1\n\nprint("Out:", cnn_out(64, k=5, p=2, s=1))\nprint("Batches:", math.ceil(250 / 32))`,
  },
  {
    id: 'snip-lora',
    title: 'LoRA-Parameterrechner',
    category: 'KI & ML',
    code: `rows, cols, r = 1024, 512, 8\nbasis = rows * cols\nadapter = r * (rows + cols)\nprint(f"Basis={basis}, LoRA={adapter}, Anteil={adapter / basis * 100:.2f} %")`,
  },
  {
    id: 'snip-loop',
    title: 'List Comprehension & Schleife',
    category: 'Grundlagen',
    code: `zahlen = [1, 2, 3, 4, 5]\nquadrate = [x ** 2 for x in zahlen if x % 2 == 0]\nprint("Gerade Quadrate:", quadrate)`,
  },
];

/** Extracts variable and function names declared in the user's code for smart autocomplete. */
function extractUserSymbols(code: string): CompletionItem[] {
  const seen = new Set<string>();
  const out: CompletionItem[] = [];
  const fnRe = /^\s*def\s+([a-zA-Z_]\w*)\s*\(([^)]*)\)/gm;
  let m: RegExpExecArray | null;
  while ((m = fnRe.exec(code)) !== null) {
    const name = m[1];
    if (!seen.has(name)) {
      seen.add(name);
      out.push({
        label: name,
        insertText: `${name}(`,
        kind: 'variable',
        signature: `${name}(${m[2].trim()})`,
        detail: 'Eigene Funktion im Skript',
      });
    }
  }
  const varRe = /^\s*([a-zA-Z_]\w*)\s*=/gm;
  while ((m = varRe.exec(code)) !== null) {
    const name = m[1];
    if (!seen.has(name) && !['True', 'False', 'None'].includes(name)) {
      seen.add(name);
      out.push({
        label: name,
        insertText: name,
        kind: 'variable',
        detail: 'Variable im Skript',
      });
    }
  }
  return out;
}

export interface AutocompleteQueryResult {
  token: string;
  startIndex: number;
  items: CompletionItem[];
}

/**
 * Returns ranked autocomplete suggestions for the token immediately before `cursorPos`.
 */
export function getCompletions(
  code: string,
  cursorPos: number,
  maxItems = 8
): AutocompleteQueryResult {
  const before = code.slice(0, Math.max(0, cursorPos));
  const match = /([a-zA-Z_.]\w*(?:\.\w*)?)$/.exec(before);
  if (!match) return { token: '', startIndex: cursorPos, items: [] };

  const token = match[1];
  const startIndex = cursorPos - token.length;
  const query = token.toLowerCase();

  // If the user typed only a dot without a prefix after an identifier, suggest methods.
  const dotOnly = token.endsWith('.');
  const afterDot = token.includes('.') ? token.slice(token.lastIndexOf('.')) : null;

  const userSymbols = extractUserSymbols(code);
  const all = [...userSymbols, ...PYTHON_COMPLETIONS];
  const dedup = new Set<string>();

  const matches: Array<{ item: CompletionItem; score: number }> = [];
  for (const item of all) {
    if (dedup.has(item.label)) continue;
    const labelLow = item.label.toLowerCase();

    if (dotOnly && !token.startsWith('math.')) {
      if (item.kind === 'method') {
        dedup.add(item.label);
        matches.push({ item, score: 1 });
      }
      continue;
    }

    let score = -1;
    if (labelLow === query) {
      // Exact match already typed — keep low priority unless user asks explicitly
      score = 0;
    } else if (labelLow.startsWith(query)) {
      score = item.kind === 'variable' ? 4 : 3;
    } else if (afterDot && afterDot.length > 1 && labelLow.startsWith(afterDot.toLowerCase())) {
      score = 2;
    } else if (query.length >= 2 && labelLow.includes(query)) {
      score = 1;
    }

    if (score >= 1) {
      dedup.add(item.label);
      matches.push({ item, score });
    }
  }

  matches.sort((a, b) => b.score - a.score || a.item.label.localeCompare(b.item.label));
  return {
    token,
    startIndex,
    items: matches.slice(0, maxItems).map((x) => x.item),
  };
}

/**
 * Finds the active function call enclosing `cursorPos` and returns its signature help.
 */
export function getActiveFunctionHelp(
  code: string,
  cursorPos: number
): CompletionItem | null {
  const before = code.slice(0, Math.max(0, cursorPos));
  let depth = 0;
  for (let i = before.length - 1; i >= 0; i -= 1) {
    const ch = before[i];
    if (ch === ')') depth += 1;
    else if (ch === '(') {
      if (depth > 0) depth -= 1;
      else {
        const prefix = before.slice(0, i);
        const fnMatch = /([a-zA-Z_][\w.]*)$/.exec(prefix);
        if (!fnMatch) return null;
        const name = fnMatch[1];
        const found = PYTHON_COMPLETIONS.find(
          (c) => (c.label === name || c.label === `.${name.split('.').pop()}`) && c.signature
        );
        if (found) return found;
        const userFn = extractUserSymbols(code).find((s) => s.label === name && s.signature);
        return userFn ?? null;
      }
    }
  }
  return null;
}
