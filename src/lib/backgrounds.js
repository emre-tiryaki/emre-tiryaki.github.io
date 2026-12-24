import { readStorage, writeStorage, STORAGE_KEYS } from './storage';

/** İlk sıradaki varsayılandır. Çizimleri `backgroundScenes.js`'te, adları i18n `background.<id>` altında. */
export const BACKGROUND_IDS = [
  'circuit',
  'flicker',
  'network',
  'glyphs',
  'lines',
  'meteors',
];

export function readBackground() {
  const saved = readStorage(STORAGE_KEYS.background);
  return BACKGROUND_IDS.includes(saved) ? saved : BACKGROUND_IDS[0];
}

export function saveBackground(id) {
  writeStorage(STORAGE_KEYS.background, id);
}
