import { useCallback, useState } from 'react';
import { readStorage, writeStorage, STORAGE_KEYS } from '../../lib/storage';

function getInitialTheme() {
  const saved = readStorage(STORAGE_KEYS.pwmTheme);
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

// Theme for the /work-with-me page only (separate from the main site's look).
export function usePwmTheme() {
  const [theme, setTheme] = useState(getInitialTheme);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      writeStorage(STORAGE_KEYS.pwmTheme, next);
      return next;
    });
  }, []);

  return { theme, toggleTheme };
}
