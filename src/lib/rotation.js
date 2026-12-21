import { readStorage, writeStorage } from './storage';

/**
 * Havuzdan rastgele bir öğe seçer; bir önceki ziyarette seçilenle aynısı gelmez.
 * Son seçimin anahtarı hem sessionStorage hem localStorage'a yazılır.
 */
export function pickNonRepeating(pool, keyOf, storageKey) {
  const lastKey = readStorage(storageKey, { session: true }) || readStorage(storageKey);

  const validPool = pool.filter((item) => keyOf(item) !== lastKey);
  const candidates = validPool.length > 0 ? validPool : pool;
  const selected = candidates[Math.floor(Math.random() * candidates.length)];

  const newKey = keyOf(selected);
  writeStorage(storageKey, newKey, { session: true });
  writeStorage(storageKey, newKey);

  return selected;
}
