import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { labs } from '../public/labs.mjs';
import { modules } from '../public/lessons.mjs';
import { formulas, glossary } from '../public/reference.mjs';
import { distribution, gini, entropy, metrics, parseSeries, sigmoid } from '../public/math.mjs';
import { chart } from '../public/charts.mjs';
import { examCases, examDqr6, examTopics } from '../public/exam-content.mjs';
import { answerValue } from '../public/study-ui.mjs';
import { LEVELS, levelOf } from '../public/levels.mjs';
import { feedbackUrl } from '../public/feedback.mjs';
import { attemptExpired, buildExam, createAttempt, gradeExam, normalizeAnswer, sanitizeAttempt } from '../public/exam-mode.mjs';
import { outputMatches, runPython } from '../public/python-simulator.mjs';
import { pythonByLesson, pythonExamples, pythonExercises } from '../public/python-content.mjs';

test('Sigmoid und Klassifikationsmetriken stimmen bei Beispielwerten und leeren Nennern', () => {
  assert.equal(sigmoid(0),0.5);
  assert.ok(Math.abs(sigmoid(0.35)-0.58661758)<1e-7);
  assert.deepEqual(metrics(8,2,4,16),[0.8,0.8,2/3,8/11]);
  assert.deepEqual(metrics(0,0,0,0),[null,null,null,null]);
});

test('Gini, gewichteter Split und Entropie berücksichtigen Klassenanteile', () => {
  assert.equal(gini(4,0),0);
  assert.ok(Math.abs(gini(6,4)-0.48)<1e-10);
  assert.equal(entropy(5,5),1);
  assert.equal(entropy(4,0),0);
  assert.equal(labs.gini.run([4,0,2,4]).result,'ΔG = 0,2133');
});

test('Tukey-Zaun ist inklusiv und Whisker enden an echten Werten', () => {
  const data=distribution([15,1,2,3,4,5,6]);
  assert.deepEqual([data.q1,data.q2,data.q3],[2,4,6]);
  assert.deepEqual(data.fences,[-4,12]);
  assert.deepEqual(data.whiskers,[1,6]);
  assert.deepEqual(data.outliers,[15]);
  assert.deepEqual(distribution([1,2,3,4,5,6,12]).whiskers,[1,12]);
  assert.equal(distribution([2,4,6]).variance,8/3);
  assert.equal(distribution([2,4,6]).sampleVariance,4);
});

test('Weitere Rechenexperimente liefern die erwarteten Beispielwerte', () => {
  assert.equal(labs.gradient.run([0,2,1,0.1]).result,'w neu = 0,1');
  assert.equal(labs.gerade.run([2,-1,4]).result,'ŷ = 7');
  assert.equal(labs.scaler.run([30,50]).result,'Min-Max: 0,5');
  assert.equal(labs.pruning.run([0.02]).result,'Kleiner Baum');
  assert.equal(labs.baum.run([1.9,2]).result,'Setosa');
  assert.equal(labs.steuer.run([200,19]).result,'238 € brutto');
  assert.equal(labs.prozess.run([40,30]).result,'25 %');
  assert.equal(labs.folds.run([80,80,70,80,90]).result,'80 % im Mittel');
});

test('Lerninhalte haben eindeutige Ziele und alle Labore zeichnen ihre Grenzwerte', () => {
  const all=modules.flatMap(m=>m.lessons);
  assert.equal(new Set(modules.map(m=>m.id)).size,modules.length);
  assert.ok(modules.every(m=>!/^w\d+$/.test(m.id)&&!m.label));
  const ids=new Set(all.map(item=>item.id));
  for(const topic of examTopics)for(const id of topic.lessons)assert.ok(ids.has(id),id);
  assert.equal(new Set(examCases.map(item=>item.id)).size,examCases.length);
  for(const item of examCases){
    assert.ok(Object.hasOwn(labs,item.lab));
    assert.ok(item.tasks.every(task=>Number.isFinite(task.answer)&&task.explanation));
  }
  assert.equal(new Set(all.map(l=>l.id)).size,all.length);
  assert.equal(new Set(glossary.map(([name])=>name)).size,glossary.length);
  for(const lesson of all) {
    assert.ok(lesson.quiz.choices[lesson.quiz.correct],lesson.id);
    if(lesson.lab) assert.ok(Object.hasOwn(labs,lesson.lab),lesson.id);
  }
  for(const formula of formulas) assert.ok(Object.hasOwn(labs,formula.lab),formula.name);
  for(const [id,lab] of Object.entries(labs)) {
    for(const edge of ['min','value','max']) {
      const data=lab.run(lab.inputs.map(input=>input[edge]??input.value));
      assert.ok(data.steps.length,id);
      assert.doesNotMatch(chart(data.plot),/NaN|Infinity|undefined/,id);
    }
  }
});

test('Neue Experimente behandeln eigene Dezimalwerte und prüfen die erwarteten Ergebnisse', () => {
  assert.deepEqual(parseSeries('−2; 0; 2,5'),[-2,0,2.5]);
  for(const invalid of ['2', '2; undefiniert', '2; Infinity', '1; 1000001', '2;'])assert.equal(parseSeries(invalid),null);
  assert.equal(labs.datenwerte.run(['2; 4; 6']).result,'Mittelwert 4');
  assert.ok(labs.datenwerte.run(['kein Wert']).error);
  assert.equal(labs.fehler.run([1,-2,3]).result,'RMSE 2,1602');
  assert.equal(labs.entropie.run([4,0,0,4]).result,'IG: 1 Bit');
  assert.equal(labs.neuron.run([2,-1,.5,2,.5]).result,'ReLU = 0');
  assert.ok(labs.grenze.run([0,0,0,2,3]).note.includes('null'));
  assert.equal(labs.schwellenwert.run([50]).result,'Recall 60 %');
  assert.equal(labs.iris.run([3,2]).result,'Accuracy 96,6667 %');
  const first=labs.batch.run([.1,1]).plot.values;
  assert.ok(first[1]<first[0]);
  assert.equal(labs.batch.run([0,3]).plot.values[3],first[0]);
});

test('Die statische Startseite verweist auf vorhandene Dateien', async () => {
  const index=await readFile('public/index.html','utf8');
  assert.match(index,/<html lang="de">/);
  for(const path of index.matchAll(/(?:href|src)="\/([^"]+)"/g)) {
    assert.ok((await readFile('public/'+path[1].split('?')[0])).length,path[1]);
  }
  const headers=await readFile('public/_headers','utf8');
  assert.match(headers,/script-src 'self'/);
  assert.match(headers,/frame-ancestors 'none'/);
});

test('Lernstufen, Feedback-Links und Prüfungsmodus sind vollständig und konsistent', () => {
  const all = modules.flatMap(m => m.lessons);
  assert.equal(all.length, 52);
  for (const lesson of all) assert.ok(Object.hasOwn(LEVELS, lesson.level), lesson.id);
  assert.equal(all.filter(l => l.level === 'anfaenger').length, 12);
  assert.equal(all.filter(l => l.level === 'profi').length, 11);
  assert.equal(levelOf('unbekannt'), 'fortgeschritten');
  const url = feedbackUrl('bug', { page: 'Lektion: Test', lesson: 'Test (test)', title: 'Test', url: 'https://ki-lernstudio.pages.dev/#/lektion/test' });
  assert.ok(url.startsWith('https://github.com/mixxermannipro/ki-lernstudio/issues/new?'));
  assert.ok(url.includes('labels=bug'));
  assert.ok(new URL(url).searchParams.get('body').includes('Lektion: Test'));
  assert.ok(feedbackUrl('lerninhalt', { page: 'Start' }).includes('labels=lerninhalt'));
  const exam = buildExam(all, 10, () => 0.5);
  assert.equal(exam.length, 10);
  assert.equal(new Set(exam.map(q => q.id)).size, 10);
  const graded = gradeExam(exam, exam.map(q => q.correct));
  assert.equal(graded.score, 10);
  assert.equal(graded.wrong.length, 0);
  assert.ok(graded.byTopic.every(t => t.right === t.total));
  const gradedWrong = gradeExam(exam, exam.map(() => -1));
  assert.equal(gradedWrong.score, 0);
  assert.equal(gradedWrong.wrong.length, 10);
});

test('Kurztest: offene Antworten zählen nie als richtig, auch nicht bei Option eins', () => {
  const questions = [0, 1, 1].map((correct, i) => ({
    id: 'test-' + i, title: 'T', module: 'Thema', prompt: 'P', choices: ['a', 'b'], correct, feedback: 'Begründung',
  }));
  // FormData liefert fuer unbeantwortete Fragen null; Number(null) waere 0.
  const empty = gradeExam(questions, [null, undefined, '']);
  assert.equal(empty.score, 0);
  assert.deepEqual(empty.details.map(d => d.status), ['offen', 'offen', 'offen']);
  assert.deepEqual(empty.details.map(d => d.chosen), [null, null, null]);
  assert.equal(empty.open.length, 3);
  assert.equal(empty.wrong.length, 3);
  const mixed = gradeExam(questions, [0, 0, null]);
  assert.equal(mixed.score, 1);
  assert.deepEqual(mixed.details.map(d => d.status), ['richtig', 'falsch', 'offen']);
  assert.equal(mixed.details[1].chosen, 0);
  assert.equal(mixed.byTopic[0].open, 1);
  assert.equal(normalizeAnswer('2', 3), 2);
  assert.equal(normalizeAnswer(3, 3), null);
  assert.equal(normalizeAnswer(-1, 3), null);
  assert.equal(normalizeAnswer(1.5, 3), null);
});

test('Kurztest-Versuch: Speicherstand, Ablauf und Üben ohne Zeitdruck', () => {
  const timed = createAttempt(['a', 'b'], 'kurztest', 1000);
  assert.deepEqual(timed.answers, [null, null]);
  assert.equal(timed.endsAt, 1000 + 10 * 60000);
  assert.equal(attemptExpired(timed, timed.endsAt - 1), false);
  assert.equal(attemptExpired(timed, timed.endsAt), true);
  const practice = createAttempt(['a'], 'ueben', 1000);
  assert.equal(practice.endsAt, null);
  assert.equal(attemptExpired(practice, Number.MAX_SAFE_INTEGER), false);
  const restored = sanitizeAttempt({ ...timed, answers: [1, null] });
  assert.deepEqual(restored.questionIds, ['a', 'b']);
  assert.deepEqual(restored.answers, [1, null]);
  assert.equal(restored.endsAt, timed.endsAt);
  assert.equal(sanitizeAttempt({ questionIds: ['a', 'a'] }), null);
  assert.equal(sanitizeAttempt({ questionIds: 'a' }), null);
  assert.equal(sanitizeAttempt(null), null);
  assert.equal(sanitizeAttempt({ questionIds: ['a'], mode: 'egal' }).mode, 'kurztest');
});

test('Antwort-Eingaben: Einheiten, Kommazahlen und Tausenderpunkte bleiben eindeutig', () => {
  assert.equal(answerValue('75 %', '%'), 75);
  assert.equal(answerValue('75', '%'), 75);
  assert.equal(answerValue('14 Prozentpunkte', 'PP'), 14);
  assert.equal(answerValue('1.200 €', '€'), 1200);
  assert.equal(answerValue('800 €', '€'), 800);
  assert.equal(answerValue('1200', '€'), 1200);
  assert.equal(answerValue('5 Stück', 'Stück'), 5);
  assert.equal(answerValue('0,48', ''), 0.48);
  assert.equal(answerValue('', '%'), null);
  assert.equal(answerValue('kein Wert', '%'), null);
  // Prozent und Prozentpunkte sind verschiedene Aufgaben-Einheiten.
  assert.equal(answerValue('20 %', '%'), 20);
  assert.equal(answerValue('20 Prozentpunkte', 'PP'), 20);
});

test('DQR-6-Fall: Prüfwerte stimmen mit unabhängiger Nachrechnung überein', () => {
  // Unabhaengige Rechnung nur aus den Rohdaten, ohne App-Funktionen.
  const defect = 20, intact = 100 - defect;
  const figures = (tp, fp) => {
    const fn = defect - tp;
    const tn = intact - fp;
    return [fn, tp / defect * 100, (tp + tn) / 100 * 100, fn * 200 + fp * 20];
  };
  const expected = [...figures(15, 10), ...figures(18, 20)];
  assert.deepEqual(expected, [5, 75, 85, 1200, 2, 90, 78, 800]);
  const fall = examCases.find(item => item.id === 'defekt-entscheidung');
  assert.ok(fall, 'DQR-6-Fall fehlt');
  assert.match(fall.sourceLabel, /Eigene Übung.*keine Originalprüfung/);
  assert.deepEqual(fall.tasks.map(task => task.answer), expected);
  assert.ok(fall.tasks[3].explanation.includes('€') && fall.tasks[7].explanation.includes('€'));
  assert.ok(fall.tasks.every(task => task.explanation.length > 20));
  assert.ok(fall.reasoning.length >= 4);
  for (const section of fall.reasoning) {
    assert.ok(section.prompt && section.checklist.length >= 3, section.title);
  }
  const decision = fall.reasoning[0];
  assert.match(decision.alternative, /kann vertretbar sein/);
  assert.equal(decision.followUps.length, 2);
  assert.ok(fall.sources.length >= 3 && fall.sources.every(s => s.url.startsWith('https://www.ihk.de/')));
  assert.equal(examDqr6.areas.length, 6);
  assert.ok(examDqr6.links.every(link => link.url.startsWith('https://www.ihk.de/')));
});

test('Python-Simulator führt die Kurskonstrukte mit den erwarteten Ergebnissen aus', () => {
  const out = code => {
    const result = runPython(code);
    assert.equal(result.error, null, code + '\n' + result.error?.message);
    return result.output;
  };
  assert.equal(out('print(1 + 2 * 3)'), '7\n');
  assert.equal(out('x = 4\nprint(x / 2)'), '2\n');
  assert.equal(out('werte = [2, 4, 6]\nsumme = 0\nfor w in werte:\n    summe += w\nprint(summe / len(werte))'), '4\n');
  assert.equal(out('import math\ndef sigmoid(z):\n    return 1 / (1 + math.exp(-z))\nprint(round(sigmoid(0), 2))'), '0.5\n');
  assert.equal(out('p = 0.5866\nif p >= 0.5:\n    print("positiv")\nelse:\n    print("negativ")'), 'positiv\n');
  assert.equal(out('i = 0\nwhile i < 3:\n    i += 1\nprint(i)'), '3\n');
  assert.equal(out('print(f"Summe {1 + 2}")'), 'Summe 3\n');
  assert.equal(out('a, b = 1, 2\nprint(a + b)'), '3\n');
  assert.equal(out('liste = []\nfor n in range(1, 4):\n    liste.append(n * n)\nprint(liste)'), '[1, 4, 9]\n');
  assert.equal(out('print(sum([1, 2, 3]), len([1, 2, 3]))'), '6 3\n');
  assert.equal(out('for i, w in enumerate(["a", "b"]):\n    print(i, w)'), '0 a\n1 b\n');
  assert.equal(out('for a, b in zip([1, 2], ["x", "y"]):\n    print(a, b)'), '1 x\n2 y\n');
  assert.equal(out('for i in range(3):\n    if i == 1:\n        continue\n    print(i)'), '0\n2\n');
});

test('Python-Simulator meldet Fehler verständlich und stoppt Endlosschleifen', () => {
  assert.match(runPython('print(x)').error.message, /NameError.*nicht definiert.*Zeile 1/);
  assert.match(runPython('print(1 / 0)').error.message, /ZeroDivisionError/);
  assert.match(runPython('import os').error.message, /wird vom Simulator nicht unterstützt/);
  assert.match(runPython('x = input()').error.message, /input\(\) gibt es im Simulator nicht/);
  assert.match(runPython('print((1 +\n2))').output, /^3/);
  const endless = runPython('while True:\n    pass');
  assert.match(endless.error.message, /zu viele Schritte/);
  assert.match(runPython('for i in range(3)\n    print(i)').error.message, /Doppelpunkt/);
  assert.match(runPython('print("offen)').error.message, /nicht geschlossen/);
  // Teilausgabe vor einem Fehler bleibt erhalten.
  const partial = runPython('print("erst")\nprint(1 / 0)');
  assert.equal(partial.output, 'erst\n');
  assert.ok(partial.error);
});

test('Alle Python-Übungen sind lösbar, der Startcode erfüllt sie noch nicht', () => {
  assert.ok(pythonExercises.length >= 6);
  assert.equal(new Set(pythonExercises.map(e => e.id)).size, pythonExercises.length);
  const lessonIds = new Set(modules.flatMap(m => m.lessons).map(l => l.id));
  for (const exercise of pythonExercises) {
    assert.ok(exercise.task && exercise.hint && exercise.expected.length, exercise.id);
    assert.ok(exercise.steps.length >= 2 && exercise.steps.every(([h, b]) => h && b), exercise.id);
    const solved = runPython(exercise.solution);
    assert.equal(solved.error, null, exercise.id + ': ' + solved.error?.message);
    assert.ok(outputMatches(solved.output, exercise.expected), exercise.id + ': ' + solved.output);
    const started = runPython(exercise.starter);
    assert.ok(started.error || !outputMatches(started.output, exercise.expected), exercise.id);
    if (exercise.link.kind === 'lektion') assert.ok(lessonIds.has(exercise.link.id), exercise.id);
    else assert.ok(Object.hasOwn(labs, exercise.link.id), exercise.id);
  }
  for (const [lessonId, exerciseId] of Object.entries(pythonByLesson)) {
    assert.ok(lessonIds.has(lessonId), lessonId);
    assert.ok(pythonExercises.some(e => e.id === exerciseId), exerciseId);
  }
  for (const example of pythonExamples) {
    const result = runPython(example.code);
    assert.equal(result.error, null, example.id + ': ' + result.error?.message);
    assert.ok(result.output.trim(), example.id);
  }
});
