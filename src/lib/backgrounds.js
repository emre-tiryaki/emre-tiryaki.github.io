import { readStorage, writeStorage, STORAGE_KEYS } from './storage';

// aidesigner.ai/backgrounds effects, loaded through the site's official embed runtime.
// The free embed adds its own "Made in AIDesigner" badge; removing it needs a Pro licence, so it stays.
const RUNTIME_URL = 'https://cdn.aidesigner.ai/effects/runtime/v1.js';

/** Mevcut three.js gökyüzü; bu seçiliyken dış script hiç yüklenmez. */
export const DEFAULT_BACKGROUND = 'default';

/** `colors`: sitenin her efekt için verdiği varsayılan palet. */
export const EFFECTS = [
  { id: 'fluted-glass', name: 'Fluted Glass', colors: '#2122c4,#5b63de,#c0cbe9,#ecf1e6' },
  { id: 'dither', name: 'Riso Dither', colors: '#2c41c4,#8b5cf6,#ff7ab6,#ffe3c2' },
  { id: 'noise-shimmer', name: 'Noise Shimmer', colors: '#93c5fd,#c4b5fd,#f9a8d4' },
  { id: 'dot-grid-wave', name: 'Dot Grid Wave', colors: '#38bdf8,#818cf8' },
  { id: 'fluid-smoke', name: 'Fluid Smoke', colors: '#475569,#94a3b8' },
  { id: 'light-rays', name: 'Light Rays', colors: '#ffeec2,#fcbf49,#c97b2d' },
  { id: 'holo-foil', name: 'Holo Foil', colors: '#8ec9ff,#c5a8ff,#ffa8d2,#ffd9a8,#a8ffd0' },
  { id: 'halftone', name: 'Halftone', colors: '#312c8f,#e4572e' },
  { id: 'caustics', name: 'Caustics', colors: '#04313c,#0b5e6d,#16a8b8,#7fe9f0,#eafdff' },
  { id: 'aurora-flow', name: 'Aurora Flow', colors: '#17e8a8,#2fc3f2,#9a6cf8' },
  { id: 'silk-waves', name: 'Silk Waves', colors: '#94a3b8,#e2e8f0,#cbd5e1' },
  { id: 'liquid-metal', name: 'Liquid Metal', colors: '#0d1322,#5a6b8c,#dfe7f2' },
  { id: 'heatmap', name: 'Heatmap', colors: '#142269,#6f24a8,#dd3045,#f97e26,#fff3c4' },
  { id: 'liquid-glass', name: 'Liquid Glass', colors: '#2dd4bf,#6366f1,#ec4899,#f59e0b' },
  { id: 'mesh-gradient', name: 'Mesh Gradient', colors: '#15171c,#4576f0,#ff4fa8,#f4435e,#fb7a37' },
  { id: 'starfield', name: 'Starfield', colors: '#9db4ff,#e8efff,#ffffff,#ffd9a8' },
  { id: 'particle-drift', name: 'Bokeh Dust Drift', colors: '#84a9ff,#e9edff,#f5c98b' },
  { id: 'glow-orbs', name: 'Glow Orbs', colors: '#8b5cf6,#ec4899,#38bdf8' },
  { id: 'ascii', name: 'ASCII Plasma', colors: '#0e4a30,#2fd97c,#c9ffe0' },
  { id: 'blocky', name: 'Pixel Grid', colors: '#e9e3ff,#c4b3fe,#9a78fb,#6726f5' },
  { id: 'topo-lines', name: 'Topo Lines', colors: '#f1e7cf,#e6d2a8,#d4b384,#b98a5e' },
];

export const BACKGROUND_IDS = [DEFAULT_BACKGROUND, ...EFFECTS.map(({ id }) => id)];

export function readBackground() {
  const saved = readStorage(STORAGE_KEYS.background);
  return BACKGROUND_IDS.includes(saved) ? saved : DEFAULT_BACKGROUND;
}

export function saveBackground(id) {
  writeStorage(STORAGE_KEYS.background, id);
}

/** Runtime'ı sayfaya bir kez ekler; [data-aifx] elemanlarını kendisi izleyip çizer. */
export function loadEffectRuntime() {
  if (document.querySelector(`script[src="${RUNTIME_URL}"]`)) return;
  const script = document.createElement('script');
  script.src = RUNTIME_URL;
  script.async = true;
  script.onerror = () => script.remove(); // the next selection retries
  document.head.appendChild(script);
}
