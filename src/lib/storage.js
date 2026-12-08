// localStorage throws SecurityError when the browser blocks site data; callers then just see "nothing stored".
export function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // blocked or full: the value lives for this page view only
  }
}
