// Ziyaret bildirimi: oturum başına bir kez Cloudflare Worker'a POST (yalnızca prod).
import { postJson } from './http';
import { readStorage, writeStorage, STORAGE_KEYS } from './storage';

const WORKER_URL = 'https://portfolio-visitor-notifier.tiryakiemre18.workers.dev';
const UNTRACKED_PATHS = ['/json', '/admin'];

export function notifyVisit(pathname) {
  if (!import.meta.env.PROD || UNTRACKED_PATHS.includes(pathname)) return;
  if (readStorage(STORAGE_KEYS.notificationsDisabled) === '1') return;
  if (readStorage(STORAGE_KEYS.visitNotified, { session: true })) return;
  writeStorage(STORAGE_KEYS.visitNotified, '1', { session: true });
  // Depo engelliyse işaret tutmaz: her sayfada bildirim gitmesin diye hiç gönderme
  if (readStorage(STORAGE_KEYS.visitNotified, { session: true }) !== '1') return;
  postJson(WORKER_URL, { path: pathname, referrer: document.referrer }).catch(() => {});
}
