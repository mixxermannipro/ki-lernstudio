// Einordnung aus Rahmenplan und Musterunterlagen. Die Beispiele sind neu formuliert.
export const examTopics = [
  {name:'Metriken und Modellbewertung', evidence:'DQR-5-Muster 4, 14, 23–25 · DQR-4-Aufgabenmuster C2/C7', action:'Konfusionsmatrix lesen, Accuracy, Precision, Recall und F1 berechnen. Datenleck erkennen und eine Metrik begründen.', lessons:['matrix-binaer','iris','schwelle','aufteilung','kreuzvalidierung','modellvergleich']},
  {name:'Entscheidungsbäume und Ensembles', evidence:'DQR-5-Muster 1, 19, 20, 23 · DQR-4-Aufgabenmuster C1/C5 · Rahmenplan 1.3.10–1.3.12',action:'Einen Baum lesen, einen Split vergleichen, Overfitting erkennen und Begrenzung oder Ensemble begründen.',lessons:['baum','splits','entropie','pruning','wald']},
  {name:'kNN und Vorverarbeitung', evidence:'DQR-5-Muster 6, 8, 9, 10 · Rahmenplan 1.3.16–1.3.17',action:'Abstände von Hand berechnen, Nachbarn auswählen und erklären, warum Skalierung die Wahl ändert.',lessons:['knn','nachbarwahl','skalierung','skalierungswahl']},
  {name:'Regression, Klassifikation und Fehlermaße', evidence:'DQR-5-Muster 2, 3, 20 · DQR-4-Aufgabenmuster C3/C4',action:'Eine Gerade auswerten, MAE und RMSE erklären, eine Klassenwahrscheinlichkeit berechnen und den Ausgang einordnen.',lessons:['gerade','regressionsfehler','grenze','sigmoid','training']},
  {name:'Datenverständnis und Statistik',evidence:'DQR-4-Aufgabenmuster B2–B4 · Rahmenplan 1.2 und 1.3.5–1.3.7 · Kursaufgaben zum Boxplot',action:'Messwerte sortieren, Kennzahlen rechnen, Diagramme lesen und geeignete Datenkorrekturen vorschlagen.',lessons:['eda','datenqualitaet','titanic','lage','varianz','boxplot','korrelation']},
  {name:'Grundbegriffe, Modelle und Projektaufbau',evidence:'DQR-5-Muster 2, 5, 12, 13 · DQR-4-Aufgabenmuster A2–A4/C6',action:'Lernarten zuordnen, die Rolle von Schichten erklären, Trainingsschritte beschreiben und eine Anforderung prüfbar machen.',lessons:['lernarten','pipeline','netze','sdd','testfaelle']},
  {name:'Prozesse und Recht',evidence:'DQR-5-Rahmenplan, Handlungsbereiche 2 und 3 · Kursfälle',action:'Prozesse beschreiben, die Wirkung einer Änderung messen und in einem Rechtsfall Anspruch, Vertragstyp oder Schutzgegenstand zuordnen.',lessons:['prozess','wertkette','rechnung','kpi','vertrag','agb','kivertrag','steuern','schutz']}
];

export const examOutlook = [
  ['SQL und Datenfluss','Muster 1, 4, 14, 15, 19','Übe SELECT, WHERE, JOIN und GROUP BY. Prüfe, ob pro Fall weiterhin genau eine Zeile vorliegt, und unterscheide NULL von 0.'],
  ['Clustering, Anomalien und PCA','Muster 9, 10, 17, 18','Vergleiche k-Means und DBSCAN. Unterscheide Gruppen, dichte Regionen und Ausreißer. Erkläre bei PCA, wann eine niedrigere Dimension hilft.'],
  ['Zeitreihen und Prognosen','Muster 3, 16, 21','Beschreibe Trend und Saisonalität, bilde Zeitfenster, trenne chronologisch und begründe den Einsatz von MAE oder RMSE. Modelle wie Prophet und SARIMAX gehören in diesen Block.'],
  ['Vertiefung neuronaler Netze, CNN und PyTorch','Muster 5, 7, 11, 12, 16, 22','Erkläre Tensoren, DataLoader, Faltung, Kernel, Stride und Trainingsschleife. Rechne Eingabe- und Ausgabegrößen nach und vergleiche Architekturen.'],
  ['Datenschutz, Fairness, Bereitstellung und Betrieb','Muster 5, 7, 13 · DQR-4-Aufgabenmuster D1–D3','Benennen, welche Daten wofür gebraucht werden, Modellfehler je Gruppe untersuchen und Maßnahmen für einen überwachten Betrieb begründen. Datenschutz und KI-Recht stehen im Rechtsskript auch als Folgetermine.']
];

// Bachelor Professional DQR 6: Einordnung nach IHK-Rechtsvorschrift § 3.
// Zeiten und Gliederung stehen so in § 3 Abs. 5 und 6; sie sind keine Zusage
// fuer eine persoenliche Pruefung und keine Pflichtlaenge fuer den Uebungsfall.
const IHK_PAGE = 'https://www.ihk.de/stuttgart/bildung-schulung-pruefung/weiterbildung/fortbildungspruefungen-channel/it-professionals-1-channel/bachelor-professional-in-ki-6451674';
const IHK_PDF = 'https://www.ihk.de/blueprint/servlet/resource/blob/6451794/49a4be3ef572e3c47c19b0f3dd72a144/rechtsvorschrift-bachelor-ki-barrierefrei-data.pdf';
export const examDqr6 = {
  areas: [
    'KI und Daten (§ 4)',
    'Veränderungsprozesse und Projekte (§ 5)',
    'Recht – Datenschutz und Datensicherheit gehören dazu (§ 6)',
    'Ökonomie: Abwägung und Beurteilung (§ 7)',
    'Mitarbeitendenführung und Personalmanagement (§ 8)',
    'Zukunftskompetenzen (§ 9)',
  ],
  links: [
    { label: 'IHK-Prüfungsseite: Bachelor Professional in KI und Maschinellem Lernen', url: IHK_PAGE },
    { label: 'Besondere Rechtsvorschrift der IHK, § 3: Gliederung und Durchführung (PDF, Seite 3)', url: IHK_PDF + '#page=3' },
    { label: 'Rechtsvorschrift, §§ 4–9: Prüfungsinhalte der Handlungsbereiche (PDF, ab Seite 5)', url: IHK_PDF + '#page=5' },
  ],
};

const task=(question,answer,unit,explanation)=>({question,answer,unit,explanation});
export const examCases = [
  {id:'mangel', title:'Defekte in der Fertigung', lab:'matrix', context:'Von 100 Teilen sind 20 defekt. Das Modell erkennt 15 davon. Es markiert außerdem 10 intakte Teile als defekt.',
   tasks:[task('Berechne die Zahl der übersehenen Defekte (FN).',5,'','20 tatsächlich defekt − 15 erkannte Defekte = 5 FN.'),
    task('Berechne Precision in Prozent.',60,'%', 'Die 25 positiven Vorhersagen bestehen aus 15 Treffern und 10 Fehlalarmen. 15 / 25 = 60 %.'),
    task('Berechne Recall in Prozent.',75,'%', 'Von den 20 tatsächlich defekten Teilen werden 15 erkannt. 15 / 20 = 75 %.'),
    task('Berechne Accuracy in Prozent.',85,'%', '70 der 80 intakten Teile werden richtig erkannt. (15 + 70) / 100 = 85 %.')],
   hint:'Defekt ist die positive Klasse. Zeichne zwei Zeilen für die wahren Klassen.', transfer:'Wenn übersehene Defekte besonders teuer sind, ist Recall für die Entscheidung wichtig. Prüfe auch die Auswirkungen zusätzlicher Fehlalarme.'},
  {id:'split',title:'Einen Baum-Split bewerten',lab:'gini',context:'Ein Knoten hat 10 Teile, 6 gut und 4 fehlerhaft. Nach einem Split enthält das linke Kind 4 gute Teile. Im rechten Kind bleiben die übrigen 6 Teile.',
   tasks:[task('Berechne den Gini-Wert des Elternknotens.',.48,'','1 − (6/10)² − (4/10)² = 0,48.'),
    task('Berechne den gewichteten Gini-Wert des Splits. Runde auf vier Stellen.',.2667,'','Links Gini 0. Rechts 1 − (2/6)² − (4/6)² = 4/9. Gewichtet: 4/10 · 0 + 6/10 · 4/9 ≈ 0,2667.'),
    task('Berechne die Gini-Abnahme auf vier Stellen.',.2133,'','0,48 − 0,2667 ≈ 0,2133.')],
   hint:'Rechne erst für jedes Kind, danach gewichte mit seiner Fallzahl.',transfer:'Unter denselben Kandidaten ist eine größere Gini-Abnahme für diesen Knoten günstiger. Prüfe anschließend die Generalisierung des ganzen Baums.'},
  {id:'wartung',title:'Prognosefehler bei Wartungsfällen',lab:'fehler',context:'Vier gemessene Prognosefehler sind −2, 0, 2 und 8 Stunden. Ein Team möchte typische sowie ungewöhnlich große Fehler beurteilen.',
   tasks:[task('Berechne MAE in Stunden.',3,'h','(2 + 0 + 2 + 8) / 4 = 3.'),
    task('Berechne MSE in Quadratstunden.',18,'h²','(4 + 0 + 4 + 64) / 4 = 18.'),
    task('Berechne RMSE auf zwei Dezimalstellen.',4.24,'h','√18 ≈ 4,24.')],
   hint:'Bei MAE Beträge bilden. Bei RMSE zuerst quadrieren, dann mitteln, dann die Wurzel ziehen.',transfer:'Wenn große Fehler unverhältnismäßig teuer sind, kann RMSE eine passende Ergänzung zur mittleren absoluten Abweichung sein.'},
  {id:'skalierung',title:'Merkmale vor kNN skalieren',lab:'scaler',context:'Das Trainingsalter liegt zwischen 20 und 60 Jahren. Der Trainingsmittelwert beträgt 40 Jahre und die Standardabweichung 10 Jahre. Beurteile einen neuen Fall mit 50 Jahren.',
   tasks:[task('Berechne den Min-Max-Wert.',.75,'','(50 − 20) / (60 − 20) = 30/40 = 0,75.'),
    task('Berechne den z-Score.',1,'','(50 − 40) / 10 = 1.')],
   hint:'Für Min-Max sind Minimum und Maximum relevant. Für z-Score brauchst du Mittelwert und Standardabweichung.',transfer:'Der neue Fall bestimmt die Trainingskennzahlen nicht mit. Dadurch bleibt die Bewertung vergleichbar mit späteren, unbekannten Fällen.'},
  {id:'abstand',title:'Eine kNN-Distanz nachrechnen',lab:'knn',context:'Von einem Testpunkt Q = (2 | 1) zu einem Trainingspunkt P = (5 | 5) sollst du zwei Distanzen bestimmen.',
   tasks:[task('Berechne Manhattan-Distanz.',7,'','|5 − 2| + |5 − 1| = 3 + 4 = 7.'),
    task('Berechne euklidische Distanz.',5,'','√(3² + 4²) = √25 = 5.')],
   hint:'Die Koordinatendifferenzen sind 3 und 4.',transfer:'Bei neuer Distanzmetrik musst du die Distanzen zu allen Kandidaten neu berechnen und danach erneut sortieren.'},
  {id:'streuung',title:'Lage und Ausreißer',lab:'datenwerte',context:'Eine Anlage braucht für sieben Aufgaben 1, 2, 3, 4, 5, 6 und 15 Sekunden. Bei ungeradem n wird der Median bei der Bildung der beiden Hälften weggelassen.',
   tasks:[task('Bestimme den Median.',4,'s','Die vierte von sieben sortierten Beobachtungen ist 4.'),
    task('Berechne den IQR.',4,'s','Q₁ = 2 und Q₃ = 6. Daher 6 − 2 = 4.'),
    task('Bestimme den oberen Tukey-Zaun.',12,'s','6 + 1,5 · 4 = 12.'),
    task('Welcher Messwert ist ein Ausreißer?',15,'s','15 liegt oberhalb des oberen Zauns. Der obere Whisker endet am letzten beobachteten Wert innerhalb des Zauns, also bei 6.')],
   hint:'Berechne getrennt die Mitte der unteren und oberen drei Werte.',transfer:'Prüfe, ob der Ausreißer ein Messfehler oder eine echte Verzögerung war. Die Zahl allein entscheidet nicht über das Entfernen.'},
  {id:'validierung',title:'Kreuzvalidierung beurteilen',lab:'folds',context:'Fünf Folds liefern jeweils 78 %, 88 %, 82 %, 80 % und 92 % Accuracy.',
   tasks:[task('Berechne die durchschnittliche Accuracy in Prozent.',84,'%', '(78 + 88 + 82 + 80 + 92) / 5 = 84 %.'),
    task('Berechne die Spannweite in Prozentpunkten.',14,'PP','92 − 78 = 14 Prozentpunkte.')],
   hint:'Der Mittelwert benutzt alle fünf Werte. Die Spannweite nutzt nur Minimum und Maximum.',transfer:'Prüfe bei schwankenden Fold-Werten besonders ungleiche Klassenverhältnisse, kleine Teilmengen und auffällige Gruppen.'},
  {id:'prozessziel',title:'Erfolg einer Prozessänderung messen',lab:'quote',context:'Vor der OCR-Unterstützung wurden 40 % der Rechnungen automatisch und korrekt erfasst, danach 60 %.',
   tasks:[task('Berechne den Unterschied in Prozentpunkten.',20,'PP','60 % − 40 % = 20 Prozentpunkte.'),
    task('Berechne die relative Verbesserung in Prozent.',50,'%', '20 / 40 = 0,5 = 50 %.')],
   hint:'Für die relative Verbesserung ist die ursprüngliche Quote der Bezugswert.',transfer:'Ergänze eine Kontrollkennzahl, etwa die Quote falsch erfasster Beträge. Nur dann ist erkennbar, ob der schnellere Ablauf verlässlich bleibt.'},
  {id:'defekt-entscheidung',title:'Defekte erkennen: Modellwahl mit Fehlerkosten',badge:'DQR 6 – eigene Übung',lab:'matrix',
   sourceLabel:'Eigene Übung, angelehnt an die Handlungsbereiche; keine Originalprüfung.',
   context:'Ein fiktiver Betrieb prüft 100 Teile, davon sind 20 defekt und 80 intakt. Defekt ist die positive Klasse. Modell A erkennt 15 der 20 defekten Teile und markiert außerdem 10 intakte Teile fälschlich als defekt. Modell B erkennt 18 der 20 defekten Teile und markiert 20 intakte Teile fälschlich als defekt. Ein übersehener Defekt (FN) kostet in dieser Übung 200 €, ein Fehlalarm (FP) kostet 20 €. Rechne erst die Kennzahlen je Modell, dann die Fehlerkosten – und begründe danach deine Wahl.',
   tasks:[
    task('Modell A: Wie viele Defekte werden übersehen (FN)?',5,'Stück','20 tatsächlich defekte Teile − 15 erkannte = 5 FN. Ergebnis als ganze Zahl, keine Rundung nötig.'),
    task('Modell A: Recall in Prozent?',75,'%','15 erkannte von 20 defekten Teilen: 15 / 20 = 0,75 = 75 %. Recall ist ein Anteil der tatsächlich Defekten, in Prozent gerundet auf eine ganze Zahl.'),
    task('Modell A: Accuracy in Prozent?',85,'%','Von den 80 intakten Teilen bleiben 80 − 10 = 70 richtig erkannt (TN). Accuracy = (15 + 70) / 100 = 85 %. Ganze Zahl, keine Rundung nötig.'),
    task('Modell A: Fehlerkosten aus FN und FP in Euro?',1200,'€','5 FN · 200 € + 10 FP · 20 € = 1.000 € + 200 € = 1.200 €. Euro-Beträge kannst du mit oder ohne Tausenderpunkt schreiben, z. B. 1200 oder 1.200 €.'),
    task('Modell B: Wie viele Defekte werden übersehen (FN)?',2,'Stück','20 tatsächlich defekte Teile − 18 erkannte = 2 FN. Ganze Zahl, keine Rundung nötig.'),
    task('Modell B: Recall in Prozent?',90,'%','18 / 20 = 0,90 = 90 %. Anteil der tatsächlich Defekten, der erkannt wird.'),
    task('Modell B: Accuracy in Prozent?',78,'%','Von den 80 intakten Teilen bleiben 80 − 20 = 60 richtig erkannt (TN). Accuracy = (18 + 60) / 100 = 78 %.'),
    task('Modell B: Fehlerkosten aus FN und FP in Euro?',800,'€','2 FN · 200 € + 20 FP · 20 € = 400 € + 400 € = 800 €.'),
   ],
   hint:'FN = tatsächlich defekt, aber nicht erkannt. TN = intakt und richtig nicht markiert: 80 − FP. Fehlerkosten = FN · 200 € + FP · 20 €. Genau diese Rechnung macht das Labor „Confusion Matrix“.',
   transfer:'Modell B ist in dieser Übung günstiger (800 € statt 1.200 €), obwohl seine Accuracy niedriger ist. Entscheidend ist das Kostenverhältnis: Ein übersehener Defekt kostet zehnmal so viel wie ein Fehlalarm. Unten begründest du die Wahl und findest die Kippe-Stelle.',
   reasoning:[
    {title:'1. Modellwahl begründen',prompt:'Schreibe in eigenen Worten (3–5 Sätze): Welches Modell würdest du für diese 100 Teile wählen? Warum kann B trotz niedrigerer Accuracy besser passen? Wann würde sich die Wahl ändern?',checklist:[
      'Fehlerkosten beider Modelle vergleichen (A: 1.200 €, B: 800 €) – nicht nur die Accuracy.',
      'FN und FP getrennt nennen: B übersieht 3 Defekte weniger, erzeugt aber 10 Fehlalarme mehr.',
      'Kosten gegeneinander stellen: 3 eingesparte FN sparen 3 · 200 € = 600 €, 10 zusätzliche FP kosten 10 · 20 € = 200 € – Vorteil 400 € für B.',
      'Recall einordnen: B erkennt 90 % der Defekte statt 75 % – bei teuren übersehenen Defekten ist das der entscheidende Anteil.',
      'Kippe-Stelle benennen: B bleibt günstiger, solange 3 · Kosten pro FN größer sind als 10 · Kosten pro FP.'],
     alternative:'Auch A kann vertretbar sein: Wenn Fehlalarme teurer sind als 20 € (z. B. Stillstand oder teure Nachprüfung) oder ein übersehener Defekt weniger als 200 € kostet, kippt die Rechnung. A wäre günstiger, sobald 10 · FP-Kosten größer oder gleich 3 · FN-Kosten sind. Eine gute Begründung zeigt diese Bedingung statt nur „B ist besser“.',
     followUps:[
      {question:'Fachgespräch: Ein Fehlalarm kostet plötzlich 80 € statt 20 €, ein übersehener Defekt weiter 200 €. Welches Modell wählst du jetzt – und woran rechnest du das fest?',direction:'Dann kostet A: 5 · 200 € + 10 · 80 € = 1.800 €, B: 2 · 200 € + 20 · 80 € = 2.000 €. A wäre jetzt günstiger, weil die 10 zusätzlichen Fehlalarme von B schwerer wiegen als die 3 eingesparten FN.'},
      {question:'Fachgespräch: Im Pilotbetrieb sinkt der Recall von B auf 70 %, die Accuracy steigt aber. Was prüfst du zuerst, bevor du die Schwelle verstellst?',direction:'Zuerst die Daten und die Rechnung prüfen: Stimmen Klassenanteile, Trennung von Trainings- und Prüfdaten und die Konfusionsmatrix? Dann FN-Zahl und Fehlerkosten vergleichen. Erst wenn Daten und Messung stimmen, ist eine Schwellenänderung eine sinnvolle Stellschraube – die steigende Accuracy allein sagt wenig, wenn mehr Defekte übersehen werden.'},
     ]},
    {title:'2. Datensparsamkeit und Zugriff',prompt:'Der Betrieb will Kamera-Bilder der Teile für Training und Nachprüfung speichern. Schreibe kurz: Welche Daten sind nötig, wer darf darauf zugreifen, und wann werden sie gelöscht? (Handlungsbereich Recht, § 6: Datenschutz- und Datensicherheitsfragen.)',checklist:[
      'Nur Daten sammeln, die für die Defekterkennung nötig sind (z. B. Bilder der Teile) – keine zusätzlichen Personen- oder Verhaltensdaten ohne Zweck.',
      'Zweck festlegen und Zugriff begrenzen: nur berechtigte Personen, geschützte Konten/Rollen, keine Weitergabe ohne Grund.',
      'Speicherdauer begrenzen: Bilder nur so lange aufbewahren, wie sie für Prüfung oder Nachtraining gebraucht werden, danach löschen.',
      'Verantwortliche Stelle und Datenschutz im Betrieb einbeziehen, wenn Personenbezug entstehen kann (z. B. erkennbare Mitarbeitende auf Bildern). Kläre, welche Fristen und Regeln im eigenen Betrieb gelten – diese Übung ersetzt keine Rechtsberatung.']},
    {title:'3. Pilotbetrieb mit messbarem Abnahmekriterium',prompt:'Bevor das Modell fest eingeführt wird, startet ein Pilot. Schreibe: Wie viele Teile, wie lange, und welches Ergebnis muss erreicht sein, damit ihr weitermacht?',checklist:[
      'Pilot begrenzen (z. B. die nächsten 200 Teile in vier Wochen) und beide Modelle auf denselben Teilen vergleichen.',
      'Abnahmekriterium vorher festlegen und messbar machen, z. B.: Fehlerkosten höchstens 1.000 € je 100 Teile und Recall mindestens 85 % im Pilot.',
      'Ergebnis mit Konfusionsmatrix je Modell belegen – nicht nur mit der Accuracy.',
      'Prüfdaten des Pilots nicht zum Nachtrainieren verwenden (sonst ist das Ergebnis kein fairer Test mehr), und bei Nichterreichen des Kriteriums stoppen oder nachbessern statt einfach einführen.']},
    {title:'4. Einführung im Team',prompt:'Die Belegschaft soll mit markierten und nicht markierten Teilen arbeiten. Schreibe kurz: Was ändert sich an der Arbeit, wer prüft Fehlalarme, und wie gehen Rückmeldungen ein?',checklist:[
      'Betroffene Mitarbeitende früh einbeziehen und erklären, was sich ändert (z. B. Nachprüfung aller markierten Teile als Fehlalarm-Verdacht).',
      'Zuständigkeiten klar machen: Wer prüft markierte Teile, wer darf Modell oder Schwelle ändern, wer entscheidet im Zweifel?',
      'Rückmeldungskanal einrichten: falsche Entscheidungen sammeln und regelmäßig gemeinsam besprechen.',
      'Kennzahlen offen zeigen (FN, FP, Fehlerkosten, Recall) statt nur zu sagen „das Modell hat entschieden“ – so können Bedenken im Team geprüft werden.']},
   ],
   sources:[
    {label:'IHK-Rechtsvorschrift § 4: KI und Daten (PDF, Seite 5)',url:IHK_PDF + '#page=5'},
    {label:'IHK-Rechtsvorschrift § 6: Recht – Datenschutz und Datensicherheit (PDF, Seite 7)',url:IHK_PDF + '#page=7'},
    {label:'IHK-Rechtsvorschrift § 7: Ökonomie – Fehlerkosten abwägen (PDF, Seite 7)',url:IHK_PDF + '#page=7'},
    {label:'IHK-Rechtsvorschrift § 5: Prozesse und Projekte (PDF, Seite 6)',url:IHK_PDF + '#page=6'},
    {label:'IHK-Rechtsvorschrift § 8: Mitarbeitendenführung (PDF, Seite 8)',url:IHK_PDF + '#page=8'},
   ],
   links:[{path:'formeln',label:'Formelsammlung: Precision, Recall, Accuracy'}]}
];
