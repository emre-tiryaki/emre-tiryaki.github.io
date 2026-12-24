import { readStorage, writeStorage, STORAGE_KEYS } from './storage';

/** Mevcut three.js gökyüzü. */
export const DEFAULT_BACKGROUND = 'default';

/** 2D seçenekler; çizimleri `backgroundScenes.js`'te, adları i18n `background.<id>` altında. */
export const BACKGROUND_IDS = [
  DEFAULT_BACKGROUND,
  'glow',
  'dots',
  'flicker',
  'circuit',
  'network',
  'glyphs',
  'lines',
  'meteors',
];

export function readBackground() {
  const saved = readStorage(STORAGE_KEYS.background);
  return BACKGROUND_IDS.includes(saved) ? saved : DEFAULT_BACKGROUND;
}

export function saveBackground(id) {
  writeStorage(STORAGE_KEYS.background, id);
}
