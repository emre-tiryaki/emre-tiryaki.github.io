/**
 * GitHub katkı verisi — GitHubActivity bileşeni ve arka plan ön yüklemesi
 * tarafından ORTAK kullanılır. Günlük localStorage önbelleği + eş zamanlı
 * isteklerde tek bir ağ çağrısı (paylaşılan promise) sağlar.
 */

export const GITHUB_USERNAME = 'emre-tiryaki';
const CACHE_KEY = `gh_contributions_${GITHUB_USERNAME}`;

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { date, data } = JSON.parse(raw);
    if (date !== todayStr()) return null;
    return data; // { weeks, total }
  } catch {
    return null;
  }
}

function writeCache(data) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ date: todayStr(), data }));
  } catch {
    /* quota / private mode — yoksay */
  }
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

  inflight = fetch('/json/github-contributions.json')
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    })
    .then((payload) => {
      writeCache(payload);
      return payload;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}
