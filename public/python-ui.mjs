import { runPython, outputMatches } from './python-simulator.mjs';
import { pythonExamples, pythonExercises, pythonReference } from './python-content.mjs';
import { disclosure, feedback, link } from './study-ui.mjs';

const esc = text => String(text)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const storeKey = 'ki-lernstudio:python:v1';
function readStore() {
  try {
    const data = JSON.parse(localStorage.getItem(storeKey));
    return {
      code: data?.code && typeof data.code === 'object' ? data.code : {},
      done: Array.isArray(data?.done) ? data.done.filter(id => pythonExercises.some(e => e.id === id)) : [],
      last: typeof data?.last === 'string' ? data.last : null,
    };
  } catch { return { code: {}, done: [], last: null }; }
}

export function pythonPage() {
  return '<section class="python-page">' +
    '<h1>Python-Simulator</h1>' +
    '<p class="intro">Schreibe Python und führe es direkt aus – ohne Installation und ohne Konto. Der Simulator läuft komplett in deinem Browser: Dein Code wird an keinen Server geschickt. Zu jeder Übung gehören Erklärungen, ein Tipp und eine Musterlösung.</p>' +
    disclosure('Was kann der Simulator – und was nicht?', '<p><strong>Kann:</strong> Variablen, Rechnen (+, −, *, /, //, %, **), Listen, if/elif/else, for- und while-Schleifen, eigene Funktionen mit def und return, print mit f-Strings, sowie <code>import math</code> mit exp, sqrt, log, sin, cos, pi und e.</p>' +
      '<p><strong>Kann nicht:</strong> Dateien lesen, Internet, Grafiken und Pakete wie numpy oder sklearn. Andere Module als math meldet er mit Hinweis. Der Simulator stoppt nach einer begrenzten Zahl von Schritten, damit eine Endlosschleife nichts einfriert.</p>' +
      '<p><strong>Gut zu wissen:</strong> Zahlen schreibt der Simulator kürzer als echtes Python (aus 4 / 2 wird 2 statt 2.0). Alles andere – Syntax, Einrückung und die Rechenwege – ist echtes Python. Was hier läuft, läuft in einer üblichen Python-Installation fast gleich.</p>', true) +
    '<p id="py-progress" class="matches" role="status"></p>' +
    '<div class="py-controls">' +
      '<label class="py-select" for="py-select">Übung oder Beispiel wählen' +
        '<select id="py-select">' +
          '<optgroup label="Übungen mit Prüfung">' + pythonExercises.map(e => '<option value="uebung:' + e.id + '">' + esc(e.title) + '</option>').join('') + '</optgroup>' +
          '<optgroup label="Freie Beispiele zum Ausprobieren">' + pythonExamples.map(e => '<option value="beispiel:' + e.id + '">' + esc(e.title) + '</option>').join('') + '</optgroup>' +
        '</select></label>' +
    '</div>' +
    '<div id="py-exercise-info"></div>' +
    '<section class="py-editor-section" aria-labelledby="py-editor-title">' +
      '<div class="py-editor-head"><h2 id="py-editor-title">Dein Code</h2>' +
      '<div class="actions">' +
        '<button class="primary" type="button" id="py-run">Ausführen</button>' +
        '<button class="secondary" type="button" id="py-check" hidden>Übung prüfen</button>' +
        '<button class="secondary" type="button" id="py-reset">Startcode zurücksetzen</button>' +
      '</div></div>' +
      '<p class="field-hint">Tipp: Mit <kbd>Strg</kbd> + <kbd>Enter</kbd> (Mac: <kbd>⌘</kbd> + <kbd>Enter</kbd>) führst du direkt aus. Ein <kbd>Tab</kbd> im Editor rückt um 4 Leerzeichen ein. Dein Code wird nur in diesem Browser gespeichert.</p>' +
      '<textarea id="py-code" rows="13" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Python-Code"></textarea>' +
      '<h3>Ausgabe</h3>' +
      '<pre id="py-output" class="py-output" tabindex="0" aria-live="polite">Noch nichts ausgeführt – schreibe Code und drücke „Ausführen“.</pre>' +
      '<p class="feedback" id="py-feedback" role="status"></p>' +
    '</section>' +
    '<section class="python-reference" aria-labelledby="py-reference-title">' +
      '<h2 id="py-reference-title">Python kurz erklärt</h2>' +
      '<p class="intro">Die wichtigsten Bausteine aus den Übungen. Klappe ein Thema auf, lies das Beispiel und probiere es oben im Editor aus.</p>' +
      pythonReference.map(([title, code, text], i) =>
        disclosure(esc(title), '<pre class="py-code-block">' + esc(code) + '</pre><p>' + esc(text) + '</p>', i === 0)).join('') +
    '</section>' +
  '</section>';
}

function exerciseInfo(exercise, done) {
  return '<div class="py-exercise">' +
    '<p class="source-label">' + esc(exercise.level) + ' · ' + esc(exercise.topic) + (done ? ' · <span id="py-done-badge">bereits geschafft ✓</span>' : '') + '</p>' +
    '<h2 id="py-exercise-title">' + esc(exercise.title) + '</h2>' +
    '<section class="quiz py-task" aria-labelledby="py-task-title"><h3 id="py-task-title">Aufgabe</h3><p>' + esc(exercise.task) + '</p></section>' +
    '<section aria-labelledby="py-steps-title"><h3 id="py-steps-title">Einfach erklärt</h3><ol class="lesson-steps">' +
      exercise.steps.map(([name, body], i) => '<li>' + disclosure(esc(name), '<p>' + esc(body) + '</p>', i === 0) + '</li>').join('') +
    '</ol></section>' +
    disclosure('Tipp anzeigen', '<p>' + esc(exercise.hint) + '</p>') +
    disclosure('Musterlösung ansehen', '<pre class="py-code-block">' + esc(exercise.solution) + '</pre><p> Erst selbst versuchen – die Musterlösung kannst du dir danach in den Editor laden und ausführen.</p><button class="secondary" type="button" id="py-load-solution">Musterlösung in den Editor laden</button>') +
    '<p>' + link(exercise.link.kind + '/' + exercise.link.id, esc(exercise.link.label), 'back') + '</p>' +
  '</div>';
}

function exampleInfo(example) {
  return '<div class="py-exercise">' +
    '<p class="source-label">Freies Beispiel</p>' +
    '<h2 id="py-exercise-title">' + esc(example.title) + '</h2>' +
    '<p>Ändere Werte und Rechenschritte und führe den Code erneut aus. Bei den Übungen oben bekommst du eine Rückmeldung, ob die Ausgabe stimmt.</p>' +
  '</div>';
}

export function bindPython(preferredKey = null) {
  const store = readStore();
  const select = document.querySelector('#py-select');
  const editor = document.querySelector('#py-code');
  const output = document.querySelector('#py-output');
  const feedbackNode = document.querySelector('#py-feedback');
  const info = document.querySelector('#py-exercise-info');
  const checkButton = document.querySelector('#py-check');
  const resetButton = document.querySelector('#py-reset');
  const progress = document.querySelector('#py-progress');
  let currentKey = null;
  let currentExercise = null;

  const save = () => {
    try { localStorage.setItem(storeKey, JSON.stringify(store)); } catch { /* ohne Speicher läuft die Seite weiter */ }
  };
  const parseKey = key => {
    const [kind, id] = key.split(':');
    return kind === 'beispiel'
      ? { kind, item: pythonExamples.find(e => e.id === id) }
      : { kind: 'uebung', item: pythonExercises.find(e => e.id === id) };
  };
  const defaultCode = item => item.starter ?? item.code;

  function updateProgress() {
    progress.textContent = store.done.length + ' von ' + pythonExercises.length + ' Übungen geschafft.';
  }

  function load(key) {
    const { kind, item } = parseKey(key);
    if (!item) return;
    currentKey = key;
    currentExercise = kind === 'uebung' ? item : null;
    store.last = key;
    save();
    editor.value = store.code[key] ?? defaultCode(item);
    output.textContent = 'Noch nichts ausgeführt – drücke „Ausführen“.';
    feedback(feedbackNode, '', '');
    checkButton.hidden = kind !== 'uebung';
    resetButton.textContent = kind === 'uebung' ? 'Startcode zurücksetzen' : 'Beispiel zurücksetzen';
    info.innerHTML = kind === 'uebung' ? exerciseInfo(item, store.done.includes(item.id)) : exampleInfo(item);
  }

  select.addEventListener('change', () => {
    if (currentKey) { store.code[currentKey] = editor.value; save(); }
    load(select.value);
  });

  info.addEventListener('click', event => {
    if (event.target.closest('#py-load-solution') && currentExercise) {
      editor.value = currentExercise.solution;
      store.code[currentKey] = editor.value;
      save();
      editor.focus();
      feedback(feedbackNode, 'retry', 'Musterlösung geladen. Führe sie aus und vergleiche sie mit deinem Weg – danach kannst du sie für die Prüfung abgeben oder den Startcode zurücksetzen.');
    }
  });

  editor.addEventListener('input', () => {
    if (currentKey) { store.code[currentKey] = editor.value; save(); }
  });
  editor.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      run(false);
    } else if (event.key === 'Tab') {
      event.preventDefault();
      const start = editor.selectionStart;
      editor.value = editor.value.slice(0, start) + '    ' + editor.value.slice(editor.selectionEnd);
      editor.selectionStart = editor.selectionEnd = start + 4;
      if (currentKey) { store.code[currentKey] = editor.value; save(); }
    }
  });

  function run(check) {
    const result = runPython(editor.value);
    let shown = result.output;
    if (result.error) {
      shown += (shown && !shown.endsWith('\n') ? '\n' : '') + result.error.message;
    }
    output.textContent = shown || '(keine Ausgabe – hast du print(...) verwendet?)';
    if (result.error) {
      feedback(feedbackNode, 'retry', check
        ? 'Der Code hat einen Fehler – lies die Meldung unter „Ausgabe“, passe die genannte Zeile an und prüfe erneut.'
        : 'Da stimmt etwas nicht. Die Meldung in der Ausgabe nennt den Fehler und die Zeile.');
      return result;
    }
    if (check && currentExercise) {
      if (outputMatches(result.output, currentExercise.expected)) {
        if (!store.done.includes(currentExercise.id)) {
          store.done.push(currentExercise.id);
          save();
          updateProgress();
        }
        feedback(feedbackNode, 'right', 'Richtig! Die Ausgabe passt zur Aufgabe. ' + (store.done.length === pythonExercises.length ? 'Alle Übungen geschafft – stark!' : 'Ändere gern die Zahlen und prüfe, ob dein Code weiter stimmt.'));
        const badge = document.querySelector('#py-done-badge');
        if (!badge) info.innerHTML = exerciseInfo(currentExercise, true);
      } else {
        feedback(feedbackNode, 'retry', 'Die Ausgabe passt noch nicht. Erwartet wird unter anderem: „' + currentExercise.expected.join('“, „') + '“. Lies die Aufgabe, den Tipp und die Erklärungen oben noch einmal.');
      }
    } else if (check) {
      feedback(feedbackNode, 'retry', 'Wähle oben eine Übung, um ihre Ausgabe zu prüfen.');
    }
    return result;
  }

  document.querySelector('#py-run').addEventListener('click', () => run(false));
  checkButton.addEventListener('click', () => run(true));
  resetButton.addEventListener('click', () => {
    const { item } = parseKey(currentKey);
    if (!item) return;
    editor.value = defaultCode(item);
    delete store.code[currentKey];
    save();
    output.textContent = 'Startcode wiederhergestellt – drücke „Ausführen“.';
    feedback(feedbackNode, '', '');
    editor.focus();
  });

  const initial = parseKey(preferredKey ?? '')?.item ? preferredKey : parseKey(store.last ?? '')?.item ? store.last : 'uebung:' + pythonExercises[0].id;
  select.value = initial;
  load(initial);
  updateProgress();
}
