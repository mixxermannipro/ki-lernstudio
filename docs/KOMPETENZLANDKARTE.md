# Kompetenzlandkarte (Stand 2026-12-20)

Datenmodell: `src/data/competenceMatrix.ts` (`COMPETENCE_MATRIX`, `EXAM_FORMATS`).
DQR ist ein Qualifikationsrahmen, kein Lehrplan: Profil, Handlungsbereich,
Kompetenz, Lernziel (beobachtbare Handlung), Voraussetzungen, Lernobjekte,
Prüfform, Quellenstatus (`belegt`, `kursbezogen belegt`, `ergaenzend`, `offen`)
und letzter fachlicher Review werden getrennt geführt.

## Belegte Formate (IHK Region Stuttgart)

| Profil | Schriftlich | Sonstiges | Quelle |
|---|---|---|---|
| ZQ KI & ML (Auszubildende) | 60 Min., Module A–D | — | Besondere Rechtsvorschrift ZQ, §§ 3–4 |
| DQR 5 Berufsspezialist/in KI & ML | KI-Grundlagen 60 Min., KI-Vertiefung 120 Min. | Präsentation/Verteidigung, Fachgespräch | Besondere Rechtsvorschrift DQR 5, §§ 3–8, 10 |
| DQR 6 Bachelor Professional KI & ML | KI-Grundlagen 60 Min., KI-Vertiefung 120 Min., Situationsklausur 240 Min. | Transferarbeit, Präsentation, Fachgespräch | Rechtsvorschrift DQR 6, §§ 3–11 |

Die ZQ-Rechtsvorschrift nennt keine DQR-Zuordnung der ZQ. „DQR 4“ wird in der
App nur als Einstiegs-Orientierung verwendet, nicht als offizielle Zuordnung.
Keine Aussagen zu Terminen, Hilfsmitteln, Notenschlüsseln oder Punktegewichten
ohne Primärquelle. Der 12-Minuten-Kurztest ist ein selbst erstellter
Schnelltest, keine Formatnachbildung.

## Ehrliche Lücken (Stand 2026-12-20)

- ZQ Modul B (Chancen/Ethik): kein eigenes Lernobjekt — `offen`.
- DQR 5 §§ 6–7 (Recht/Ökonomie) und DQR 6 §§ 5/8 (Projekt/Führung):
  nur angerissen — `offen`/`ergaenzend`. Neue Aufgaben dafür sind der
  nächste inhaltliche Schritt, nicht durch Umtaggen von Lektionen zu fälschen.
- SQL/relationale Daten und Datenqualität sind nur über `statistik-grundlagen`
  und `csv-preprocessing` kursbezogen belegt.

## Pflege

Neue Zeilen nur mit Profil, stabiler ID, Primärquelle (Kammer, Fassung,
Abschnitt) und beobachtbarem Lernziel. Regeländerungen ändern nur diese
Datei, nicht die Oberfläche. Tests prüfen eindeutige IDs und dass genannte
Lektions-IDs existieren.
