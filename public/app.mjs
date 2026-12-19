import { modules } from './lessons.mjs';
import { labs } from './labs.mjs';
import { chart } from './charts.mjs';
import { fmt } from './math.mjs';
import { formulas, glossary } from './reference.mjs';
import { examCases, examTopics } from './exam-content.mjs';
import { LEVELS, levelLabel } from './levels.mjs';
import { feedbackLinks, feedbackUrl } from './feedback.mjs';
import { buildExam, gradeExam, examQuestion, createAttempt, sanitizeAttempt, attemptExpired, normalizeAnswer, EXAM_MINUTES, EXAM_STORAGE_KEY } from './exam-mode.mjs';
import { bindCase, bindLab, casePage, chevron, disclosure, examPage, feedback, labWorkspace, link } from './study-ui.mjs';
import { bindPython, pythonPage } from './python-ui.mjs';
import { pythonByLesson, pythonExercises } from './python-content.mjs';

const root = document.querySelector('main');
const themePicker=document.querySelector('.theme-picker');
const themeSummary=themePicker.querySelector('summary');
const themeOptions=[...themePicker.querySelectorAll('[data-theme-choice]')];
const lessons = modules.flatMap(module=>module.lessons.map(lesson=>({...lesson,module})));
const lessonById=new Map(lessons.map(lesson=>[lesson.id,lesson]));
const examByLesson=new Map(examTopics.flatMap(topic=>topic.lessons.map(id=>[id,topic])));
const repo = 'https://github.com/mixxermannipro/ki-lernstudio';
const storeKey = 'ki-lernstudio:v1';
const read = () => {
  try {
    const data = JSON.parse(localStorage.getItem(storeKey));
    return { done:Array.isArray(data?.done)?data.done:[], theme:['light','dark'].includes(data?.theme)?data.theme:'system', last:lessonById.has(data?.last)?data.last:null, level:Object.hasOwn(LEVELS,data?.level)?data.level:'alle' };
  } catch { return {done:[],theme:'system',last:null,level:'alle'}; }
};
const state=read();
function save() {
  try {localStorage.setItem(storeKey,JSON.stringify(state));} catch { /* In a blocked browser the session still works. */ }
}
const status = id => state.done.includes(id);
const titles = {home:'Themen',pruefung:'Prüfungstraining',pruefungsmodus:'Kurztest und Üben',feedback:'Feedback',labor:'Rechenlabor',formeln:'Formelsammlung',glossar:'Glossar',mitmachen:'Mitmachen',python:'Python-Simulator'};
const levelFilter = (lesson) => state.level==='alle'||lesson.level===state.level;
const levelProgress = (level) => {
  const all=lessons.filter(l=>l.level===level);
  return all.filter(l=>status(l.id)).length+' von '+all.length;
};

function theme() {
  const dark=state.theme==='dark'||state.theme==='system'&&matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme=dark?'dark':'light';
  document.querySelector('[name="theme-color"]').content=dark?'#000000':'#f7f7f9';
  const icons={
    system:'<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>',
    light:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
    dark:'<path d="M21 13.2A9 9 0 0 1 10.8 3a9 9 0 1 0 10.2 10.2Z"/>'
  };
  const labels={system:'System',light:'Hell',dark:'Dunkel'};
  themeSummary.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6">'+icons[state.theme]+'</svg><span>'+labels[state.theme]+'</span>';
  themeSummary.setAttribute('aria-label','Darstellung wählen. Aktuell: '+labels[state.theme]);
  themeOptions.forEach(option=>option.setAttribute('aria-pressed',String(option.dataset.themeChoice===state.theme)));
}
themeOptions.forEach(option=>option.addEventListener('click',()=>{
  state.theme=option.dataset.themeChoice;
  save();
  theme();
  themePicker.open=false;
  themeSummary.focus();
}));
document.addEventListener('click',event=>{
  if(!themePicker.contains(event.target))themePicker.open=false;
});
themePicker.addEventListener('keydown',event=>{
  if(event.key==='Escape'){
    themePicker.open=false;
    themeSummary.focus();
  }
});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',theme);

let directoryQuery='';
const topicState=new Map();

function home() {
  const count=lessons.filter(lesson=>status(lesson.id)).length;
  const recent=lessonById.get(state.last);
  const pool=lessons.filter(levelFilter);
  const next=recent&&!status(recent.id)&&levelFilter(recent)?recent:pool.find(lesson=>!status(lesson.id))??lessons[0];
  const resume=recent===next?'Weiterlesen':count===0?'Lernpfad starten':'Lektion öffnen';
  return '<section class="hero"><div class="hero-copy"><h1>KI verstehen.<br>Selbst rechnen.</h1><p>Entdecke die Themen deiner Weiterbildung, rechne mit eigenen Zahlen und übe für die Prüfung.</p>'+
    '<ol class="how"><li><strong>Stufe wählen</strong> – Anfänger, Fortgeschritten oder Profi.</li><li><strong>Eine Lektion lesen</strong> und im Labor selbst rechnen.</li><li><strong>Selbstcheck lösen</strong> und als erledigt markieren.</li></ol>'+
    '<div class="actions">'+link('lektion/'+next.id,resume,'primary')+link('pruefungsmodus','Kurztest starten','secondary')+link('python','Python-Simulator','secondary')+'</div>'+
    (recent?'<p class="resume-label">'+(recent===next?'Zuletzt geöffnet':'Nächste Lektion')+' · '+next.title+'</p>':'')+'</div>'+
    '<figure class="hero-demo" aria-labelledby="preview-title"><div class="demo-top"><figcaption id="preview-title">Sigmoid</figcaption><output id="preview-value" for="preview-z"></output></div>'+
    '<div id="preview-chart"></div><label class="range-label" for="preview-z"><span>Rohwert z</span><output id="preview-z-value" for="preview-z"></output></label>'+
    '<input id="preview-z" type="range" min="-6" max="6" step="0.05" value="0.35"></figure></section>'+
    '<section class="learning" id="themen" tabindex="-1"><div class="section-title"><h2>Themen</h2><div class="learning-progress"><span>'+count+' von '+lessons.length+' Lektionen abgeschlossen</span><progress value="'+count+'" max="'+lessons.length+'">'+count+'</progress></div></div>'+
    '<div class="level-picker" role="group" aria-label="Lernstufe wählen">'+
      '<button type="button" data-level="alle" aria-pressed="'+(state.level==='alle')+'">Alle</button>'+
      Object.values(LEVELS).map(l=>'<button type="button" data-level="'+l.id+'" aria-pressed="'+(state.level===l.id)+'">'+l.label+' · '+levelProgress(l.id)+'</button>').join('')+'</div>'+
    '<div class="directory-tools"><label class="search-label" for="topics-search">Im Lernstoff suchen</label><input type="search" class="search" id="topics-search" placeholder="Gini, Skalierung, Verträge …"></div>'+
    '<p id="topic-matches" class="matches" role="status" hidden></p>'+
    '<div class="module-list">'+modules.map(module=>{
      const shown=module.lessons.filter(levelFilter);
      const completed=shown.filter(lesson=>status(lesson.id)).length;
      return '<details id="thema-'+module.id+'" class="module" data-topic '+((topicState.get(module.id)??module.id===next.module.id)?'open':'')+'>'+
        '<summary><span class="module-main"><strong>'+module.title+'</strong><span>'+module.summary+'</span></span>'+
        '<span class="module-count">'+(completed?completed+'/'+shown.length+' erledigt':shown.length+' Lektionen')+'</span>'+chevron+'</summary>'+
        '<ul>'+module.lessons.map(lesson=>'<li data-lesson="'+lesson.id+'" data-level="'+lesson.level+'">'+link('lektion/'+lesson.id,lesson.title)+'<span>'+levelLabel(lesson.id)+(status(lesson.id)?' · Erledigt':lesson.lab?' · Labor':'')+'</span></li>').join('')+'</ul></details>';
    }).join('')+'</div></section>';
}

function lessonPage(lesson) {
  const q=lesson.quiz;
  const pythonExercise=pythonExercises.find(item=>item.id===pythonByLesson[lesson.id]);
  const next=lesson.module.lessons[lesson.module.lessons.findIndex(item=>item.id===lesson.id)+1];
  const exam=examByLesson.get(lesson.id);
  const location=lesson.module.lessons.findIndex(item=>item.id===lesson.id)+1;
  return '<article class="reading study-page"><div class="breadcrumb">'+link('', 'Themen','back')+'<span>'+lesson.module.title+'</span></div>'+
    '<div class="lesson-position">Lektion '+location+' von '+lesson.module.lessons.length+' · '+levelLabel(lesson.id)+'</div>'+
    '<h1>'+lesson.title+'</h1><p class="intro">'+lesson.intro+'</p><div class="lesson-tools">'+
    (lesson.lab?'<button class="secondary" type="button" data-jump="experiment-title">Zum Rechenbeispiel</button>':'')+
    '<button class="text-button" type="button" id="toggle-explanations" aria-controls="lesson-explanations" aria-expanded="false">Alle Erklärungen öffnen</button></div>'+
    '<section aria-labelledby="explanation-title"><h2 id="explanation-title" class="lesson-section-title">Einfach erklärt</h2><ol class="lesson-steps" id="lesson-explanations">'+
    lesson.steps.map(([name,body],i)=>'<li>'+disclosure(name,'<p>'+body+'</p>',i===0)+'</li>').join('')+'</ol></section>'+
    (lesson.lab?labWorkspace(lesson.lab,true):'')+
    (lesson.id==='training'?link('labor/batch','Batch-Training mit zwei Fällen ausprobieren','secondary'):'')+
    (pythonExercise?'<section class="quiz"><h2>Im Python-Simulator nachbauen</h2><p>Diese Rechnung kannst du als Python-Code ausführen und mit eigenen Werten ausprobieren.</p>'+link('python?uebung='+pythonExercise.id,'Übung öffnen: '+pythonExercise.title,'secondary')+'</section>':'')+
    (exam?'<section class="exam-context">'+disclosure('Prüfungsbezug','<p class="source-label">'+exam.evidence+'</p><p>'+exam.action+'</p>'+link('pruefung','Prüfungstraining öffnen','back'))+'</section>':'')+
    '<section class="quiz"><h2>Selbstcheck</h2><form id="quiz"><fieldset><legend>'+q.prompt+'</legend>'+
    q.choices.map((choice,i)=>'<label><input name="choice" type="radio" value="'+i+'" required> '+choice+'</label>').join('')+'</fieldset>'+
    '<button class="primary" type="submit">Antwort prüfen</button><p class="feedback" id="quiz-feedback" role="status"></p></form></section>'+
    '<div class="lesson-end"><button class="secondary" id="done" aria-pressed="'+status(lesson.id)+'">'+(status(lesson.id)?'Erledigt · rückgängig machen':'Als erledigt markieren')+'</button>'+
    (next?link('lektion/'+next.id,'Nächste Lektion','secondary'):link('','Zur Themenübersicht','secondary'))+'</div>'+
    '<section class="feedback-box"><h2>Etwas falsch oder unklar?</h2><p>Wähle eine Art – es öffnet sich ein vorausgefülltes GitHub-Issue mit dieser Lektion.</p><div class="actions">'+feedbackLinks({page:'Lektion: '+lesson.title,lesson:lesson.title+' ('+lesson.id+')',title:lesson.title,url:location.href})+'</div></section></article>';
}

function feedbackPage() {
  const lesson=lessonById.get(new URLSearchParams(location.hash.split('?')[1]??'').get('lektion'));
  const context=lesson?{page:'Lektion: '+lesson.title,lesson:lesson.title+' ('+lesson.id+')',title:lesson.title,url:location.href}:{page:'KI-Lernstudio',title:'KI-Lernstudio',url:location.href};
  return '<section class="reading"><h1>Feedback geben</h1><p class="intro">Wähle eine Art. Es öffnet sich ein vorausgefülltes GitHub-Issue – du brauchst dafür einen GitHub-Account. Kein Backend, keine Kosten.</p><div class="actions">'+feedbackLinks(context)+'</div><p class="matches">Tipp: Schreib kurz dazu, was du erwartet hast. So kann der Fehler direkt behoben werden.</p></section>';
}

let examWrong=[];
function saveExamStore() {
  try {localStorage.setItem(EXAM_STORAGE_KEY,JSON.stringify({attempt:examState?.attempt??null,finished:examState?.finishedAttempt??null,wrong:examWrong}));} catch { /* ohne Speicher läuft die Seite weiter */ }
}
function questionsFromIds(ids) {
  if (!ids?.length || ids.some(id=>!lessonById.has(id))) return null;
  return ids.map(id=>examQuestion(lessonById.get(id)));
}
function stateFromAttempt(attempt) {
  const questions=questionsFromIds(attempt.questionIds);
  if(!questions) return null;
  attempt.answers=questions.map((q,i)=>normalizeAnswer(attempt.answers?.[i],q.choices.length));
  return {questions,attempt,finishedAttempt:null,done:false,result:null};
}
function loadExamState() {
  try {
    const data=JSON.parse(localStorage.getItem(EXAM_STORAGE_KEY));
    examWrong=Array.isArray(data?.wrong)?data.wrong.filter(id=>lessonById.has(id)):[];
    const active=sanitizeAttempt(data?.attempt);
    if(active) return stateFromAttempt(active);
    const finished=sanitizeAttempt(data?.finished);
    if(finished){
      const restored=stateFromAttempt(finished);
      if(restored){ restored.finishedAttempt=restored.attempt; restored.attempt=null; restored.done=true; restored.result=gradeExam(restored.questions,restored.finishedAttempt.answers); }
      return restored;
    }
  } catch { /* defekter Speicherstand wird ignoriert */ }
  return null;
}
let examState=loadExamState();
// Wertet den aktiven Versuch genau einmal aus (Abgabe oder Zeitablauf).
function settleExam() {
  if(!examState||examState.done||!examState.attempt) return false;
  examState.result=gradeExam(examState.questions,examState.attempt.answers);
  examState.finishedAttempt=examState.attempt;
  examState.attempt=null;
  examState.done=true;
  examWrong=examState.result.wrong.map(q=>q.id);
  saveExamStore();
  return true;
}
function readFormAnswers(form) {
  if(!form||!examState?.attempt) return;
  const data=new FormData(form);
  examState.questions.forEach((q,i)=>{ examState.attempt.answers[i]=normalizeAnswer(data.get('q'+i),q.choices.length); });
}
function startExam(questions,mode) {
  const attempt=createAttempt(questions.map(q=>q.id),mode);
  examState={questions,attempt,finishedAttempt:null,done:false,result:null};
  saveExamStore();
  render();
}
function examModePage() {
  if(examState&&!examState.done&&attemptExpired(examState.attempt)) settleExam();
  if(!examState){
    return '<section class="reading"><h1>Kurztest und Üben</h1><p class="intro">10 gemischte Fragen aus allen Lektionen. Der <strong>Kurztest</strong> hat '+EXAM_MINUTES+' Minuten Zeit – er ist eine Übungsform hier im Lernstudio, keine Simulation der IHK-Prüfung. Das <strong>Üben ohne Zeitdruck</strong> zählt keine Zeit mit: Du kannst zwischendurch andere Seiten öffnen und danach an derselben Stelle weitermachen, deine Antworten bleiben gespeichert.</p>'+
    '<div class="actions"><button class="primary" type="button" id="exam-start">Kurztest starten ('+EXAM_MINUTES+' Minuten)</button><button class="secondary" type="button" id="exam-start-practice">Üben ohne Zeitdruck starten</button>'+link('pruefung','Zum Prüfungstraining','secondary')+'</div>'+
    (examWrong.length?'<section class="exam-context"><h2>Zuletzt falsch oder offen</h2><p>Diese Lektionen waren im letzten Durchlauf noch nicht sicher. Wiederhole gezielt nur diese Fragen:</p><ul class="case-list">'+examWrong.map(id=>'<li>'+link('lektion/'+id,lessonById.get(id).title)+'<span>'+lessonById.get(id).module.title+'</span></li>').join('')+'</ul><div class="actions"><button class="secondary" type="button" id="exam-retry-saved">Nur diese wiederholen</button></div></section>':'')+
    '</section>';
  }
  if(examState.done){
    const r=examState.result;
    const falsch=r.details.filter(d=>d.status==='falsch').length;
    const review=r.details.filter(d=>d.status!=='richtig');
    return '<section class="reading"><h1>Ergebnis: '+r.score+' von '+r.total+' richtig</h1><p class="intro">'+(r.score===r.total?'Stark – alles richtig.':r.score>=7?'Gut – wiederhole nur die Fehler und die offenen Fragen.':'Wiederhole die Fehler und die offenen Fragen und lies die Lektionen dazu noch einmal.')+(r.open.length?' Davon <strong>'+falsch+' falsch</strong> und <strong>'+r.open.length+' offen</strong> – offene Fragen zählen nicht als richtig.':'')+' Das ist ein Kurztest zum Üben, keine IHK-Prüfungssimulation.</p>'+
    '<ul class="exam-result">'+r.byTopic.map(t=>'<li><span>'+t.topic+'</span><span>'+t.right+' von '+t.total+(t.open?' · '+t.open+' offen':'')+'</span></li>').join('')+'</ul>'+
    (review.length?'<h2>Falsch oder offen – dein nächster Lernschritt</h2><ul class="exam-review">'+review.map(d=>{
      const lesson=lessonById.get(d.id);
      return '<li><p class="source-label">'+d.module+' · '+d.title+'</p><p>'+d.prompt+'</p>'+
      '<p>Deine Antwort: <strong>'+(d.chosen===null?'offen gelassen':d.choices[d.chosen])+'</strong><br>Richtig ist: <strong>'+d.choices[d.correct]+'</strong></p>'+
      '<p>'+d.feedback+'</p><p>'+link('lektion/'+d.id,'Lektion wiederholen','back')+(lesson?.lab?' '+link('labor/'+lesson.lab,'Labor dazu öffnen','back'):'')+'</p></li>';
    }).join('')+'</ul>':'')+
    '<div class="actions">'+(r.wrong.length?'<button class="primary" type="button" id="exam-retry">Fehler und offene Fragen wiederholen</button>':'')+'<button class="secondary" type="button" id="exam-restart">Neuer gemischter Durchlauf</button>'+link('pruefung','Zum Prüfungstraining','secondary')+'</div></section>';
  }
  const attempt=examState.attempt;
  const timed=attempt.mode==='kurztest';
  const left=timed?Math.max(0,attempt.endsAt-Date.now()):0;
  const min=Math.floor(left/60000), sec=String(Math.floor(left%60000/1000)).padStart(2,'0');
  return '<section class="reading exam-mode"><h1>'+(timed?'Kurztest':'Üben ohne Zeitdruck')+'</h1><p class="intro">'+(timed?'<span id="exam-timer" role="timer">Noch '+min+':'+sec+' Minuten</span> · ':'')+examState.questions.length+' Fragen · deine Antworten werden laufend gespeichert. '+(timed?'Bei Zeitablauf wird automatisch ausgewertet – auch mit offenen Fragen.':'Du kannst diese Seite verlassen und später hier weitermachen.')+'</p>'+
    '<form id="exam-form"><ol class="case-questions">'+examState.questions.map((q,i)=>'<li><fieldset><legend>'+q.prompt+'</legend>'+
      q.choices.map((c,n)=>'<label><input name="q'+i+'" type="radio" value="'+n+'"'+(attempt.answers[i]===n?' checked':'')+'> '+c+'</label>').join('')+'</fieldset><p class="matches">'+q.module+' · '+q.title+'</p></li>').join('')+
    '</ol><p class="matches">Offene Fragen sind erlaubt: Sie zählen nicht als richtig und werden dir danach mit richtiger Antwort, Begründung und passender Lektion gezeigt.</p><button class="primary">Abgabe auswerten</button></form>'+
    '<button class="text-button" type="button" id="exam-abandon">Versuch verwerfen und neu beginnen</button></section>';
}

const labGroups=[
  ['Daten & Statistik',['datenwerte','boxplot','korrelation','scaler']],
  ['Regression & Training',['gerade','grenze','sigmoid','fehler','gradient','batch','neuron']],
  ['Modelle & Bewertung',['baum','gini','entropie','pruning','knn','matrix','iris','schwellenwert','folds']],
  ['Recht & Prozesse',['steuer','prozess','quote']]
];

function labPage(key) {
  return '<section class="lab-page"><div class="lab-header"><div><h1>Rechenlabor</h1><p class="intro">Wähle ein Experiment. Zieh am Regler oder gib einen Wert ein.</p></div>'+
    '<label class="lab-select">Experiment <select id="lab-select">'+labGroups.map(([group,ids])=>'<optgroup label="'+group+'">'+ids.map(id=>
      '<option value="'+id+'" '+(id===key?'selected':'')+'>'+labs[id].title+'</option>').join('')+'</optgroup>').join('')+'</select></label></div>'+
    labWorkspace(key)+'</section>';
}

function referencePage(type) {
  const isFormula=type==='formeln';
  const items=isFormula?formulas:glossary;
  return '<section class="reading reference"><h1>'+titles[type]+'</h1><p class="intro">'+(isFormula?'Formeln aus dem Kursstoff mit Erklärung der Zeichen und kurzen Rechenbeispielen.':'Die wichtigsten Begriffe kurz erklärt, von Abnahmekriterium bis z-Score.')+'</p>'+
    '<label class="search-label" for="search">Suchen</label><input class="search" id="search" type="search" placeholder="'+(isFormula?'z. B. Gini, F1 oder Steigung':'z. B. Overfitting oder Median')+'">'+
    '<p id="matches" class="matches" role="status">'+items.length+' Einträge</p>'+
    '<div class="reference-list">'+items.map(item=>isFormula?'<details data-entry><summary><strong>'+item.name+'</strong><span class="chevron" aria-hidden="true"></span></summary><div><p class="formula">'+item.equation+'</p><p>'+item.symbols+'</p><p><strong>Beispiel.</strong> '+item.example+'</p>'+link('labor/'+item.lab,'Im Rechenlabor öffnen','back')+'</div></details>':
      '<section data-entry><h2>'+item[0]+'</h2><p>'+item[1]+'</p></section>').join('')+'</div></section>';
}

function normalize(value) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLocaleLowerCase('de');
}
function focusSection(target) {
  target.setAttribute('tabindex','-1');
  target.focus({preventScroll:true});
  target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}

function bindTopicSearch() {
  const search=document.querySelector('#topics-search');
  const result=document.querySelector('#topic-matches');
  const entries=[...document.querySelectorAll('[data-topic]')].map((node,i)=>({
    node, topic:modules[i], rows:[...node.querySelectorAll('[data-lesson]')], open:node.open
  }));
  let filtering=false;
  function filter() {
    directoryQuery=search.value;
    const query=normalize(search.value.trim());
    const terms=query.split(/\s+/);
    let count=0;
    for(const {node,topic,rows,open} of entries) {
      const category=normalize(topic.title+' '+topic.summary);
      rows.forEach((row,i)=>{
        const lesson=topic.lessons[i];
        const haystack=normalize(category+' '+lesson.title+' '+lesson.intro+' '+lesson.steps.flat().join(' '));
        row.hidden=!levelFilter(lesson)||Boolean(query)&&!terms.every(term=>haystack.includes(term));
      });
      const visible=rows.filter(row=>!row.hidden).length;
      count+=visible;
      node.hidden=visible===0;
      if(query)node.open=visible>0;
      else if(filtering)node.open=topicState.get(topic.id)??open;
    }
    filtering=Boolean(query);
    result.hidden=!filtering;
    result.textContent=count===0?'Keine Lektionen gefunden. Prüfe den Suchbegriff.':count===1?'1 passende Lektion':count+' passende Lektionen';
  }
  search.value=directoryQuery;
  filter();
  search.addEventListener('input',filter);
  for(const {node,topic} of entries)node.querySelector('summary').addEventListener('click',()=>{
    if(filtering)return;
    topicState.set(topic.id,!node.open);
  });

}

function wire(type,lesson,key,examCase,pythonStart=null) {
  document.querySelectorAll('[data-jump]').forEach(button=>button.addEventListener('click',()=>{
    focusSection(document.getElementById(button.dataset.jump));
  }));
  if(type==='home'){
    document.querySelectorAll('[data-level]').forEach(button=>button.addEventListener('click',()=>{
      state.level=button.dataset.level; save(); render();
    }));
    bindTopicSearch();
    const slider=document.querySelector('#preview-z');
    const graph=document.querySelector('#preview-chart');
    const score=document.querySelector('#preview-value');
    const input=document.querySelector('#preview-z-value');
    const percent=new Intl.NumberFormat('de-DE',{style:'percent',maximumFractionDigits:2});
    function updatePreview() {
      const z=Number(slider.value);
      const preview=labs.sigmoid.run([z,50]).plot;
      input.value=fmt(z);
      score.value=percent.format(preview.p);
      graph.innerHTML=chart(preview);
    }
    slider.addEventListener('input',updatePreview);
    updatePreview();
  }
  if(type==='pruefungsmodus') {
    const discard=()=>{examState=null;saveExamStore();render();};
    const startFresh=(mode)=>{
      // Bewusst gestarteter Durchlauf: immer neue Fragen, leere Antworten.
      startExam(buildExam(lessons),mode);
    };
    document.querySelector('#exam-start')?.addEventListener('click',()=>startFresh('kurztest'));
    document.querySelector('#exam-start-practice')?.addEventListener('click',()=>startFresh('ueben'));
    document.querySelector('#exam-retry-saved')?.addEventListener('click',()=>{
      const questions=questionsFromIds(examWrong);
      if(questions) startExam(questions,'ueben');
    });
    document.querySelector('#exam-abandon')?.addEventListener('click',discard);
    document.querySelector('#exam-restart')?.addEventListener('click',discard);
    document.querySelector('#exam-retry')?.addEventListener('click',()=>{
      const wrong=examState.result.wrong;
      startExam(wrong.length?wrong:buildExam(lessons),examState.finishedAttempt?.mode);
    });
    const form=document.querySelector('#exam-form');
    if(form&&examState?.attempt){
      let timer=null;
      const finish=()=>{ if(timer)clearInterval(timer); readFormAnswers(form); if(settleExam()) render(true); };
      form.addEventListener('change',event=>{
        const match=/^q(\d+)$/.exec(event.target.name??'');
        if(match&&examState?.attempt){
          const i=Number(match[1]);
          examState.attempt.answers[i]=normalizeAnswer(event.target.value,examState.questions[i].choices.length);
          saveExamStore();
        }
      });
      form.addEventListener('submit',event=>{ event.preventDefault(); finish(); });
      if(examState.attempt.mode==='kurztest'){
        timer=setInterval(()=>{
          const node=document.querySelector('#exam-timer');
          if(!node||examState?.done||!examState?.attempt){clearInterval(timer);return;}
          if(attemptExpired(examState.attempt)){ finish(); return; }
          const left=Math.max(0,examState.attempt.endsAt-Date.now());
          node.textContent='Noch '+Math.floor(left/60000)+':'+String(Math.floor(left%60000/1000)).padStart(2,'0')+' Minuten';
        },1000);
      }
    }
  }
  if(type==='lektion') {
    if(state.last!==lesson.id){state.last=lesson.id;save();}
    const form=document.querySelector('#quiz'), done=document.querySelector('#done');
    form.addEventListener('submit',event=>{
      event.preventDefault();
      const right=Number(new FormData(form).get('choice'))===lesson.quiz.correct;
      feedback(document.querySelector('#quiz-feedback'),right?'right':'retry',
        right?'Richtig. '+lesson.quiz.feedback:'Versuch es noch einmal. Klappe bei Bedarf die passende Erklärung auf.');
    });
    const toggle=document.querySelector('#toggle-explanations');
    const explanations=[...document.querySelectorAll('#lesson-explanations details')];
    function updateToggle() {
      const open=explanations.every(item=>item.open);
      toggle.setAttribute('aria-expanded',String(open));
      toggle.textContent=open?'Alle Erklärungen schließen':'Alle Erklärungen öffnen';
    }
    toggle.addEventListener('click',()=>{
      const open=!explanations.every(item=>item.open);
      explanations.forEach(item=>item.open=open);
      updateToggle();
    });
    explanations.forEach(item=>item.addEventListener('toggle',updateToggle));
    if(lesson.lab)bindLab(lesson.lab);
    done.addEventListener('click',()=>{
      state.done=status(lesson.id)?state.done.filter(id=>id!==lesson.id):[...state.done,lesson.id];
      save();
      done.setAttribute('aria-pressed',String(status(lesson.id)));
      done.textContent=status(lesson.id)?'Erledigt · rückgängig machen':'Als erledigt markieren';
    });
  }
  if(type==='labor') {
    document.querySelector('#lab-select').addEventListener('change',event=>{
      location.hash='/labor/'+event.target.value;
    });
    bindLab(key);
  }
  if(type==='fall'&&examCase)bindCase(examCase);
  if(type==='python')bindPython(pythonStart);
  if(type==='formeln'||type==='glossar') {
    const search=document.querySelector('#search'), entries=[...document.querySelectorAll('[data-entry]')];
    const values=entries.map(el=>normalize(el.textContent));
    search.addEventListener('input',()=>{
      const terms=normalize(search.value.trim()).split(/\s+/);
      let count=0;
      entries.forEach((el,i)=>{el.hidden=!terms.every(term=>values[i].includes(term));if(!el.hidden)count++;});
      document.querySelector('#matches').textContent=count===0?'Keine Einträge gefunden.':count===1?'1 Eintrag':count+' Einträge';
    });
  }
}

function render(moveFocus=false) {
  const hash=location.hash;
  if(hash==='#content') return;
  const pythonStart=new URLSearchParams(hash.split('?')[1]??'').get('uebung');
  const [,page,id]=hash.split('?')[0].split('/');
  const type=page||'home';
  const lesson=lessonById.get(id);
  const examCase=examCases.find(item=>item.id===id);
  const key=Object.hasOwn(labs,id)?id:'sigmoid';
  const isLab=type==='labor'&&(!id||Object.hasOwn(labs,id));
  const body=type==='home'?home():type==='lektion'&&lesson?lessonPage(lesson):isLab?labPage(key):
    type==='formeln'||type==='glossar'?referencePage(type):type==='pruefung'?examPage(lessonById):type==='pruefungsmodus'?examModePage():type==='feedback'?feedbackPage():type==='python'?pythonPage():type==='fall'&&examCase?casePage(examCase):type==='mitmachen'?
    '<section class="reading"><h1>Mitmachen</h1><p class="intro">Habt ihr einen leichteren Rechenweg, eine zusätzliche Übung oder einen Fehler entdeckt? Teilt euren Vorschlag im öffentlichen GitHub-Projekt.</p><div class="actions"><a class="primary" href="'+repo+'">Repository auf GitHub</a><a class="secondary" href="'+repo+'/blob/main/CONTRIBUTING.md">Beitragsanleitung</a><a class="secondary" href="'+repo+'/issues/new">Fehler oder Idee melden</a></div></section>':
    '<section class="reading"><h1>Seite nicht gefunden</h1>'+link('','Zum Lernpfad','primary')+'</section>';
  const labSelectFocused=document.activeElement?.id==='lab-select';
  root.innerHTML=body;
  if(moveFocus&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&typeof root.animate==='function'){
    root.getAnimations().forEach(animation=>animation.cancel());
    root.animate([{opacity:.76,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],
      {duration:320,easing:'cubic-bezier(.22,1,.36,1)'});
  }
  document.title=type==='home'?'KI-Lernstudio':(lesson?.title??examCase?.title??titles[type]??'Seite nicht gefunden')+' · KI-Lernstudio';
  document.querySelectorAll('[data-nav]').forEach(nav=>{
    const active=nav.dataset.nav===(type==='lektion'?'home':type==='fall'||type==='pruefungsmodus'?'pruefung':type);
    if(active)nav.setAttribute('aria-current','page');else nav.removeAttribute('aria-current');
  });
  wire(isLab?type:type==='labor'||type==='lektion'&&!lesson?'missing':type,lesson,key,examCase,pythonStart?'uebung:'+pythonStart:null);
  if(moveFocus){
    if(labSelectFocused&&isLab)document.querySelector('#lab-select').focus();
    else root.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
}
window.addEventListener('hashchange',()=>render(true));
document.querySelector('.skip').addEventListener('click',event=>{event.preventDefault();root.focus();root.scrollIntoView();});
theme();
render();
