// Tarayıcı deposuna (localStorage / sessionStorage) erişimin tek noktası. Anahtarlar da burada tanımlıdır.
// localStorage throws SecurityError when the browser blocks site data; callers then just see "nothing stored".

export const STORAGE_KEYS = {
  language: 'language',
  background: 'portfolio-background',
  carouselIndex: 'portfolio-carousel-index',
  pwmTheme: 'pwm-theme',
  lastAscii: 'last_ascii_combination',
  lastHomeRole: 'last_home_role',
  lastPageTransition: 'last_page_transition', // session
  visited: 'portfolio-visited', // set once; returning visitors never notify again
  notificationsDisabled: 'portfolio-notifications-disabled',
  githubContributions: (user) => `gh_contributions_${user}`,
  guestbookMyComments: 'guestbook-my-comments',
  guestbookLastSubmit: 'guestbook-last-submit',
  guestbookApprovedCache: 'guestbook-approved-cache',
  guestbookPins: 'guestbook-card-positions',
  guestbookTranslate: 'guestbook-translate',
  guestbookTranslations: 'guestbook-translations',
};

const area = (session) => (session ? sessionStorage : localStorage);

export function readStorage(key, { session = false } = {}) {
  try {
    return area(session).getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(key, value, { session = false } = {}) {
  try {
    area(session).setItem(key, value);
  } catch {
    // blocked or full: the value lives for this page view only
  }
}

/** Bozuk ya da eksik kayıt `fallback` döner; şekli doğrulamak çağırana kalır. */
export function readJson(key, fallback, opts) {
  try {
    return JSON.parse(readStorage(key, opts)) ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeJson(key, value, opts) {
  writeStorage(key, JSON.stringify(value), opts);
}
