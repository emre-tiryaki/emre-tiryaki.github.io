import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { copyFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { jsonDump } from './vite-plugin-json-dump.js';
import { githubContributions } from './vite-plugin-github-contributions.js';
import siteConfig from './src/data/siteConfig.json';

// GitHub Pages statik host olduğu için SPA route'ları (/about, /blog/123 vb.)
// sunucu tarafında bulunamaz → 404 verir. Çözüm: build sonrası dist/404.html'i
// index.html kopyası yapmak. Pages 404'te bu dosyayı serve eder, React Router
// client-side route'u çözer.
const PAGE_ROUTES = ['about', 'skills', 'education', 'experience', 'projects', 'certifications', 'work-with-me'];
// /guestbook only exists when the flag is on; otherwise it must not answer 200 with the home page.
if (siteConfig.showGuestbook) PAGE_ROUTES.push('guestbook');

function spaFallback() {
  return {
    name: 'spa-fallback-404',
    closeBundle() {
      const index = resolve('dist', 'index.html');
      const notFound = resolve('dist', '404.html');
      if (!existsSync(index)) return;
      if (!existsSync(notFound)) copyFileSync(index, notFound);
      // Pages serves /about from about.html with HTTP 200; 404.html alone answers deep links with a 404 status.
      // Keep in sync with the routes in src/App.jsx (/admin and /json are left out on purpose).
      for (const route of PAGE_ROUTES) copyFileSync(index, resolve('dist', `${route}.html`));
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
