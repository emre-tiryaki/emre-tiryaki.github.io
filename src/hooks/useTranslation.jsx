import { useState, useCallback, useEffect } from 'react';
import { LangContext } from './translation';

/* Wrap your app with this provider once */
export function LangProvider({ children }) {
  const [lang, setLangState] = useState(
    () => localStorage.getItem('language') || 'tr'
  );

  const setLanguage = useCallback((newLang) => {
    localStorage.setItem('language', newLang);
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
