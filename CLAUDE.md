# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Personal portfolio SPA (React 19 + Vite 8 + TailwindCSS 4), deployed to GitHub Pages at https://emre-tiryaki.github.io. Code comments and README are largely in Turkish.

## Commands

```bash
npm run dev       # Vite dev server
npm run build     # production build to dist/ (also emits 404.html + dist/json/*)
npm run preview   # serve the built dist/
npm run lint      # ESLint 9 flat config (eslint.config.js)
```

There is no test suite. `main` is protected: every change goes through a PR, and merge is blocked until CI (`.github/workflows/ci.yml`: Lint, Build; plus Dependency review and CodeQL) passes. Run `npm run lint && npm run build` locally before pushing; fix failing checks instead of bypassing them. Deployment is automatic: pushing to `main` runs `.github/workflows/deploy.yml` (Node 22, `npm run build`, upload `dist/` to Pages). Build-time env vars come from repo secrets; see `.env.example` (`GH_CONTRIBUTIONS_TOKEN` for the GitHub heatmap, build-time only, `VITE_FIREBASE_*` used only by the guestbook, `VITE_RECAPTCHA_ENTERPRISE_SITE_KEY` enables Firebase App Check in `src/lib/firebase.js`).

## Architecture

**Content is data-driven.** Nearly all portfolio content lives in `src/data/*.json` (experience, projects, skills, education, certifications, siteConfig). Pages import the JSON and map it onto card components; adding an experience or project normally means editing JSON, not JSX. The exception is the `/work-with-me` landing page, whose content lives in `src/data/professional.js` (`WORK_WITH_ME_DATA.tr` / `.en`).

**i18n (TR default, EN).** `LangProvider` (`src/hooks/useTranslation.jsx`) wraps the app in `main.jsx` and persists the choice in `localStorage['language']`. Components call `useTranslation()` from `src/hooks/translation.js`, which returns:
- `t('a.b.c', params)` — UI strings from `src/i18n/{tr,en}.json`, with `{name}` interpolation; returns the key path if missing. Add new keys to **both** files.
- `tData(field)` — localizes data fields that are either a plain string or `{ tr, en }` objects (the convention throughout `src/data/*.json`; falls back to `tr`).

**Routing / layout (`src/App.jsx`).** `BrowserRouter` with framer-motion `AnimatePresence` page transitions (each route wrapped in `PageTransition`). The normal shell is `StarfieldBackground` (react-three-fiber) + `Navbar` + a scrolling `<main>` that also mounts `VisitorTracker`. `/work-with-me` is special-cased in `AppContent` and rendered standalone (no starfield/navbar) with its own stylesheet `src/styles/professional.css`. New routes go in `AnimatedRoutes`.

**Backgrounds.** `BackgroundSwitcher` (bottom right) picks the page background, saved in `localStorage['portfolio-background']`. The default is `StarfieldBackground`; the others are 2D canvas scenes in `src/lib/backgroundScenes.js`, drawn by `CanvasBackground`. To add one: a scene function there, its id in `src/lib/backgrounds.js`, and its name under `background.<id>` in both i18n files.

**GitHub Pages SPA fallback.** `vite.config.js` has a `spaFallback` plugin that copies `dist/index.html` to `dist/404.html` so deep links resolve client-side. It also writes `dist/<route>.html` for each `PAGE_ROUTES` entry with that page's own title, description, `og:*` and canonical tags (Turkish, from `tr.json` / `professional.js`), because link-preview crawlers do not run JS.

**JSON "endpoints".** Two mechanisms expose raw data:
- `vite-plugin-json-dump.js` (build only) emits every `src/data/*.json` to `dist/json/<file>.json` plus an aggregated `dist/json/all.json`.
- The `/json` route (`JsonEndpointPage`) bundles the data client-side and renders it as raw JSON. It is public (no token: a static site cannot keep a secret), so never put private data in `src/data/`. It is excluded from visitor tracking.

**Theme tokens.** `src/theme/theme.js` is the single source of truth for colors, glows, and per-type configs (`THEME_COLORS`, `PROJECT_CATEGORY_CONFIG`, `getExperienceTypeConfig`). Components should import from `src/theme` rather than hardcode `rgba`/hex. `src/index.css`'s `@theme {}` block holds only font variables (no colour tokens), so colours are changed in `theme.js` alone.

**Gestures & accessibility.** `src/lib/gesture.js` holds `project` (momentum landing point) and `releaseVelocity`, used by the photo carousel and the `MobileSheet` edge-swipe; guestbook tiles rubber-band at the stage edges (`CommentTile.jsx`). Because components style inline, accessibility media queries in `index.css` target marker classes with `!important`: `.translucent` / `.scrim` become opaque under `prefers-reduced-transparency`, `.hc-surface` gets defined borders under `prefers-contrast: more`. Tag new blurred surfaces and cards with these classes. Reduced motion is handled by `MotionConfig reducedMotion="user"` plus explicit checks in `TypewriterText` and `StarfieldBackground`.

**Asset registry.** `src/lib/media.js` centralizes asset URLs (`new URL(..., import.meta.url)` / `import.meta.glob`) and the Devicon CDN base. Data files refer to icons by key: `custom:*` keys in skills/education JSON map to local assets here, other keys fall back to `${DEVICON_BASE}${icon}.svg`. Certification logos resolve via `authorityKey`. Register new local icons/logos in this file instead of importing them in components.

**Storage & network: one place each.** Every browser-storage access goes through `src/lib/storage.js` (`readStorage`/`writeStorage`, `readJson`/`writeJson`, `{ session: true }` for sessionStorage; errors from blocked/full storage are swallowed there). All storage keys are listed in its `STORAGE_KEYS`. Every client-side `fetch` goes through `src/lib/http.js` (`getJson`, `getBlob`, `postJson`; non-2xx throws). Components never call `fetch`/`localStorage` directly: logic lives in `src/lib/*` (e.g. visit notification in `src/lib/visitor.js`) and the UI calls it.

**External services (client-side).**
- `VisitorTracker` (logic in `src/lib/visitor.js`) POSTs once per browser, on the first visit only (prod only, `localStorage['portfolio-visited']`) to a Cloudflare Worker (`portfolio-visitor-notifier...workers.dev`); disabled when `localStorage['portfolio-notifications-disabled'] === '1'`.
- `GitHubActivity` reads `/json/github-contributions.json`, which `vite-plugin-github-contributions.js` fetches from the GitHub GraphQL API at build/dev time with `GH_CONTRIBUTIONS_TOKEN` (no `VITE_` prefix, so the token never reaches the bundle). `deploy.yml` rebuilds daily to keep it fresh. Caches daily in localStorage; shows a fallback when the file is missing (no token).
- `src/lib/commentTranslate.js` translates guestbook comments into the site language (source auto-detected; keyless Google Translate `gtx` endpoint with MyMemory fallback). One request per comment, a few in parallel; results are cached in `localStorage['guestbook-translations']` keyed `id|targetLang` (capped at 300 entries).

**Guestbook (`/guestbook`, Firebase Firestore).** Visitors post comments that stay hidden until the owner sets `approved=true` in the Firebase Console. `src/lib/firebase.js` initializes Firestore (`db = null` when env is missing); `src/lib/guestbook.js` holds reads/writes, avatar resizing (canvas → 96px WebP data URL) and the localStorage "pending" list (`guestbook-my-comments`). Optional emails go to the write-only `guestbookPrivate` collection. Security lives in `firestore.rules` + `firestore.indexes.json` (deploy manually: `npx firebase-tools deploy --only firestore`; nothing deploys them automatically). The Firebase SDK loads only with the guestbook page chunk (excluded from idle prefetch in `App.jsx`). Fallback avatars: `src/assets/comment_pfps/`, exposed as `COMMENT_FALLBACK_AVATARS` in `media.js`. Toggle with `siteConfig.showGuestbook`.

`siteConfig.json` holds global feature flags (e.g. `showHireMeCard`, `showGuestbook`).

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- When graphify-out/graph.json exists, run `graphify query "<question>"` before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. Read raw files only for lines the graph or an earlier read already located. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.
