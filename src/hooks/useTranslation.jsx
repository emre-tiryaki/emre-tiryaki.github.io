import { useState, useCallback, useEffect } from 'react';
import { LangContext } from './translation';

/* Wrap your app with this provider once */
export function LangProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      // Only accept languages that have a translation file; anything else falls back to TR
      return localStorage.getItem('language') === 'en' ? 'en' : 'tr';
    } catch {
      return 'tr'; // storage blocked (e.g. site data disabled): reading it throws SecurityError
    }
  });

  const setLanguage = useCallback((newLang) => {
    try {
      localStorage.setItem('language', newLang);
    } catch {
      // storage blocked: the choice lasts for this page view only
    }
    setLangState(newLang);
  }, []);

  // Keep <html lang> in sync so screen readers and the browser use the right language
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <LangContext.Provider value={{ lang, setLanguage }}>
      {children}
    </LangContext.Provider>
  );
}
