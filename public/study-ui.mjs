import { labs } from './labs.mjs';
import { chart } from './charts.mjs';
import { examCases, examDqr6, examOutlook, examTopics } from './exam-content.mjs';
import { fmt, parseNumber } from './math.mjs';

export const link=(path,label,cls='')=>'<a class="'+cls+'" href="#/'+path+'">'+label+'</a>';
export const chevron='<span class="chevron" aria-hidden="true"></span>';

export function disclosure(title, body, open=false) {
  return '<details class="disclosure"'+(open?' open':'')+'><summary>'+title+chevron+'</summary><div class="disclosure-body">'+body+'</div></details>';
}

export function feedback(node, state, message) {
  node.dataset.state=state;
  node.textContent=message;
}

export function answerValue(value, unit) {
  const expected={ '%':/\s*%$/, 'PP':/\s*(?:PP|Prozentpunkte)$/i, 'h':/\s*h$/i, 'h²':/\s*h(?:²|\^2)$/i, 's':/\s*s$/i, '€':/\s*€$/, 'Stück':/\s*Stück$/i };
  let text=expected[unit]?value.trim().replace(expected[unit],''):value.trim();
  // Deutsche Tausenderpunkte bei Geldbetraegen: 1.200 € ist 1200, nicht 1,2.
  if(unit==='€'&&/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(text))text=text.replace(/\./g,'');
  return parseNumber(text);
}

function labInput(field,i) {
  const id='lab-'+i;
  if(field.options)return '<label class="lab-field" for="'+id+'">'+field.label+'<select id="'+id+'" data-lab-input>'+field.options.map((option,n)=>'<option value="'+n+'">'+option+'</option>').join('')+'</select></label>';
  if(field.text)return '<div class="lab-field"><label for="'+id+'">'+field.label+'</label><input type="text" data-lab-input id="'+id+'" value="'+field.value+'" maxlength="320" aria-describedby="'+id+'-hint"><p id="'+id+'-hint" class="field-hint">'+field.hint+'</p></div>';
  return '<div class="lab-field"><div class="range-label"><label for="'+id+'">'+field.label+'</label>'+
    '<input class="exact-value" type="text" inputmode="decimal" aria-label="'+field.label+', Wert eingeben" aria-describedby="'+id+'-message" maxlength="16" value="'+fmt(field.value)+'"></div>'+
    '<input data-lab-input id="'+id+'" type="range" min="'+field.min+'" max="'+field.max+'" step="'+field.step+'" value="'+field.value+'">'+
    '<p class="field-message" id="'+id+'-message" role="status" hidden></p></div>';
}

export function labWorkspace(key, inline=false) {
  const lab=labs[key];
  return '<section class="lab-workspace'+(inline?' inline-lab':'')+'" aria-labelledby="experiment-title">'+
    '<div class="experiment-heading"><div><h2 id="experiment-title">'+lab.title+'</h2><p>'+lab.question+'</p></div><p class="formula">'+lab.formula+'</p></div>'+
    '<div class="lab-layout"><div class="lab-result"><div class="result-top"><h3>Ergebnis</h3><output id="result" aria-live="polite"></output></div><div id="plot"></div><p id="note"></p></div>'+
    '<div class="lab-controls"><div class="controls-heading"><h3>Werte</h3><button id="reset" class="text-button" type="button">Zurücksetzen</button></div>'+
    lab.inputs.map(labInput).join('')+'</div></div>'+
    '<div class="lab-work"><section><h3>Rechenweg</h3><ol id="calculation" class="calculation"></ol></section><section class="quiz"><h3>Selbst rechnen</h3><form id="numeric"><label for="answer">'+lab.exercise[0]+'</label><div class="answer-row"><input type="text" inputmode="decimal" id="answer" placeholder="z. B. 0,5" required><button class="primary">Prüfen</button></div><p class="feedback" id="answer-feedback" role="status"></p></form>'+
    disclosure('Lösungsweg anzeigen','<p>'+lab.exercise[2]+'</p>')+'</section></div></section>';
}

export function bindLab(key) {
  const lab=labs[key], fields=[...document.querySelectorAll('[data-lab-input]')];
  const plot=document.querySelector('#plot'), note=document.querySelector('#note');
  const result=document.querySelector('#result'), calculation=document.querySelector('#calculation');
  function update() {
    const values=fields.map((field,i)=>lab.inputs[i].text?field.value:Number(field.value));
    const data=lab.run(values);
    result.value=data.result??'Eingabe prüfen';
    note.textContent=data.error??data.note;
    plot.innerHTML=data.error?'':chart(data.plot);
    const opened=[...calculation.querySelectorAll('details')].map(node=>node.open);
    calculation.innerHTML=(data.steps??[]).map((step,i)=>{
      const separator=step.indexOf(':');
      const title=separator>2&&separator<46?step.slice(0,separator):'Schritt '+(i+1);
      const body=title.startsWith('Schritt ')?step:step.slice(separator+1).trim();
      return '<li>'+disclosure(title,'<p>'+body+'</p>',opened[i]??i===0)+'</li>';
    }).join('');
  }
  const editors=fields.map(field=>{
    if(field.type!=='range'){
      field.addEventListener('input',update);
      return null;
    }
    const text=field.closest('.lab-field').querySelector('.exact-value');
    const message=document.getElementById(field.id+'-message');
    function sync() {
      text.value=fmt(Number(field.value));
      text.removeAttribute('aria-invalid');
      message.hidden=true;
    }
    field.addEventListener('input',()=>{sync();update();});
    function commit() {
      const value=parseNumber(text.value);
      const min=Number(field.min), max=Number(field.max), step=Number(field.step);
      const steps=(value-min)/step;
      if(value===null||value<min||value>max||Math.abs(steps-Math.round(steps))>1e-7){
        text.setAttribute('aria-invalid','true');
        message.textContent='Erlaubt sind '+fmt(min)+' bis '+fmt(max)+' in Schritten von '+fmt(step)+'.';
        message.hidden=false;
        return;
      }
      field.value=String(value);
      sync();
      update();
    }
    text.addEventListener('change',commit);
    text.addEventListener('keydown',event=>{
      if(event.key==='Enter'){event.preventDefault();commit();}
      if(event.key==='Escape'){event.preventDefault();sync();}
    });
    return sync;
  });
  document.querySelector('#reset').addEventListener('click',()=>{
    fields.forEach((field,i)=>{
      field.value=lab.inputs[i].value;
      editors[i]?.();
    });
    update();
  });
  document.querySelector('#numeric').addEventListener('submit',event=>{
    event.preventDefault();
    const prompt=lab.exercise[0];
    const value=answerValue(document.querySelector('#answer').value,prompt.includes('Prozent')?'%':'');
    const response=document.querySelector('#answer-feedback');
    if(value===null)feedback(response,'retry','Gib eine Zahl ein, zum Beispiel 0,5.');
    else if(Math.abs(value-lab.exercise[1])<0.00005)feedback(response,'right','Richtig. '+lab.exercise[2]);
    else feedback(response,'retry','Das Ergebnis passt noch nicht. Prüfe die Zwischenschritte und die Einheit.');
  });
  update();
}

const externalLink = (label, url) => '<a href="' + url + '" target="_blank" rel="noopener">' + label + '</a>';

export function examPage(lessonById) {
  const dqr6Case = examCases.find(item => item.badge);
  return '<section class="reading exam-page"><h1>Prüfungstraining</h1>'+
    '<p class="intro">Rechne einen Fall durch oder sieh nach, welche Themen der Rahmenplan und die Musteraufgaben abdecken.</p>'+
    '<div class="actions">'+link('pruefungsmodus','Kurztest starten · 10 Fragen, 10 Minuten – Üben, keine Prüfungssimulation','primary')+'</div>'+
    '<div class="exam-layout"><section aria-labelledby="case-list-title"><h2 id="case-list-title">Rechenfälle</h2><ul class="case-list">'+
    examCases.map(item=>'<li>'+link('fall/'+item.id,item.title)+'<span>'+(item.badge?item.badge+' · ':'')+item.tasks.length+' Teilfragen</span></li>').join('')+'</ul></section>'+
    '<aside class="exam-guide" aria-labelledby="exam-topics"><h2 id="exam-topics">Grundlagen: Was soll ich können?</h2>'+
    examTopics.map(topic=>disclosure(topic.name,'<p class="source-label">'+topic.evidence+'</p><p>'+topic.action+'</p><ul class="topic-links">'+
      topic.lessons.map(id=>'<li>'+link('lektion/'+id,lessonById.get(id).title)+'</li>').join('')+'</ul>')).join('')+
    disclosure('Wie sind die Themen eingeordnet?','<p>Die Quellen zeigen, was du üben kannst. Welche Aufgaben in deiner Prüfung gestellt werden, steht damit nicht fest. DQR-4-Beispiele eignen sich als Einstieg in die Grundrechnungen.</p>')+'</aside></div>'+
    '<section class="exam-section"><h2>DQR-5-Material zum Üben</h2><p>Diese Vertiefungen stammen aus dem Prüfungsmaterial. Der bisherige Unterricht ist für sie in den gelesenen Mitschriften nicht vollständig belegt.</p>'+
    examOutlook.map(([title,source,text])=>disclosure(title,'<p class="source-label">DQR-5 '+source+'</p><p>'+text+'</p>')).join('')+'</section>'+
    '<section class="exam-section dqr6-section" aria-labelledby="dqr6-title"><h2 id="dqr6-title">Bachelor Professional DQR 6</h2>'+
    '<p>Die Lernhilfe passt zu allen Teilen der Prüfung nach der IHK-Rechtsvorschrift (§ 3): Der schriftliche Teil zu KI und Daten gliedert sich in Grundlagen mit einem Prüfungsumfang von 60 Minuten und Vertiefungen mit 120 Minuten (§ 3 Abs. 5). Der zweite schriftliche Teil ist eine weitere Klausur mit 240 Minuten Bearbeitungszeit zu einer betrieblichen Situationsbeschreibung, in der neben KI-Inhalten auch die Handlungsbereiche aus den §§ 5 bis 9 vorkommen (§ 3 Abs. 6). Dazu kommen Transferarbeit zu einer eigenen betrieblichen Problemstellung sowie Präsentation und Fachgespräch (§ 3 Abs. 8 und 13). Der eigene Fall unten übt genau dieses Begründen in der betrieblichen Klausur – in kleiner, machbarer Form.</p>'+
    '<p>Die Zeiten stehen so in § 3 der Rechtsvorschrift. Sie sind keine Zusage für deine persönlichen Prüfungstermine und keine Pflichtlänge für den Übungsfall.</p>'+
    '<p>Der Fall verbindet diese Handlungsbereiche (§ 3 Abs. 4), ohne sie vollständig abzudecken:</p><ul class="dqr6-areas">'+examDqr6.areas.map(area=>'<li>'+area+'</li>').join('')+'</ul>'+
    (dqr6Case?'<div class="actions">'+link('fall/'+dqr6Case.id,dqr6Case.title+' üben','primary')+'</div>':'')+
    '<h3>Quellen</h3><ul class="dqr6-sources">'+examDqr6.links.map(({label,url})=>'<li>'+externalLink(label,url)+'</li>').join('')+'</ul></section></section>';
}

export function casePage(item) {
  const next=examCases[examCases.indexOf(item)+1];
  return '<article class="reading exam-page">'+link('pruefung','Zum Prüfungstraining','back')+'<h1>'+item.title+'</h1>'+
    (item.sourceLabel?'<p class="source-label">'+item.sourceLabel+'</p>':'')+'<p class="intro">'+item.context+'</p>'+
    disclosure('Hinweis öffnen','<p>'+item.hint+'</p>')+
    '<form id="case-form"><ol class="case-questions">'+item.tasks.map((task,i)=>'<li><label for="task-'+i+'">'+task.question+'</label><div class="answer-row"><input id="task-'+i+'" type="text" inputmode="decimal" aria-describedby="task-feedback-'+i+'" placeholder="Dein Ergebnis">'+
    (task.unit?'<span class="answer-unit">'+task.unit+'</span>':'')+'</div><p class="feedback" id="task-feedback-'+i+'"></p>'+disclosure('Musterweg öffnen','<p>'+task.explanation+'</p>')+'</li>').join('')+
    '</ol><button class="primary">Antworten prüfen</button><p id="case-feedback" class="feedback" role="status"></p></form>'+
    '<div class="transfer">'+disclosure('Ergebnis einordnen','<p>'+item.transfer+'</p>')+'</div>'+
    (item.reasoning?'<section class="case-reasoning" aria-labelledby="case-reasoning-title"><h2 id="case-reasoning-title">Entscheiden und begründen</h2><p class="matches">Schreibe deine Antworten in die Felder. Sie werden nicht gespeichert und nicht automatisch bewertet. Klappe danach die Checkliste auf und vergleiche selbst – eine Checkliste ersetzt keine Bewertung, sie zeigt dir, woran es ankommen kann.</p>'+
      item.reasoning.map((section,i)=>'<section class="case-reasoning-block"><h3>'+section.title+'</h3><p>'+section.prompt+'</p>'+
        '<label class="search-label" for="reasoning-'+i+'">Deine Begründung zu „'+section.title+'“</label><textarea id="reasoning-'+i+'" rows="4" placeholder="In eigenen Worten schreiben …"></textarea>'+
        disclosure('Checkliste öffnen','<ul>'+section.checklist.map(point=>'<li>'+point+'</li>').join('')+'</ul>'+(section.alternative?'<p><strong>Vertretbare Alternative.</strong> '+section.alternative+'</p>':''))+
        (section.followUps??[]).map((followUp,n)=>disclosure('Fachgespräch: Nachfrage '+(n+1)+' öffnen','<p><strong>'+followUp.question+'</strong></p><p><strong>Mögliche Antwortrichtung (keine Musterlösung).</strong> '+followUp.direction+'</p>')).join('')+
      '</section>').join('')+'</section>':'')+
    (item.sources?.length?'<section class="case-sources"><h2>Quellen zu diesem Fall</h2><ul>'+item.sources.map(({label,url})=>'<li>'+externalLink(label,url)+'</li>').join('')+'</ul></section>':'')+
    '<div class="actions">'+link('labor/'+item.lab,'Passendes Rechenlabor','secondary')+(item.links??[]).map(entry=>link(entry.path,entry.label,'secondary')).join('')+(next?link('fall/'+next.id,'Nächster Fall','primary'):link('pruefung','Zur Fallübersicht','primary'))+'</div></article>';
}

export function bindCase(item) {
  document.querySelector('#case-form').addEventListener('submit',event=>{
    event.preventDefault();
    let correct=0;
    item.tasks.forEach((task,i)=>{
      const value=answerValue(document.querySelector('#task-'+i).value,task.unit);
      const right=value!==null&&Math.abs(value-task.answer)<0.000051;
      if(right)correct++;
      feedback(document.querySelector('#task-feedback-'+i),right?'right':'retry',
        right?'Richtig.':value===null?'Gib hier dein Ergebnis als Zahl ein.':'Prüfe den Ansatz und die Rundung.');
    });
    feedback(document.querySelector('#case-feedback'),correct===item.tasks.length?'right':'retry',
      correct+' von '+item.tasks.length+' Teilfragen richtig.');
  });
}
