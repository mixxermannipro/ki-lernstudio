# KI-Lernstudio

Eine interaktive Lernapp zur Weiterbildung in KI und maschinellem Lernen
(Bachelor Professional, IHK Region Stuttgart, DQR 5 und DQR 6). Jede Lektion
führt von der Erklärung über eine Beispielrechnung zur eigenen Übung.

**[Lernstudio öffnen](https://ki-lernstudio.pages.dev)** · **[Mitmachen](CONTRIBUTING.md)**

## Inhalt

- **Lernpfad:** 41 Lektionen von Anfänger bis Profi – Daten und Klassifikation,
  Statistik, Metriken und Fehlerkosten, Clustering und PCA, Regression und
  Zeitreihen, CNN, Pruning und Ensembles, PyTorch-Training, SDLC und Testen,
  Python und OOP sowie DQR 6: Autoencoder und VAE, Word2Vec, Transformer und
  Vision Transformer, LoRA, RAG- und LLM-Evaluation, Agenten, Skills und
  PDF-Pipeline.
- **Lernweg in vier Schritten:** Lektion lesen → Aufgabe rechnen → im Labor
  ausprobieren → Prüfung simulieren. Fehler werden adaptiv mit neuen Zahlen
  wiederholt.
- **Labore:** Interaktive Werkbänke für Metriken und Fehlerkosten, Gini,
  kNN und Skalierung, Boxplot und Batch Normalization, PCA/CNN/Zeitreihen,
  Attention, LoRA, RAG-Reranking und LangGraph.
- **Prüfung:** Kurztest mit Timer oder Üben ohne Zeitdruck, 16 Betriebsfälle
  mit Rechenaufgaben und Begründungsaufgaben, IHK-Bereiche und Operatoren.
- **Python:** Echte Python-Ausführung im Browser (Pyodide, WebAssembly) mit
  14 Übungen von Schleifen bis zum Trainingsbeispiel. Ohne Internet greift
  automatisch ein lokaler Mini-Python-Simulator.
- **Nachschlagewerk:** 37 Formeln und 74 Glossarbegriffe, durchsuchbar.
- Ruhiges Apple-Design, Hell- und Dunkelmodus, Bedienung per Touch und
  Tastatur, Fortschritt im Browser des jeweiligen Geräts.

Die App ist eine kursbegleitende Lernhilfe. Lerntexte und Beispiele sind für
die App erstellt und auf Grundlage der Kursmaterialien (DQR5_Material,
DQR6_Material und der Wochen 1–9) nachgerechnet. Private Kursdateien,
personenbezogene Daten und Originalprüfungen gehören nicht in dieses Repository.

## Lokal starten

Benötigt werden Node.js ab Version 22.

```sh
npm ci
npm run dev
```

Öffne [localhost:3000](http://localhost:3000). Für die Prüfungen:

```sh
npm run lint
npm test
npm run build
```

## Projektaufbau

- `src/data/` enthält die Lerninhalte: `curriculumDqr5.ts`,
  `curriculumDqr6.ts`, `courseExpansionDqr5.ts`, `courseExpansionDqr6.ts` und
  `courseExpansionReference.ts` (Fälle, Formeln, Glossar, Python-Übungen).
  `src/data/catalog.ts` führt alles zusammen und baut den Suchindex.
- `src/components/` enthält Startseite, Lektionsansicht, Labore, Prüfungsstudio,
  Python-Labor und Nachschlagewerk.
- `src/lib/` enthält Mathematik, Prüfungs-Engine, adaptive Fehlerwiederholung,
  Suche, den Python-Simulator und den Pyodide-Lader.
- `public/` ist das fertige Build-Artefakt (`npm run build:pages`), das
  Cloudflare Pages ausliefert. Es wird nicht von Hand editiert; die CI prüft,
  dass es aktuell ist.

## Automatische Veröffentlichung

GitHub Actions prüft Pull Requests (Lint, Tests, Build, Pages-Artefakt).
Cloudflare Pages ist mit diesem Repository verbunden und baut bei jedem
Merge auf `main` automatisch neu (`npm run build:pages`). Pull Requests und andere
Branches ändern die Live-App nicht. Es gibt keine Datenbank und kein
KI-API-Konto; der Fortschritt bleibt im Browser.
