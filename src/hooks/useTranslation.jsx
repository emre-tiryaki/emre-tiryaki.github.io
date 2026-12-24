import { useState, useCallback, useEffect } from 'react';
import { LangContext } from './translation';
import { readStorage, writeStorage, STORAGE_KEYS } from '../lib/storage';

/* Wrap your app with this provider once */
export function LangProvider({ children }) {
  // Only languages with a translation file are accepted; anything else falls back to TR
  const [lang, setLangState] = useState(() => {
    // ?lang=en|tr (e.g. from an English CV) wins and is saved like a click on the language button
    const fromUrl = new URLSearchParams(window.location.search).get('lang');
    if (fromUrl === 'en' || fromUrl === 'tr') {
      writeStorage(STORAGE_KEYS.language, fromUrl);
      return fromUrl;
    }
    return readStorage(STORAGE_KEYS.language) === 'en' ? 'en' : 'tr';
  });

  const setLanguage = useCallback((newLang) => {
    writeStorage(STORAGE_KEYS.language, newLang);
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
