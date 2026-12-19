// Inhalte des Python-Simulators: Übungen mit Erklärung, Aufgabe, Startcode,
// Musterlösung und erwarteter Ausgabe. Alle Lösungen laufen auch mit
// echtem Python (bis auf die im Simulator vereinfachte Zahlendarstellung,
// siehe Hinweis auf der Seite). Neue Übung = ein Eintrag hier genügt;
// Tests prüfen automatisch, dass die Musterlösung die erwartete Ausgabe
// erzeugt und der Startcode sie noch nicht erfüllt.

export const pythonExamples = [
  {
    id: 'sigmoid-tabelle',
    title: 'Beispiel: Sigmoid-Werte in einer Tabelle',
    code: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

for z in [-2, -1, 0, 1, 2]:
    print(z, round(sigmoid(z), 4))`,
  },
  {
    id: 'gerade-vorhersage',
    title: 'Beispiel: Vorhersagen einer Geraden',
    code: `m = 2
b = -1

for x in range(5):
    y = m * x + b
    print("x =", x, "y =", y)`,
  },
  {
    id: 'quadrate-liste',
    title: 'Beispiel: Liste füllen mit append',
    code: `quadrate = []

for zahl in range(1, 5):
    quadrate.append(zahl * zahl)

print(quadrate)
print("Summe:", sum(quadrate))`,
  },
];

export const pythonExercises = [
  {
    id: 'erste-zeile',
    title: 'Deine erste Ausgabe',
    level: 'Anfänger',
    topic: 'print und Text',
    steps: [
      ['Was ist ein Programm?', 'Ein Programm ist eine Liste von Anweisungen. Der Computer arbeitet sie Zeile für Zeile von oben nach unten ab. Jede Zeile endet mit dem Zeilenumbruch – du brauchst kein Semikolon wie in anderen Sprachen.'],
      ['Text ausgeben mit print', 'Der Befehl print(...) gibt aus, was in den Klammern steht. Text gehört in Anführungszeichen, Zahlen nicht: print("Hallo") zeigt Hallo, print(3) zeigt 3.'],
      ['Kommentare', 'Eine Zeile mit # am Anfang wird nicht ausgeführt. Kommentare sind Notizen für dich und andere – der Computer überliest sie.'],
    ],
    task: 'Gib genau diesen Text aus: Hallo Lernstudio',
    starter: `# TODO: Gib den Text in der Aufgabe mit print aus.
# Ersetze die nächste Zeile durch deinen Befehl.
pass`,
    solution: `print("Hallo Lernstudio")`,
    hint: 'Text steht in Anführungszeichen. Der Befehl heißt klein geschrieben: print.',
    expected: ['Hallo Lernstudio'],
    link: { kind: 'lektion', id: 'landkarte', label: 'Lektion: Die KI-Landkarte' },
  },
  {
    id: 'gerade-rechnen',
    title: 'Gerade ausrechnen: ŷ = m · x + b',
    level: 'Anfänger',
    topic: 'Variablen und Rechnen',
    steps: [
      ['Variablen speichern Werte', 'Mit einem Gleichzeichen speicherst du einen Wert unter einem Namen: m = 2 legt den Namen m mit dem Wert 2 ab. Danach kannst du m überall benutzen, wo die Zahl 2 stehen würde.'],
      ['Rechnen wie in Mathe – fast', 'Es gilt Punkt vor Strich wie in der Schule: erst *, /, //, % und **, dann + und -. Mit Klammern steuerst du die Reihenfolge selbst: (1 + 2) * 3 ist 9.'],
      ['Die Gerade aus der Lektion', 'ŷ = m · x + b: m ist die Steigung, b der Startwert auf der y-Achse, x die Eingabe und ŷ (hier y) die Vorhersage. Genau diese Rechnung macht das Labor „Geraden zeichnen“.'],
    ],
    task: 'Gegeben sind m = 2, b = -1 und x = 4. Berechne y = m * x + b und gib y aus. Erwartet wird 7, denn 2 · 4 − 1 = 7.',
    starter: `m = 2
b = -1
x = 4

# TODO: Berechne y und gib y aus.
pass`,
    solution: `m = 2
b = -1
x = 4

y = m * x + b
print(y)`,
    hint: 'Erste Zeile: y = m * x + b. Zweite Zeile: print(y). Achte auf die Leerzeichen um das Gleichzeichen – sie sind egal, aber gut lesbar.',
    expected: ['7'],
    link: { kind: 'labor', id: 'gerade', label: 'Labor: Geraden zeichnen' },
  },
  {
    id: 'mittelwert-liste',
    title: 'Mittelwert einer Liste mit Schleife',
    level: 'Fortgeschritten',
    topic: 'Listen und for-Schleifen',
    steps: [
      ['Listen sammeln Werte', 'Eine Liste steht in eckigen Klammern: werte = [2, 4, 6]. len(werte) zählt die Einträge, werte[0] ist der erste Wert (gezählt wird ab 0!).'],
      ['for durchläuft die Liste', 'for wert in werte: führt den eingerückten Block für jeden Eintrag einmal aus. Der Name vor in (hier wert) bekommt dabei nacheinander jeden Wert. Wichtig: Unter for steht alles um 4 Leerzeichen eingerückt.'],
      ['Schrittweise aufsummieren', 'Starte mit summe = 0 und addiere in jedem Durchlauf dazu: summe += wert heißt summe = summe + wert. Danach ist der Mittelwert summe geteilt durch die Anzahl, also geteilt durch len(werte).'],
    ],
    task: 'Die Liste werte enthält [2, 4, 6]. Addiere alle Werte in einer for-Schleife und gib den Mittelwert aus. Erwartet wird 4.',
    starter: `werte = [2, 4, 6]
summe = 0

# TODO: Addiere in einer for-Schleife jeden Wert zu summe.
pass

# TODO: Berechne mittel = summe / len(werte) und gib ihn aus.
mittel = summe / len(werte)
print(mittel)`,
    solution: `werte = [2, 4, 6]
summe = 0

for wert in werte:
    summe += wert

mittel = summe / len(werte)
print(mittel)`,
    hint: 'Die Zeile summe += wert muss um 4 Leerzeichen eingerückt unter for stehen. Vergiss den Doppelpunkt hinter for wert in werte: nicht.',
    expected: ['4'],
    link: { kind: 'lektion', id: 'lage', label: 'Lektion: Lage- und Streuungsmaße' },
  },
  {
    id: 'sigmoid-funktion',
    title: 'Sigmoid als eigene Funktion',
    level: 'Fortgeschritten',
    topic: 'Funktionen und import math',
    steps: [
      ['Funktionen gegen Wiederholung', 'Eine Funktion mit def rechnet immer gleich, wenn sie aufgerufen wird: erst definieren (def sigmoid(z): plus eingerückter Block), dann aufrufen mit sigmoid(0). return gibt das Ergebnis zurück – danach ist die Funktion fertig.'],
      ['import math', 'Für e hoch etwas brauchst du math.exp. Mit import math lädst du das Modul, danach schreibst du math.exp(...) und math.sqrt(...). Alternativen: from math import exp lädt nur exp direkt.'],
      ['Die Sigmoid-Formel', 'p = 1 / (1 + e hoch −z). In Python: 1 / (1 + math.exp(-z)). Bei z = 0 ist das Ergebnis genau 0,5 – die Hälfte, wie in der Lektion zur logistischen Regression.'],
      ['Runden für die Ausgabe', 'round(wert, 2) rundet auf 2 Nachkommastellen. So wird aus 0,586617… die lesbare Ausgabe 0.59 – fürs Auge, die Rechnung selbst bleibt genau.'],
    ],
    task: 'Vervollständige die Funktion sigmoid(z) mit der Formel aus der Erklärung. Die letzte Zeile gibt sigmoid(0) gerundet aus – erwartet wird 0.5.',
    starter: `import math

def sigmoid(z):
    # TODO: return mit der Formel 1 / (1 + math.exp(-z))
    pass

print(round(sigmoid(0), 2))`,
    solution: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

print(round(sigmoid(0), 2))`,
    hint: 'Das Minuszeichen gehört in die Klammer: math.exp(-z). Und die return-Zeile muss um 4 Leerzeichen eingerückt unter def stehen.',
    expected: ['0.5'],
    link: { kind: 'labor', id: 'sigmoid', label: 'Labor: Die S-Kurve' },
  },
  {
    id: 'schwelle-entscheiden',
    title: 'Entscheiden mit if, elif und else',
    level: 'Fortgeschritten',
    topic: 'Bedingungen',
    steps: [
      ['Vergleichen statt nur Rechnen', '== vergleicht auf Gleichheit, >= auf „größer oder gleich“, < und != kennst du aus Mathe. Das Ergebnis ist True (wahr) oder False (falsch). Achtung: Ein = speichert, == vergleicht.'],
      ['if führt aus oder nicht', 'if Bedingung: bedeutet: Nur wenn die Bedingung True ist, läuft der eingerückte Block. Die anderen Fälle fängt else: ab – es läuft immer dann, wenn kein if/elif oben zutrifft.'],
      ['elif für mehrere Fälle', 'Mit elif (kurz für else + if) prüfst du der Reihe nach mehrere Bedingungen. Die Prüfung stoppt beim ersten True – die Reihenfolge zählt also.'],
      ['Schwelle wie im Labor', 'Im Sigmoid-Labor entscheidest du ab 50 % auf „positiv“. In Python ist das eine Bedingung: Wenn p >= 0.5, dann wird der if-Block ausgeführt, sonst der else-Block.'],
    ],
    task: 'Die Variable p ist die geschätzte Wahrscheinlichkeit 0,5866. Gib „positiv“ aus, wenn p mindestens 0,5 beträgt, sonst „negativ“. Erwartet wird positiv, denn 0,5866 ≥ 0,5.',
    starter: `import math

p = 1 / (1 + math.exp(-0.35))
print(round(p, 4))

# TODO: Wenn p >= 0.5, gib "positiv" aus, sonst gib "negativ" aus.
pass`,
    solution: `import math

p = 1 / (1 + math.exp(-0.35))
print(round(p, 4))

if p >= 0.5:
    print("positiv")
else:
    print("negativ")`,
    hint: 'Schreibe if p >= 0.5: und rücke die print-Zeile mit 4 Leerzeichen ein. Danach kommt else: mit eingerücktem print.',
    expected: ['positiv'],
    link: { kind: 'lektion', id: 'sigmoid', label: 'Lektion: Logistische Regression und Sigmoid' },
  },
  {
    id: 'gini-funktion',
    title: 'Gini selbst programmieren',
    level: 'Profi',
    topic: 'Funktion mit zwei Parametern',
    steps: [
      ['Zwei Anteile, ein Gini', 'Für einen Knoten mit a Fällen der Klasse A und b Fällen der Klasse B sind die Anteile pa = a / (a + b) und pb = b / (a + b). Der Gini-Wert ist 1 − pa² − pb². Das ** Zeichen heißt „hoch“: pa ** 2 ist pa mal pa.'],
      ['Mehrere Parameter', 'def gini(a, b): nimmt zwei Werte entgegen. Beim Aufruf gini(6, 4) landet die 6 in a und die 4 in b – in dieser Reihenfolge. Parameter sind nur innerhalb der Funktion sichtbar.'],
      ['Rechnen und zurückgeben', 'Oft ist ein Zwischenschritt nötig: erst pa berechnen, dann pb, dann return 1 - pa * pa - pb * pb. Mehrere Zeilen unter def sind erlaubt – return beendet die Funktion.'],
    ],
    task: 'Schreibe die Funktion gini(a, b) so, dass sie 1 − pa² − pb² zurückgibt. Für 6 Fälle A und 4 Fälle B muss herauskommen: Gini = 0,48. Die print-Zeile rundet bereits auf 4 Stellen.',
    starter: `def gini(a, b):
    # TODO: Anteile pa und pb berechnen, dann Gini zurückgeben.
    pass

print(round(gini(6, 4), 4))`,
    solution: `def gini(a, b):
    pa = a / (a + b)
    pb = b / (a + b)
    return 1 - pa * pa - pb * pb

print(round(gini(6, 4), 4))`,
    hint: 'pa = a / (a + b) und pb = b / (a + b). Dann: return 1 - pa ** 2 - pb ** 2 (oder pa * pa). Alle Zeilen eingerückt.',
    expected: ['0.48'],
    link: { kind: 'labor', id: 'gini', label: 'Labor: Einen Split prüfen' },
  },
  {
    id: 'training-loop',
    title: 'Training Schritt für Schritt',
    level: 'Profi',
    topic: 'Schleife und Gradientenabstieg',
    steps: [
      ['Aus der Lektion: ein Schritt', 'Bei w = 0, x = 2, y = 1 und Lernrate 0,1 ist die Vorhersage p = 0,5. Der Gradient ist (p − y) · x = −1, also wird aus w: 0 − 0,1 · (−1) = 0,1. Genau das macht das Labor „Ein Trainingsschritt“.'],
      ['Schleife statt Handarbeit', 'for schritt in range(3): wiederholt den Block dreimal (schritt ist 0, 1, 2). In jedem Durchlauf rechnest du p neu aus – mit dem schon verbesserten w – und machst dann das Update. So „lernt“ das Modell in drei Schritten.'],
      ['Reihenfolge ist alles', 'Erst p aus dem aktuellen w berechnen, dann erst w aktualisieren. Wer die Reihenfolge vertauscht, rechnet mit dem neuen w, als wäre es das alte – und kommt woanders an.'],
    ],
    task: 'Starte mit w = 0. Führe 3 Trainingsschritte aus: p = Sigmoid aus w · 2 (x ist fest 2, y ist 1), dann w = w − 0,1 · (p − 1) · 2. Gib w danach auf 4 Stellen gerundet aus. Erwartet wird 0.2713.',
    starter: `import math

w = 0

for schritt in range(3):
    # TODO: p aus w berechnen, dann w aktualisieren.
    pass

print(round(w, 4))`,
    solution: `import math

w = 0

for schritt in range(3):
    p = 1 / (1 + math.exp(-w * 2))
    w = w - 0.1 * (p - 1) * 2

print(round(w, 4))`,
    hint: 'Zeile 1: p = 1 / (1 + math.exp(-w * 2)). Zeile 2: w = w - 0.1 * (p - 1) * 2. Beide Zeilen um 4 Leerzeichen eingerückt.',
    expected: ['0.2713'],
    link: { kind: 'lektion', id: 'training', label: 'Lektion: Verlust und Gradientenabstieg' },
  },
];

// Welche Lektion direkt auf eine passende Python-Übung verlinkt.
export const pythonByLesson = {
  gerade: 'gerade-rechnen',
  sigmoid: 'sigmoid-funktion',
  training: 'training-loop',
  splits: 'gini-funktion',
  lage: 'mittelwert-liste',
};

export const pythonReference = [
  ['Werte speichern', 'mittel = 42\nname = "Ada"', 'Mit = speicherst du einen Wert unter einem Namen. Zahlen ohne Anführungszeichen, Text mit Anführungszeichen. Namen dürfen Buchstaben, Ziffern und _ enthalten, aber nicht mit einer Ziffer beginnen.'],
  ['Rechnen', '2 + 3 * 4      # 14, Punkt vor Strich\n(2 + 3) * 4    # 20, Klammern gehen vor\n10 / 4         # 2.5, geteilt\n10 // 4        # 2, ganzzahlig geteilt\n10 % 4         # 2, Rest\n2 ** 3         # 8, hoch', 'Die Zeichen +, -, *, / kennst du. // teilt und rundet auf eine ganze Zahl ab, % gibt den Rest (10 % 4 = 2, weil 4 zweimal in 10 passt und 2 übrig bleibt). ** ist „hoch“.'],
  ['Ausgeben', 'print("Mittel:", mittel)\nprint(f"p = {p:.2f}")', 'print gibt alles in den Klammern aus, getrennt durch ein Leerzeichen. Ein f vor den Anführungszeichen macht daraus einen f-String: {name} ersetzt den Platz durch den Wert, :.2f rundet auf 2 Nachkommastellen.'],
  ['Listen', 'werte = [2, 4, 6]\nwerte[0]        # 2, erster Wert (ab 0 zählen)\nwerte[-1]       # 6, letzter Wert\nwerte.append(8) # Liste wird [2, 4, 6, 8]\nlen(werte)      # 4, Anzahl\ngesamt = sum(werte)', 'Listen sammeln mehrere Werte in eckigen Klammern. Der Zugriff zählt ab 0, −1 heißt der letzte. append hängt einen Wert ans Ende an.'],
  ['Entscheiden: if / elif / else', 'if p >= 0.9:\n    print("sehr sicher")\nelif p >= 0.5:\n    print("wohl positiv")\nelse:\n    print("negativ")', 'Nur der erste Block mit zutreffender Bedingung läuft. == ist „gleich?“, = speichert nur. Alles unter if/elif/else wird um 4 Leerzeichen eingerückt.'],
  ['Schleifen: for und while', 'for x in werte:\n    print(x)\n\nfor i in range(3):   # i ist 0, 1, 2\n    print(i)\n\nwhile i > 0:\n    i -= 1', 'for zählt eine bekannte Menge ab (Liste oder range). while wiederholt, solange die Bedingung True ist – Vorsicht: Ohne Änderung im Block wird daraus eine Endlosschleife (der Simulator bricht sie ab). break stoppt, continue überspringt den Rest des Durchlaufs.'],
  ['Funktionen: def und return', 'def sigmoid(z):\n    return 1 / (1 + math.exp(-z))\n\nwert = sigmoid(0)', 'def legt eine eigene Rechenvorschrift fest, return gibt ihr Ergebnis zurück. Ohne return ist das Ergebnis None. Parameter-Werte gelten nur in der Funktion selbst.'],
  ['import math', 'import math\nmath.exp(1)   # e hoch 1\nmath.sqrt(16) # 4\nmath.pi       # Kreiszahl\n\nfrom math import exp, sqrt\nsqrt(16)      # ohne math. davor', 'Module sind fertige Werkzeugkästen. import math lädt alles und du schreibst math. davor. from math import exp lädt nur einzelne Stücke direkt. Der Simulator kennt nur math – das reicht fürs Lernstudio.'],
  ['Fehler lesen', 'NameError: Name „x“ ist nicht definiert.\nZeile 3: print(x)', 'Fehlermeldungen nennen fast immer die Zeile. Lies von unten: Was fehlt? Meist ist ein Name noch nicht gesetzt, eine Zahl lässt sich nicht durch 0 teilen oder die Einrückung stimmt nicht (4 Leerzeichen!). Der Simulator meldet Fehler auf Deutsch, echtes Python auf Englisch – gemeint ist dasselbe.'],
];
