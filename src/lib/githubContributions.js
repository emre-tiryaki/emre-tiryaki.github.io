/**
 * GitHub katkı verisi — GitHubActivity bileşeni ve arka plan ön yüklemesi
 * tarafından ORTAK kullanılır. Günlük localStorage önbelleği + eş zamanlı
 * isteklerde tek bir ağ çağrısı (paylaşılan promise) sağlar.
 */

export const GITHUB_USERNAME = 'emre-tiryaki';
import { getJson } from './http';
import { readJson, writeJson, STORAGE_KEYS } from './storage';

const CACHE_KEY = STORAGE_KEYS.githubContributions(GITHUB_USERNAME);

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export function readCache() {
  const { date, data } = readJson(CACHE_KEY, {});
  return date === todayStr() ? data ?? null : null; // { weeks, total }
}

function writeCache(data) {
  writeJson(CACHE_KEY, { date: todayStr(), data });
}

let inflight = null;

/**
 * Önbellekten ya da build'de üretilen /json/github-contributions.json'dan
 * `{ weeks, total }` döner (tek istek). Token tarayıcıya hiç gelmez (#38).
 */
export function loadContributions() {
  const cached = readCache();
  if (cached) return Promise.resolve(cached);
  if (inflight) return inflight;

  inflight = getJson('/json/github-contributions.json')
    .then((payload) => {
      writeCache(payload);
      return payload;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}
