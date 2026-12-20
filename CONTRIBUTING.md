# Mitmachen

Beiträge von Kursteilnehmenden sind willkommen. Ein verständlicherer Rechenweg, ein gefundenes Problem oder ein eigenes Übungsbeispiel reichen für den Einstieg.

## Etwas vorschlagen

Öffne eine [Meldung](https://github.com/mixxermannipro/ki-lernstudio/issues/new). Nenne Thema und Stelle. Bei einer Rechnung gib Eingaben, erwartetes Ergebnis und deinen Lösungsweg an. Fragen und Ideen können auch in die [Diskussionen](https://github.com/mixxermannipro/ki-lernstudio/discussions).

## Selbst ändern

1. Erstelle auf GitHub einen **Fork** (deine Kopie des Projekts) und in deiner Kopie einen eigenen Branch.
2. Ändere die Datei für Lektionen, Rechenlabor oder Nachschlagewerk. Die Dateiliste steht in der [README](README.md).
3. Prüfe die Seite lokal mit `npm ci` und `npm run dev`, dann `npm run lint`, `npm test` und `npm run build`. Nach Inhaltsänderungen zusätzlich `npm run build:pages` ausführen und das Ergebnis in `public/` mitcommitten.
4. Öffne einen **Pull Request** (Änderungsvorschlag) von deinem Branch nach `main`. Beschreibe kurz, was du geändert und geprüft hast. Die Projektpflege entscheidet über die Übernahme. Nach dem Merge veröffentlicht Cloudflare den geprüften Stand automatisch.

Schreibe in einfacher Sprache. Erkläre jedes Zeichen und zeige beim Rechnen Zwischenschritte. Verwende selbst geschriebene Beispiele und Beispieldaten. Lade nur Inhalte hoch, für die du die nötigen Rechte hast. Private Kursmaterialien und persönliche Daten gehören nicht hierher.
