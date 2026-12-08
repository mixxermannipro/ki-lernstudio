// Lernstufen: 1 = Anfänger, 2 = Fortgeschritten, 3 = Profi.
export const LEVELS = {
  anfaenger: { id: 'anfaenger', label: 'Anfänger', short: 'Anfänger' },
  fortgeschritten: { id: 'fortgeschritten', label: 'Fortgeschritten', short: 'Fortgeschritten' },
  profi: { id: 'profi', label: 'Profi', short: 'Profi' },
};
const byId = {
  // Anfänger: Grundlagen, Einordnung, ohne Rechenvoraussetzung.
  landkarte: 'anfaenger', pipeline: 'anfaenger', vertrag: 'anfaenger', prozess: 'anfaenger',
  lernen: 'anfaenger', lernarten: 'anfaenger', kamera: 'anfaenger', dateien: 'anfaenger',
  orange: 'anfaenger', eda: 'anfaenger', lage: 'anfaenger', wertkette: 'anfaenger',
  // Profi: vertiefte Rechnungen, Vergleiche und Prüfungsfälle.
  training: 'profi', splits: 'profi', pruning: 'profi', wald: 'profi', xor: 'profi',
  kreuzvalidierung: 'profi', modellvergleich: 'profi', entropie: 'profi',
  testfaelle: 'profi', kivertrag: 'profi', lizenz: 'profi',
};
export const levelOf = (id) => byId[id] ?? 'fortgeschritten';
export const levelLabel = (id) => LEVELS[levelOf(id)].label;
