import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { copyFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { jsonDump } from './vite-plugin-json-dump.js';
import { githubContributions } from './vite-plugin-github-contributions.js';

// GitHub Pages statik host olduğu için SPA route'ları (/about, /blog/123 vb.)
// sunucu tarafında bulunamaz → 404 verir. Çözüm: build sonrası dist/404.html'i
// index.html kopyası yapmak. Pages 404'te bu dosyayı serve eder, React Router
// client-side route'u çözer.
function spaFallback() {
  return {
    name: 'spa-fallback-404',
    closeBundle() {
      const index = resolve('dist', 'index.html');
      const notFound = resolve('dist', '404.html');
      if (existsSync(index) && !existsSync(notFound)) {
        copyFileSync(index, notFound);
      }
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [
    tailwindcss(),
    react(),
    spaFallback(),
    jsonDump(),
    // Önek boş: .env'deki VITE_ olmayan GH_CONTRIBUTIONS_TOKEN da okunur (yalnızca Node'da kalır)
    githubContributions({
      token: loadEnv(mode, '.', '').GH_CONTRIBUTIONS_TOKEN,
      username: 'emre-tiryaki',
    }),
  ],
  base: '/',
  build: {
    // Küçük görselleri/ikonları base64 yapma (HTML/JS şişmesin), ayrı dosya olarak cache'lensin
    assetsInlineLimit: 2048,
    chunkSizeWarningLimit: 900,
  },
}));
