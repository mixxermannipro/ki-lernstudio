// Kleiner, sicherer Python-Simulator für das Lernstudio.
// Er führt eine Teilmenge von Python (Variablen, if/for/while, Funktionen,
// Listen, import math) direkt im Browser aus – ohne eval, ohne Server und
// ohne Zugriff auf JavaScript. Begrenzte Schritte/Ausgabe verhindern
// Endlosschleifen. Die Oberfläche erklärt die Grenzen in python-ui.mjs.

class PyError extends Error {
  constructor(message, line = null, kind = 'Fehler') {
    super(message);
    this.line = line;
    this.kind = kind;
  }
}
class ReturnSignal { constructor(value) { this.value = value; } }
class BreakSignal {}
class ContinueSignal {}

const isTuple = v => v !== null && typeof v === 'object' && Array.isArray(v.__tuple);
const isRange = v => v !== null && typeof v === 'object' && v.__range !== undefined;
const isModule = v => v !== null && typeof v === 'object' && v.__module !== undefined;
const isPyFunc = v => v !== null && typeof v === 'object' && v.__pyFunc !== undefined;
const isBuiltin = v => v !== null && typeof v === 'object' && v.__builtin !== undefined;

function truthy(v) {
  if (v === null || v === false) return false;
  if (typeof v === 'number') return v !== 0 && !Number.isNaN(v);
  if (typeof v === 'string') return v.length > 0;
  if (Array.isArray(v)) return v.length > 0;
  if (isTuple(v)) return v.__tuple.length > 0;
  if (isRange(v)) return v.__range.values.length > 0;
  return true;
}

export function formatValue(v, repr = false) {
  if (v === null) return 'None';
  if (typeof v === 'boolean') return v ? 'True' : 'False';
  if (typeof v === 'number') {
    if (Number.isNaN(v)) return 'nan';
    if (!Number.isFinite(v)) return v > 0 ? 'inf' : '-inf';
    return String(v);
  }
  if (typeof v === 'string') {
    if (!repr) return v;
    return "'" + v.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n') + "'";
  }
  if (Array.isArray(v)) return '[' + v.map(x => formatValue(x, true)).join(', ') + ']';
  if (isTuple(v)) {
    const inner = v.__tuple.map(x => formatValue(x, true)).join(', ');
    return '(' + inner + (v.__tuple.length === 1 ? ',' : '') + ')';
  }
  if (isRange(v)) {
    const { start, stop, step } = v.__range;
    return step === 1 ? `range(${start}, ${stop})` : `range(${start}, ${stop}, ${step})`;
  }
  if (isPyFunc(v)) return `<function ${v.__pyFunc.name}>`;
  if (isBuiltin(v)) return `<function ${v.__builtin}>`;
  if (isModule(v)) return `<module ${v.__module}>`;
  return String(v);
}

function deepEqual(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return a === b;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => deepEqual(x, b[i]));
  if (isTuple(a) && isTuple(b)) return a.__tuple.length === b.__tuple.length && a.__tuple.every((x, i) => deepEqual(x, b.__tuple[i]));
  if (isRange(a) && isRange(b)) return deepEqual(a.__range.values, b.__range.values);
  return a === b;
}

function typeName(v) {
  if (v === null) return 'NoneType';
  if (typeof v === 'boolean') return 'bool';
  if (typeof v === 'number') return 'Zahl';
  if (typeof v === 'string') return 'Text';
  if (Array.isArray(v)) return 'Liste';
  if (isTuple(v)) return 'Tupel';
  if (isRange(v)) return 'range';
  if (isPyFunc(v) || isBuiltin(v)) return 'Funktion';
  if (isModule(v)) return 'Modul';
  return typeof v;
}

// ---------- Tokenizer ----------
const MULTI_OPS = ['**=', '//=', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=', '**', '//'];
const SINGLE_OPS = '+-*/%()[],:.=<>;';

function scanString(text, start, line) {
  const quote = text[start];
  let i = start + 1;
  let out = '';
  while (i < text.length) {
    const c = text[i];
    if (c === '\\' && i + 1 < text.length) {
      const n = text[i + 1];
      if (n === 'n') out += '\n';
      else if (n === 't') out += '\t';
      else if (n === 'r') out += '\r';
      else if (n === '0') out += '\0';
      else out += n;
      i += 2;
      continue;
    }
    if (c === quote) return [out, i + 1];
    out += c;
    i++;
  }
  throw new PyError('Text in Anführungszeichen wurde nicht geschlossen.', line, 'SyntaxError');
}

function tokenize(text, line) {
  const tokens = [];
  let i = 0;
  while (i < text.length) {
    const c = text[i];
    if (c === ' ' || c === '\t') { i++; continue; }
    if (c === '#') break;
    if ((c === 'f' || c === 'F') && (text[i + 1] === '"' || text[i + 1] === "'")) {
      const [value, next] = scanString(text, i + 1, line);
      tokens.push({ t: 'fstr', v: value, line });
      i = next;
      continue;
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(text[i + 1] ?? ''))) {
      const m = text.slice(i).match(/^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/);
      tokens.push({ t: 'num', v: Number(m[0]), line });
      i += m[0].length;
      continue;
    }
    if (c === '"' || c === "'") {
      const [value, next] = scanString(text, i, line);
      tokens.push({ t: 'str', v: value, line });
      i = next;
      continue;
    }
    const nameMatch = text.slice(i).match(/^[\p{L}_][\p{L}\p{N}_]*/u);
    if (nameMatch) {
      tokens.push({ t: 'name', v: nameMatch[0], line });
      i += nameMatch[0].length;
      continue;
    }
    const multi = MULTI_OPS.find(op => text.startsWith(op, i));
    if (multi) { tokens.push({ t: 'op', v: multi, line }); i += multi.length; continue; }
    if (SINGLE_OPS.includes(c)) { tokens.push({ t: 'op', v: c, line }); i++; continue; }
    throw new PyError(`Unerwartetes Zeichen „${c}“.`, line, 'SyntaxError');
  }
  return tokens;
}

function splitTop(tokens, separator) {
  const parts = [[]];
  let depth = 0;
  for (const tok of tokens) {
    if (tok.t === 'op') {
      if (tok.v === '(' || tok.v === '[') depth++;
      else if (tok.v === ')' || tok.v === ']') depth--;
      else if (depth === 0 && tok.v === separator) { parts.push([]); continue; }
    }
    parts[parts.length - 1].push(tok);
  }
  return parts;
}

function findTop(tokens, values, from = 0) {
  let depth = 0;
  for (let i = from; i < tokens.length; i++) {
    const tok = tokens[i];
    if (tok.t !== 'op') continue;
    if (tok.v === '(' || tok.v === '[') depth++;
    else if (tok.v === ')' || tok.v === ']') depth--;
    else if (depth === 0 && values.includes(tok.v)) return i;
  }
  return -1;
}

function logicalLines(source) {
  const lines = [];
  let pending = null;
  const flush = tokens => {
    for (const segment of splitTop(tokens, ';')) {
      if (segment.length) lines.push({ indent: pending.indent, tokens: segment, no: pending.no });
    }
  };
  source.split(/\r\n|\n|\r/).forEach((rawLine, idx) => {
    const lineNo = idx + 1;
    const leadMatch = rawLine.match(/^[\t ]*/)[0];
    const indent = leadMatch.replace(/\t/g, '    ').length;
    const tokens = tokenize(rawLine.slice(leadMatch.length), lineNo);
    if (!tokens.length) return;
    if (!pending) pending = { indent, no: lineNo, tokens: [] };
    pending.tokens.push(...tokens);
    // Offene Klammern dürfen in Python über mehrere Zeilen gehen.
    const depth = pending.tokens.reduce((d, tok) => {
      if (tok.t !== 'op') return d;
      if (tok.v === '(' || tok.v === '[') return d + 1;
      if (tok.v === ')' || tok.v === ']') return d - 1;
      return d;
    }, 0);
    if (depth <= 0) { flush(pending.tokens); pending = null; }
  });
  if (pending) {
    if (pending.tokens.some(t => t.t === 'op' && (t.v === '(' || t.v === '['))) {
      throw new PyError('Eine Klammer wurde nicht geschlossen.', pending.no, 'SyntaxError');
    }
    flush(pending.tokens);
  }
  return lines;
}

// ---------- Expression parser ----------
class ExprParser {
  constructor(tokens, line) { this.t = tokens; this.i = 0; this.line = line; }
  peek(off = 0) { return this.t[this.i + off]; }
  next() { return this.t[this.i++]; }
  atEnd() { return this.i >= this.t.length; }
  isOp(v, off = 0) { const t = this.peek(off); return t?.t === 'op' && t.v === v; }
  isName(v, off = 0) { const t = this.peek(off); return t?.t === 'name' && t.v === v; }
  expectOp(v, what = '') {
    if (!this.isOp(v)) throw new PyError(`Erwartet „${v}“${what ? ' ' + what : ''}.`, this.line, 'SyntaxError');
    this.next();
  }
  expectEnd(context) {
    if (!this.atEnd()) {
      const tok = this.peek();
      throw new PyError(`Unerwartete Eingabe „${tok.v}“ ${context}.`, this.line, 'SyntaxError');
    }
  }
  parseExpr() { return this.parseOr(); }
  parseOr() {
    let left = this.parseAnd();
    while (this.isName('or')) { this.next(); left = { k: 'binary', op: 'or', l: left, r: this.parseAnd(), line: this.line }; }
    return left;
  }
  parseAnd() {
    let left = this.parseNot();
    while (this.isName('and')) { this.next(); left = { k: 'binary', op: 'and', l: left, r: this.parseNot(), line: this.line }; }
    return left;
  }
  parseNot() {
    if (this.isName('not')) { this.next(); return { k: 'unary', op: 'not', arg: this.parseNot(), line: this.line }; }
    return this.parseComparison();
  }
  parseComparison() {
    let left = this.parseAdd();
    for (;;) {
      let op = null;
      if (this.peek()?.t === 'op' && ['==', '!=', '<=', '>=', '<', '>'].includes(this.peek().v)) op = this.next().v;
      else if (this.isName('in')) { this.next(); op = 'in'; }
      else if (this.isName('not') && this.isName('in', 1)) { this.next(); this.next(); op = 'not in'; }
      else break;
      left = { k: 'cmp', op, l: left, r: this.parseAdd(), line: this.line };
    }
    return left;
  }
  parseAdd() {
    let left = this.parseMul();
    while (this.isOp('+') || this.isOp('-')) { const op = this.next().v; left = { k: 'binary', op, l: left, r: this.parseMul(), line: this.line }; }
    return left;
  }
  parseMul() {
    let left = this.parseUnary();
    while (this.peek()?.t === 'op' && ['*', '/', '//', '%'].includes(this.peek().v)) {
      const op = this.next().v;
      left = { k: 'binary', op, l: left, r: this.parseUnary(), line: this.line };
    }
    return left;
  }
  parseUnary() {
    if (this.isOp('-') || this.isOp('+')) { const op = this.next().v; return { k: 'unary', op, arg: this.parseUnary(), line: this.line }; }
    return this.parsePower();
  }
  parsePower() {
    const base = this.parsePostfix();
    if (this.isOp('**')) { this.next(); return { k: 'binary', op: '**', l: base, r: this.parseUnary(), line: this.line }; }
    return base;
  }
  parsePostfix() {
    let node = this.parsePrimary();
    for (;;) {
      if (this.isOp('(')) {
        this.next();
        const args = [], kwargs = [];
        if (!this.isOp(')')) {
          for (;;) {
            if (this.peek()?.t === 'name' && this.isOp('=', 1) && !['and', 'or', 'not', 'in'].includes(this.peek().v)) {
              const name = this.next().v;
              this.next();
              kwargs.push({ name, expr: this.parseExpr() });
            } else args.push(this.parseExpr());
            if (this.isOp(',')) { this.next(); if (this.isOp(')')) break; continue; }
            break;
          }
        }
        this.expectOp(')', 'nach den Argumenten');
        node = { k: 'call', fn: node, args, kwargs, line: this.line };
      } else if (this.isOp('[')) {
        this.next();
        const lower = this.isOp(':') ? null : this.parseExpr();
        if (this.isOp(':')) {
          this.next();
          const upper = (this.isOp(']') || this.isOp(':')) ? null : this.parseExpr();
          if (this.isOp(':')) throw new PyError('Schritte in Slices wie [::2] werden vom Simulator nicht unterstützt.', this.line, 'SyntaxError');
          this.expectOp(']', 'nach dem Slice');
          node = { k: 'slice', obj: node, lower, upper, line: this.line };
        } else {
          this.expectOp(']', 'nach dem Index');
          node = { k: 'index', obj: node, index: lower, line: this.line };
        }
      } else if (this.isOp('.')) {
        this.next();
        const nameTok = this.peek();
        if (nameTok?.t !== 'name') throw new PyError('Nach „.“ muss ein Name stehen.', this.line, 'SyntaxError');
        this.next();
        node = { k: 'attr', obj: node, name: nameTok.v, line: this.line };
      } else break;
    }
    return node;
  }
  parsePrimary() {
    const tok = this.peek();
    if (!tok) throw new PyError('Ein Wert fehlt – zum Beispiel eine Zahl, ein Text oder ein Variablenname.', this.line, 'SyntaxError');
    if (tok.t === 'num') { this.next(); return { k: 'num', v: tok.v, line: this.line }; }
    if (tok.t === 'str') { this.next(); return { k: 'str', v: tok.v, line: this.line }; }
    if (tok.t === 'fstr') { this.next(); return { k: 'fstr', v: tok.v, line: this.line }; }
    if (tok.t === 'name') {
      this.next();
      if (tok.v === 'True') return { k: 'const', v: true, line: this.line };
      if (tok.v === 'False') return { k: 'const', v: false, line: this.line };
      if (tok.v === 'None') return { k: 'const', v: null, line: this.line };
      if (['and', 'or', 'not', 'in'].includes(tok.v)) throw new PyError(`„${tok.v}“ kann hier nicht als Wert stehen.`, this.line, 'SyntaxError');
      return { k: 'name', v: tok.v, line: this.line };
    }
    if (this.isOp('(')) {
      this.next();
      if (this.isOp(')')) { this.next(); return { k: 'tuple', items: [], line: this.line }; }
      const items = [this.parseExpr()];
      let wasTuple = false;
      while (this.isOp(',')) { this.next(); wasTuple = true; if (this.isOp(')')) break; items.push(this.parseExpr()); }
      this.expectOp(')', 'nach der Klammer');
      return wasTuple ? { k: 'tuple', items, line: this.line } : items[0];
    }
    if (this.isOp('[')) {
      this.next();
      const items = [];
      if (!this.isOp(']')) {
        for (;;) {
          items.push(this.parseExpr());
          if (this.isOp(',')) { this.next(); if (this.isOp(']')) break; continue; }
          break;
        }
      }
      this.expectOp(']', 'nach der Liste');
      return { k: 'list', items, line: this.line };
    }
    throw new PyError(`Unerwartetes Zeichen „${tok.v}“.`, this.line, 'SyntaxError');
  }
}

function parseExprTokens(tokens, line, context = 'in dieser Zeile') {
  const p = new ExprParser(tokens, line);
  const expr = p.parseExpr();
  p.expectEnd(context);
  return expr;
}
function parseExprListTokens(tokens, line) {
  if (!tokens.length) throw new PyError('Ein Wert fehlt – rechts vom „=“ muss etwas stehen.', line, 'SyntaxError');
  const parts = splitTop(tokens, ',').filter(part => part.length);
  const exprs = parts.map(part => parseExprTokens(part, line));
  return exprs.length === 1 ? exprs[0] : { k: 'tuple', items: exprs, line };
}

// ---------- Statement parser ----------
class StmtParser {
  constructor(lines) { this.lines = lines; this.pos = 0; }
  peek() { return this.lines[this.pos]; }
  parseProgram() {
    if (!this.lines.length) return [];
    const base = this.lines[0].indent;
    const body = this.parseBlock(base);
    if (this.pos < this.lines.length) {
      throw new PyError('Die Einrückung passt nicht zu den Zeilen darüber.', this.lines[this.pos].no, 'SyntaxError');
    }
    return body;
  }
  parseBlock(indent) {
    const body = [];
    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      if (line.indent < indent) break;
      if (line.indent > indent) throw new PyError('Unerwartete Einrückung – diese Zeile gehört nicht in den Block.', line.no, 'SyntaxError');
      body.push(this.parseStatement(indent));
    }
    return body;
  }
  blockAfter(header, rest) {
    if (rest.length) {
      this.lines.splice(this.pos, 0, { indent: header.indent + 1, tokens: rest, no: header.no });
      return this.parseBlock(header.indent + 1);
    }
    const nextLine = this.peek();
    if (!nextLine || nextLine.indent <= header.indent) {
      throw new PyError('Erwartet: eingerückte Zeilen unter dieser Zeile (oder Code dahinter, zum Beispiel „: print(1)“).', header.no, 'SyntaxError');
    }
    return this.parseBlock(nextLine.indent);
  }
  headerParts(line, keyword) {
    const colon = findTop(line.tokens, [':']);
    if (colon < 0) throw new PyError(`Nach „${keyword}“ muss ein Doppelpunkt „:“ stehen.`, line.no, 'SyntaxError');
    return [line.tokens.slice(0, colon), line.tokens.slice(colon + 1)];
  }
  parseStatement(indent) {
    const line = this.lines[this.pos++];
    const first = line.tokens[0];
    const word = first.t === 'name' ? first.v : null;

    if (word === 'if' || word === 'while' || word === 'for' || word === 'def') {
      const [head, rest] = this.headerParts(line, word);
      if (word === 'if') {
        const branches = [{ cond: parseExprTokens(head.slice(1), line.no, 'in der if-Bedingung'), body: null }];
        branches[0].body = this.blockAfter(line, rest);
        let elseBody = null;
        for (;;) {
          const nxt = this.peek();
          if (!nxt || nxt.indent !== indent || nxt.tokens[0].t !== 'name' || !['elif', 'else'].includes(nxt.tokens[0].v)) break;
          const branchLine = this.lines[this.pos++];
          const [bHead, bRest] = this.headerParts(branchLine, branchLine.tokens[0].v);
          const bBody = this.blockAfter(branchLine, bRest);
          if (branchLine.tokens[0].v === 'elif') branches.push({ cond: parseExprTokens(bHead.slice(1), branchLine.no, 'in der elif-Bedingung'), body: bBody });
          else {
            if (bHead.length !== 1) throw new PyError('Nach „else“ steht keine Bedingung.', branchLine.no, 'SyntaxError');
            elseBody = bBody;
            break;
          }
        }
        return { k: 'if', branches, elseBody, line: line.no };
      }
      if (word === 'while') {
        return { k: 'while', cond: parseExprTokens(head.slice(1), line.no, 'in der while-Bedingung'), body: this.blockAfter(line, rest), line: line.no };
      }
      if (word === 'for') {
        const inIdx = head.findIndex((t, i) => i > 0 && t.t === 'name' && t.v === 'in');
        const varParts = inIdx > 0 ? splitTop(head.slice(1, inIdx), ',').filter(part => part.length) : [];
        if (!varParts.length || varParts.some(part => part.length !== 1 || part[0].t !== 'name')) {
          throw new PyError('Schreibe zum Beispiel: for wert in zahlen: oder for i, wert in enumerate(zahlen):', line.no, 'SyntaxError');
        }
        return { k: 'for', varNames: varParts.map(part => part[0].v), iter: parseExprTokens(head.slice(inIdx + 1), line.no, 'nach „in“'), body: this.blockAfter(line, rest), line: line.no };
      }
      // def
      if (head[1]?.t !== 'name' || head[2]?.v !== '(') throw new PyError('Schreibe zum Beispiel: def name(wert):', line.no, 'SyntaxError');
      const close = head.findIndex((t, i) => i > 2 && t.t === 'op' && t.v === ')');
      if (close < 0 || close !== head.length - 1) throw new PyError('Nach den Parametern muss eine runde Klammer „)“ stehen.', line.no, 'SyntaxError');
      const params = splitTop(head.slice(3, close), ',').filter(part => part.length).map(part => {
        if (part[0].t !== 'name') throw new PyError('Parameter müssen Namen sein.', line.no, 'SyntaxError');
        const eq = findTop(part, ['=']);
        return { name: part[0].v, def: eq >= 0 ? parseExprTokens(part.slice(eq + 1), line.no) : null };
      });
      return { k: 'def', name: head[1].v, params, body: this.blockAfter(line, rest), line: line.no };
    }

    if (word === 'elif' || word === 'else') {
      throw new PyError(`„${word}“ gehört zu einem if – es steht kein passendes if darüber.`, line.no, 'SyntaxError');
    }
    if (word === 'return') {
      const rest = line.tokens.slice(1);
      return { k: 'return', value: rest.length ? parseExprListTokens(rest, line.no) : null, line: line.no };
    }
    if (word === 'break' || word === 'continue' || word === 'pass') {
      if (line.tokens.length !== 1) throw new PyError(`Nach „${word}“ darf nichts mehr stehen.`, line.no, 'SyntaxError');
      return { k: word, line: line.no };
    }
    if (word === 'import' || word === 'from') {
      return { k: 'import', tokens: line.tokens, line: line.no };
    }

    const assignIdx = findTop(line.tokens, ['=', '+=', '-=', '*=', '/=', '//=', '%=', '**=']);
    if (assignIdx >= 0) {
      const op = line.tokens[assignIdx].v;
      const lhsTokens = line.tokens.slice(0, assignIdx);
      const rhsTokens = line.tokens.slice(assignIdx + 1);
      if (!lhsTokens.length || !rhsTokens.length) throw new PyError('Links und rechts vom „=“ muss je ein Wert stehen.', line.no, 'SyntaxError');
      if (op !== '=') {
        if (splitTop(lhsTokens, ',').filter(p => p.length).length !== 1) throw new PyError(`„${op}“ geht nur mit einem Ziel, zum Beispiel x ${op} 1.`, line.no, 'SyntaxError');
        return { k: 'augassign', op: op.slice(0, -1), target: parseExprTokens(lhsTokens, line.no, 'links vom „=“'), value: parseExprTokens(rhsTokens, line.no, 'rechts vom „=“'), line: line.no };
      }
      const targets = splitTop(lhsTokens, ',').filter(p => p.length).map(part => parseExprTokens(part, line.no, 'als Ziel links vom „=“'));
      for (const t of targets) {
        if (t.k !== 'name' && t.k !== 'index') throw new PyError('Links vom „=“ muss ein Name oder ein Listenplatz stehen, zum Beispiel x oder werte[0].', line.no, 'SyntaxError');
      }
      return { k: 'assign', targets, value: parseExprListTokens(rhsTokens, line.no), line: line.no };
    }

    return { k: 'expr', value: parseExprTokens(line.tokens, line.no), line: line.no };
  }
}

// ---------- Interpreter ----------
class Env {
  constructor(parent = null) { this.vars = new Map(); this.parent = parent; }
  get(name, line) {
    for (let e = this; e; e = e.parent) if (e.vars.has(name)) return e.vars.get(name);
    throw new PyError(`Name „${name}“ ist nicht definiert. Hast du ihn vorher gesetzt (mit =)?`, line, 'NameError');
  }
  set(name, value) { this.vars.set(name, value); }
}

function roundHalfEven(x, digits = 0) {
  const factor = 10 ** digits;
  const scaled = x * factor;
  const floor = Math.floor(scaled);
  const diff = scaled - floor;
  let r;
  if (Math.abs(diff - 0.5) < 1e-12) r = floor % 2 === 0 ? floor : floor + 1;
  else r = Math.round(scaled);
  return r / factor;
}

class Interpreter {
  constructor(options = {}) {
    this.maxSteps = options.maxSteps ?? 20000;
    this.steps = 0;
    this.output = '';
    this.global = new Env();
    this.math = {
      __module: 'math',
      attrs: {
        exp: x => Math.exp(x), log: x => Math.log(x), log2: x => Math.log2(x), log10: x => Math.log10(x),
        sqrt: x => Math.sqrt(x), sin: x => Math.sin(x), cos: x => Math.cos(x), tan: x => Math.tan(x),
        floor: x => Math.floor(x), ceil: x => Math.ceil(x),
        pi: Math.PI, e: Math.E, tau: Math.PI * 2,
      },
    };
    this.installBuiltins();
  }
  tick(line) {
    if (++this.steps > this.maxSteps) {
      throw new PyError('Ausführung abgebrochen: zu viele Schritte. Prüfe die Schleife auf eine Endlosschleife.', line, 'RuntimeError');
    }
  }
  append(text) {
    this.output += text;
    if (this.output.length > 20000) throw new PyError('Ausgabe abgebrochen: zu viel Text.', null, 'RuntimeError');
  }
  builtin(name, fn) { return { __builtin: name, fn }; }
  installBuiltins() {
    const needNum = (v, line, fnName) => {
      if (typeof v !== 'number') throw new PyError(`${fnName} braucht eine Zahl, bekommen: ${typeName(v)}.`, line, 'TypeError');
      return v;
    };
    const b = (name, fn) => this.global.set(name, this.builtin(name, function (args, kwargs, line) { return fn(args, kwargs, line, needNum); }));
    b('input', (args, kwargs, line) => {
      throw new PyError('input() gibt es im Simulator nicht – lies keine Tastatureingabe, sondern setze feste Werte, zum Beispiel x = 5.', line, 'RuntimeError');
    });
    b('open', (args, kwargs, line) => {
      throw new PyError('open() (Dateien) gibt es im Simulator nicht – arbeite mit Werten im Code, zum Beispiel Listen.', line, 'RuntimeError');
    });
    b('print', (args, kwargs, line) => {
      const unknown = Object.keys(kwargs).filter(k => k !== 'sep' && k !== 'end');
      if (unknown.length) throw new PyError(`print kennt den Schalter „${unknown[0]}“ nicht.`, line, 'TypeError');
      const sep = kwargs.sep === undefined ? ' ' : String(kwargs.sep);
      const end = kwargs.end === undefined ? '\n' : String(kwargs.end);
      this.append(args.map(v => formatValue(v)).join(sep) + end);
      return null;
    });
    b('len', (args, kwargs, line) => {
      const v = args[0];
      if (args.length !== 1) throw new PyError('len braucht genau einen Wert, zum Beispiel len(werte).', line, 'TypeError');
      if (typeof v === 'string' || Array.isArray(v)) return v.length;
      if (isTuple(v)) return v.__tuple.length;
      if (isRange(v)) return v.__range.values.length;
      throw new PyError(`len geht nicht mit ${typeName(v)}.`, line, 'TypeError');
    });
    b('range', (args, kwargs, line) => {
      if (!args.length || args.length > 3) throw new PyError('range braucht 1 bis 3 Zahlen, zum Beispiel range(5).', line, 'TypeError');
      const nums = args.map(v => { needNum(v, line, 'range'); if (!Number.isInteger(v)) throw new PyError('range braucht ganze Zahlen.', line, 'TypeError'); return v; });
      const [start, stop, step] = nums.length === 1 ? [0, nums[0], 1] : nums.length === 2 ? [nums[0], nums[1], 1] : nums;
      if (step === 0) throw new PyError('Die Schrittweite von range darf nicht 0 sein.', line, 'ValueError');
      const values = [];
      for (let x = start; step > 0 ? x < stop : x > stop; x += step) {
        values.push(x);
        if (values.length > 100000) throw new PyError('range ist zu groß (mehr als 100000 Zahlen).', line, 'RuntimeError');
      }
      return { __range: { start, stop, step, values } };
    });
    b('abs', (args, kwargs, line) => Math.abs(needNum(args[0], line, 'abs')));
    b('round', (args, kwargs, line) => {
      const x = needNum(args[0], line, 'round');
      const d = args[1] === undefined ? 0 : needNum(args[1], line, 'round');
      return roundHalfEven(x, Math.trunc(d));
    });
    b('min', (args, kwargs, line) => this.minMax(args, line, Math.min, 'min'));
    b('max', (args, kwargs, line) => this.minMax(args, line, Math.max, 'max'));
    b('sum', (args, kwargs, line) => {
      const items = this.materialize(args[0], line);
      let total = args[1] === undefined ? 0 : args[1];
      for (const x of items) total = this.binary('+', total, x, line);
      return total;
    });
    b('int', (args, kwargs, line) => {
      const v = args[0];
      if (typeof v === 'number') return Math.trunc(v);
      if (typeof v === 'boolean') return v ? 1 : 0;
      if (typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v.trim()))) return Math.trunc(Number(v.trim()));
      throw new PyError(`int kann ${formatValue(v, true)} nicht in eine ganze Zahl verwandeln.`, line, 'ValueError');
    });
    b('float', (args, kwargs, line) => {
      const v = args[0];
      if (typeof v === 'number') return v;
      if (typeof v === 'string' && Number.isFinite(Number(v.trim()))) return Number(v.trim());
      throw new PyError(`float kann ${formatValue(v, true)} nicht in eine Dezimalzahl verwandeln.`, line, 'ValueError');
    });
    b('str', args => formatValue(args[0]));
    b('bool', args => truthy(args[0]));
    b('list', (args, kwargs, line) => args.length ? [...this.materialize(args[0], line)] : []);
    b('sorted', (args, kwargs, line) => {
      const items = [...this.materialize(args[0], line)];
      const allNum = items.every(x => typeof x === 'number');
      const allStr = items.every(x => typeof x === 'string');
      if (!allNum && !allStr) throw new PyError('sorted braucht Zahlen oder Texte – nicht gemischt.', line, 'TypeError');
      return items.sort((x, y) => x < y ? -1 : x > y ? 1 : 0);
    });
    b('enumerate', (args, kwargs, line) => {
      const items = this.materialize(args[0], line);
      const start = args[1] === undefined ? (kwargs.start ?? 0) : args[1];
      return items.map((x, i) => ({ __tuple: [start + i, x] }));
    });
    b('zip', (args, kwargs, line) => {
      const lists = args.map(v => this.materialize(v, line));
      const n = Math.min(...lists.map(x => x.length));
      return Array.from({ length: n }, (_, i) => ({ __tuple: lists.map(x => x[i]) }));
    });
  }
  minMax(args, line, fn, name) {
    const items = args.length === 1 ? this.materialize(args[0], line) : args;
    if (!items.length) throw new PyError(`${name} braucht mindestens einen Wert.`, line, 'ValueError');
    let best = items[0];
    for (const x of items.slice(1)) {
      if (typeof x !== typeof best || (typeof x !== 'number' && typeof x !== 'string')) {
        throw new PyError(`${name} vergleicht nur Zahlen mit Zahlen oder Texte mit Texten.`, line, 'TypeError');
      }
      best = fn(best, x);
    }
    return best;
  }
  materialize(v, line) {
    if (Array.isArray(v)) return v;
    if (isTuple(v)) return v.__tuple;
    if (isRange(v)) return v.__range.values;
    if (typeof v === 'string') return [...v];
    throw new PyError(`${typeName(v)} ist kein wiederholbarer Wert. Nutze eine Liste, range(...) oder einen Text.`, line, 'TypeError');
  }
  intIndex(v, line, what = 'Index') {
    if (typeof v !== 'number' || !Number.isInteger(v)) throw new PyError(`${what} muss eine ganze Zahl sein.`, line, 'TypeError');
    return v;
  }
  binary(op, l, r, line) {
    if (op === '+') {
      if (typeof l === 'number' && typeof r === 'number') return l + r;
      if (typeof l === 'string' && typeof r === 'string') return l + r;
      if (Array.isArray(l) && Array.isArray(r)) return [...l, ...r];
      if (isTuple(l) && isTuple(r)) return { __tuple: [...l.__tuple, ...r.__tuple] };
      throw new PyError(`„+“ geht nicht zwischen ${typeName(l)} und ${typeName(r)}.`, line, 'TypeError');
    }
    if (op === '*') {
      if (typeof l === 'number' && typeof r === 'number') return l * r;
      if (typeof l === 'string' && typeof r === 'number') return l.repeat(Math.max(0, this.intIndex(r, line, 'Wiederholungszahl')));
      if (typeof r === 'string' && typeof l === 'number') return r.repeat(Math.max(0, this.intIndex(l, line, 'Wiederholungszahl')));
      if (Array.isArray(l) && typeof r === 'number') return Array(Math.max(0, this.intIndex(r, line, 'Wiederholungszahl'))).fill(null).flatMap(() => [...l]);
      if (Array.isArray(r) && typeof l === 'number') return Array(Math.max(0, this.intIndex(l, line, 'Wiederholungszahl'))).fill(null).flatMap(() => [...r]);
    }
    if (typeof l !== 'number' || typeof r !== 'number') {
      throw new PyError(`„${op}“ braucht Zahlen, bekommen: ${typeName(l)} und ${typeName(r)}.`, line, 'TypeError');
    }
    if (op === '-') return l - r;
    if (op === '/') { if (r === 0) throw new PyError('Division durch null ist nicht erlaubt.', line, 'ZeroDivisionError'); return l / r; }
    if (op === '//') { if (r === 0) throw new PyError('Division durch null ist nicht erlaubt.', line, 'ZeroDivisionError'); return Math.floor(l / r); }
    if (op === '%') { if (r === 0) throw new PyError('Division durch null ist nicht erlaubt (Modulo).', line, 'ZeroDivisionError'); return l - Math.floor(l / r) * r; }
    if (op === '**') return l ** r;
    throw new PyError(`„${op}“ wird vom Simulator nicht unterstützt.`, line, 'SyntaxError');
  }
  compare(op, l, r, line) {
    if (op === '==') return deepEqual(l, r);
    if (op === '!=') return !deepEqual(l, r);
    if (op === 'in' || op === 'not in') {
      let found;
      if (typeof r === 'string') {
        if (typeof l !== 'string') throw new PyError(`„in“ bei einem Text braucht links einen Text.`, line, 'TypeError');
        found = r.includes(l);
      } else found = this.materialize(r, line).some(x => deepEqual(x, l));
      return op === 'in' ? found : !found;
    }
    const comparable = (typeof l === 'number' && typeof r === 'number') || (typeof l === 'string' && typeof r === 'string');
    if (!comparable) throw new PyError(`„${op}“ vergleicht nur Zahlen mit Zahlen oder Texte mit Texten.`, line, 'TypeError');
    if (op === '<') return l < r;
    if (op === '<=') return l <= r;
    if (op === '>') return l > r;
    return l >= r;
  }
  callValue(callee, args, kwargs, line, label) {
    if (isBuiltin(callee)) {
      try { return callee.fn(args, kwargs, line); }
      catch (e) { if (e instanceof PyError) throw e; throw new PyError(e.message, line); }
    }
    if (isPyFunc(callee)) {
      const { name, params, body, env } = callee.__pyFunc;
      const local = new Env(env);
      const used = new Set();
      params.forEach((p, i) => {
        if (i < args.length) { local.set(p.name, args[i]); used.add(p.name); }
      });
      if (args.length > params.length) throw new PyError(`${name} bekommt ${params.length} Wert(e), gegeben wurden ${args.length}.`, line, 'TypeError');
      for (const [k, v] of Object.entries(kwargs)) {
        if (!params.some(p => p.name === k)) throw new PyError(`${name} kennt keinen Schalter „${k}“.`, line, 'TypeError');
        if (used.has(k)) throw new PyError(`${name}: „${k}“ wurde zweimal gegeben.`, line, 'TypeError');
        local.set(k, v); used.add(k);
      }
      for (const p of params) {
        if (!used.has(p.name)) {
          if (!p.def) throw new PyError(`${name} braucht einen Wert für „${p.name}“.`, line, 'TypeError');
          local.set(p.name, this.eval(p.def, env));
        }
      }
      try { this.execBlock(body, local); }
      catch (e) {
        if (e instanceof ReturnSignal) return e.value;
        if (e instanceof BreakSignal || e instanceof ContinueSignal) throw new PyError('„break“/„continue“ steht außerhalb einer Schleife.', line, 'SyntaxError');
        throw e;
      }
      return null;
    }
    throw new PyError(`${label} ist nicht aufrufbar (Typ: ${typeName(callee)}). Steht davor ein Wert statt einer Funktion?`, line, 'TypeError');
  }
  listMethod(obj, name, args, line) {
    if (Array.isArray(obj) && name === 'append') {
      if (args.length !== 1) throw new PyError('append braucht genau einen Wert, zum Beispiel werte.append(3).', line, 'TypeError');
      obj.push(args[0]);
      return null;
    }
    if (Array.isArray(obj) && name === 'pop') {
      if (obj.length === 0) throw new PyError('pop aus einer leeren Liste geht nicht.', line, 'IndexError');
      return args.length ? obj.splice(this.intIndex(args[0], line), 1)[0] : obj.pop();
    }
    if (typeof obj === 'string') {
      if (name === 'join') return this.materialize(args[0], line).map(x => formatValue(x)).join(obj);
      if (name === 'upper') return obj.toUpperCase();
      if (name === 'lower') return obj.toLowerCase();
      if (name === 'strip') return obj.trim();
      if (name === 'replace') return obj.split(String(args[0])).join(String(args[1]));
      if (name === 'split') return args.length ? obj.split(String(args[0])) : obj.trim().split(/\s+/).filter(Boolean);
    }
    throw new PyError(`${typeName(obj)} hat keine Methode „${name}“.`, line, 'AttributeError');
  }
  evalAttr(node, env) {
    const obj = this.eval(node.obj, env);
    if (isModule(obj)) {
      if (Object.hasOwn(obj.attrs, node.name)) {
        const v = obj.attrs[node.name];
        return typeof v === 'function' ? this.builtin(`math.${node.name}`, (args, kwargs, line) => v(...args)) : v;
      }
      throw new PyError(`Das Modul math hat kein „${node.name}“. Verfügbar sind zum Beispiel exp, sqrt, log, pi und e.`, node.line, 'AttributeError');
    }
    if ((Array.isArray(obj) && ['append', 'pop'].includes(node.name)) ||
        (typeof obj === 'string' && ['join', 'upper', 'lower', 'strip', 'replace', 'split'].includes(node.name))) {
      return this.builtin(node.name, (args, kwargs, line) => this.listMethod(obj, node.name, args, line));
    }
    throw new PyError(`${typeName(obj)} hat kein Attribut „${node.name}“.`, node.line, 'AttributeError');
  }
  evalFString(raw, env, line) {
    let out = '';
    let i = 0;
    while (i < raw.length) {
      const c = raw[i];
      if (c === '{' && raw[i + 1] === '{') { out += '{'; i += 2; continue; }
      if (c === '}' && raw[i + 1] === '}') { out += '}'; i += 2; continue; }
      if (c === '{') {
        const end = raw.indexOf('}', i);
        if (end < 0) throw new PyError('Im f-String fehlt die schließende Klammer „}“.', line, 'SyntaxError');
        let inner = raw.slice(i + 1, end).trim();
        let spec = '';
        // Formatangabe wie f"{x:.2f}" – Doppelpunkt außerhalb von Klammern.
        let depth = 0;
        for (let j = 0; j < inner.length; j++) {
          if (inner[j] === '(' || inner[j] === '[') depth++;
          else if (inner[j] === ')' || inner[j] === ']') depth--;
          else if (inner[j] === ':' && depth === 0) { spec = inner.slice(j + 1).trim(); inner = inner.slice(0, j).trim(); break; }
        }
        if (!inner) throw new PyError('Im f-String steht keine Variable in den Klammern.', line, 'SyntaxError');
        const sub = new ExprParser(tokenize(inner, line), line);
        const value = this.eval(sub.parseExpr(), env);
        sub.expectEnd('im f-String');
        const m = spec.match(/^\.(\d+)([fFgG])$/);
        if (!spec) out += formatValue(value);
        else if (m && typeof value === 'number') out += m[2].toLowerCase() === 'f' ? value.toFixed(Number(m[1])) : String(Number(value.toPrecision(Number(m[1]))));
        else throw new PyError(`Die Formatangabe „${spec}“ wird vom Simulator nicht unterstützt (zum Beispiel .2f geht).`, line, 'SyntaxError');
        i = end + 1;
        continue;
      }
      out += c;
      i++;
    }
    return out;
  }
  eval(node, env) {
    this.tick(node.line);
    switch (node.k) {
      case 'num': case 'str': case 'const': return node.v;
      case 'fstr': return this.evalFString(node.v, env, node.line);
      case 'name': return env.get(node.v, node.line);
      case 'list': return node.items.map(x => this.eval(x, env));
      case 'tuple': return { __tuple: node.items.map(x => this.eval(x, env)) };
      case 'unary': {
        const v = this.eval(node.arg, env);
        if (node.op === 'not') return !truthy(v);
        if (typeof v !== 'number') throw new PyError(`Vor ${typeName(v)} geht „${node.op}“ nicht.`, node.line, 'TypeError');
        return node.op === '-' ? -v : v;
      }
      case 'binary': {
        if (node.op === 'and') { const l = this.eval(node.l, env); return truthy(l) ? this.eval(node.r, env) : l; }
        if (node.op === 'or') { const l = this.eval(node.l, env); return truthy(l) ? l : this.eval(node.r, env); }
        return this.binary(node.op, this.eval(node.l, env), this.eval(node.r, env), node.line);
      }
      case 'cmp': return this.compare(node.op, this.eval(node.l, env), this.eval(node.r, env), node.line);
      case 'attr': return this.evalAttr(node, env);
      case 'index': {
        const obj = this.eval(node.obj, env);
        const idx = this.intIndex(this.eval(node.index, env), node.line);
        const items = typeof obj === 'string' ? [...obj] : this.materialize(obj, node.line);
        const at = idx < 0 ? items.length + idx : idx;
        if (at < 0 || at >= items.length) throw new PyError('Index außerhalb der Liste – es gibt nicht so viele Werte.', node.line, 'IndexError');
        return items[at];
      }
      case 'slice': {
        const obj = this.eval(node.obj, env);
        if (typeof obj !== 'string' && !Array.isArray(obj) && !isTuple(obj)) throw new PyError('[...] mit : geht nur bei Listen und Texten.', node.line, 'TypeError');
        const items = typeof obj === 'string' ? [...obj] : Array.isArray(obj) ? obj : obj.__tuple;
        const n = items.length;
        const norm = (v, dflt) => {
          if (v === null || v === undefined) return dflt;
          const num = this.intIndex(this.eval(v, env), node.line, 'Slice-Grenze');
          return Math.max(0, Math.min(n, num < 0 ? n + num : num));
        };
        const sliced = items.slice(norm(node.lower, 0), norm(node.upper, n));
        return typeof obj === 'string' ? sliced.join('') : isTuple(obj) ? { __tuple: sliced } : sliced;
      }
      case 'call': {
        const callee = this.eval(node.fn, env);
        const args = node.args.map(a => this.eval(a, env));
        const kwargs = {};
        for (const kw of node.kwargs) kwargs[kw.name] = this.eval(kw.expr, env);
        const label = node.fn.k === 'name' ? `„${node.fn.v}“` : (node.fn.k === 'attr' ? `„${node.fn.name}“` : 'Der Wert');
        return this.callValue(callee, args, kwargs, node.line, label);
      }
      default: throw new PyError('Dieser Ausdruck wird vom Simulator nicht unterstützt.', node.line, 'SyntaxError');
    }
  }
  assignTarget(target, value, env) {
    if (target.k === 'name') { env.set(target.v, value); return; }
    if (target.k === 'index') {
      const obj = this.eval(target.obj, env);
      if (!Array.isArray(obj)) throw new PyError('Links vom „=“ steht ein Listenplatz, aber das ist keine Liste.', target.line, 'TypeError');
      const idx = this.intIndex(this.eval(target.index, env), target.line);
      const at = idx < 0 ? obj.length + idx : idx;
      if (at < 0 || at >= obj.length) throw new PyError('Index außerhalb der Liste – es gibt nicht so viele Werte.', target.line, 'IndexError');
      obj[at] = value;
      return;
    }
    throw new PyError('Links vom „=“ muss ein Name oder ein Listenplatz stehen.', target.line, 'SyntaxError');
  }
  execImport(node, env) {
    const tokens = node.tokens;
    const nameOf = (t, msg) => { if (t?.t !== 'name') throw new PyError(msg, node.line, 'SyntaxError'); return t.v; };
    if (tokens[0].v === 'import') {
      const mod = nameOf(tokens[1], 'Schreibe zum Beispiel: import math');
      let alias = mod;
      if (tokens[2]?.v === 'as') alias = nameOf(tokens[3], 'Nach „as“ muss ein Name stehen.');
      else if (tokens.length > 2) throw new PyError('import mit mehreren Modulen wird vom Simulator nicht unterstützt.', node.line, 'SyntaxError');
      if (mod !== 'math') throw new PyError(`Das Modul „${mod}“ wird vom Simulator nicht unterstützt. Verfügbar ist nur „math“.`, node.line, 'ModuleNotFoundError');
      env.set(alias, this.math);
      return;
    }
    // from math import exp, sqrt
    const mod = nameOf(tokens[1], 'Schreibe zum Beispiel: from math import exp');
    if (tokens[2]?.v !== 'import') throw new PyError('Schreibe zum Beispiel: from math import exp', node.line, 'SyntaxError');
    if (mod !== 'math') throw new PyError(`Das Modul „${mod}“ wird vom Simulator nicht unterstützt. Verfügbar ist nur „math“.`, node.line, 'ModuleNotFoundError');
    const names = splitTop(tokens.slice(3), ',').filter(p => p.length);
    for (const part of names) {
      const attr = nameOf(part[0], 'Nach „import“ müssen Namen aus math stehen, zum Beispiel exp.');
      let alias = attr;
      if (part[1]?.v === 'as') alias = nameOf(part[2], 'Nach „as“ muss ein Name stehen.');
      if (!Object.hasOwn(this.math.attrs, attr)) throw new PyError(`Das Modul math hat kein „${attr}“.`, node.line, 'AttributeError');
      const v = this.math.attrs[attr];
      env.set(alias, typeof v === 'function' ? this.builtin(`math.${attr}`, (args, kwargs, line) => v(...args)) : v);
    }
  }
  exec(node, env) {
    this.tick(node.line);
    switch (node.k) {
      case 'expr': this.eval(node.value, env); return;
      case 'pass': return;
      case 'break': throw new BreakSignal();
      case 'continue': throw new ContinueSignal();
      case 'return': throw new ReturnSignal(node.value ? this.eval(node.value, env) : null);
      case 'assign': {
        const value = this.eval(node.value, env);
        if (node.targets.length === 1) { this.assignTarget(node.targets[0], value, env); return; }
        const items = isTuple(value) ? value.__tuple : Array.isArray(value) ? value : null;
        if (!items) throw new PyError('Links stehen mehrere Namen, rechts muss eine Liste oder ein Tupel mit gleich vielen Werten stehen.', node.line, 'TypeError');
        if (items.length !== node.targets.length) throw new PyError(`Zu ${items.length < node.targets.length ? 'wenige' : 'viele'} Werte rechts (${items.length}) für ${node.targets.length} Namen links.`, node.line, 'ValueError');
        node.targets.forEach((t, i) => this.assignTarget(t, items[i], env));
        return;
      }
      case 'augassign': {
        const current = this.eval(node.target, env);
        const next = this.binary(node.op, current, this.eval(node.value, env), node.line);
        this.assignTarget(node.target, next, env);
        return;
      }
      case 'import': this.execImport(node, env); return;
      case 'def': env.set(node.name, { __pyFunc: { name: node.name, params: node.params, body: node.body, env } }); return;
      case 'if': {
        for (const branch of node.branches) {
          if (truthy(this.eval(branch.cond, env))) { this.execBlock(branch.body, env); return; }
        }
        if (node.elseBody) this.execBlock(node.elseBody, env);
        return;
      }
      case 'while': {
        for (;;) {
          this.tick(node.line);
          if (!truthy(this.eval(node.cond, env))) break;
          try { this.execBlock(node.body, env); }
          catch (e) {
            if (e instanceof BreakSignal) break;
            if (e instanceof ContinueSignal) continue;
            throw e;
          }
        }
        return;
      }
      case 'for': {
        const items = this.materialize(this.eval(node.iter, env), node.line);
        for (const item of [...items]) {
          this.tick(node.line);
          if (node.varNames.length === 1) {
            env.set(node.varNames[0], item);
          } else {
            const parts = isTuple(item) ? item.__tuple : Array.isArray(item) ? item : null;
            if (!parts || parts.length !== node.varNames.length) {
              throw new PyError(`Jede Runde muss ${node.varNames.length} Werte liefern, zum Beispiel aus enumerate(...) oder zip(...).`, node.line, 'ValueError');
            }
            node.varNames.forEach((name, i) => env.set(name, parts[i]));
          }
          try { this.execBlock(node.body, env); }
          catch (e) {
            if (e instanceof BreakSignal) break;
            if (e instanceof ContinueSignal) continue;
            throw e;
          }
        }
        return;
      }
      default: throw new PyError('Diese Anweisung wird vom Simulator nicht unterstützt.', node.line, 'SyntaxError');
    }
  }
  execBlock(body, env) { for (const stmt of body) this.exec(stmt, env); }
}

// Prüft, ob jede erwartete Zeile in der Ausgabe vorkommt (als ganze Zeile
// oder als Teil einer Zeile – so bleibt 4 für Vorschlagswerte wie 4.0 gültig).
export function outputMatches(output, expected) {
  const lines = String(output).split(/\r\n|\n|\r/).map(line => line.trim()).filter(Boolean);
  return expected.every(want => lines.some(line => line === want || line.includes(want)));
}

export function runPython(code, options = {}) {
  const interpreter = new Interpreter(options);
  try {
    const program = new StmtParser(logicalLines(String(code))).parseProgram();
    interpreter.execBlock(program, interpreter.global);
    return { output: interpreter.output, error: null, steps: interpreter.steps };
  } catch (e) {
    if (e instanceof ReturnSignal) {
      return { output: interpreter.output, error: { message: 'SyntaxError: „return“ steht außerhalb einer Funktion.', line: null }, steps: interpreter.steps };
    }
    if (e instanceof BreakSignal || e instanceof ContinueSignal) {
      return { output: interpreter.output, error: { message: 'SyntaxError: „break“/„continue“ steht außerhalb einer Schleife.', line: null }, steps: interpreter.steps };
    }
    if (e instanceof PyError) {
      const where = e.line ? ` (Zeile ${e.line})` : '';
      return { output: interpreter.output, error: { message: `${e.kind}: ${e.message}${where}`, line: e.line }, steps: interpreter.steps };
    }
    return { output: interpreter.output, error: { message: `Fehler: ${e?.message ?? 'Unbekannter Fehler'}`, line: null }, steps: interpreter.steps };
  }
}
