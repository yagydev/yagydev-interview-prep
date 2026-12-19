import { createContext, createElement, useCallback, useContext, useState } from 'react';

const Language = createContext(null);

function initialLanguage() {
  try {
    // Prefer the previous app-wide setting, then migrate section-only choices.
    for (const key of ['mc-lang', 'labs-lang', 'mcp-track-lang', 'ans-lang']) {
      const value = localStorage.getItem(key);
      if (value === 'hi' || value === 'en') return value;
    }
    if (JSON.parse(localStorage.getItem('architect-v1-language'))?.hinglish) return 'hi';
  } catch { /* Storage may be disabled. */ }
  return 'en';
}

export function LanguageProvider({ children }) {
  const [language, update] = useState(initialLanguage);
  const select = useCallback(value => {
    update(value);
    try { localStorage.setItem('mc-lang', value); } catch { /* Keep the in-memory selection. */ }
  }, []);
  return createElement(Language.Provider, { value: [language, select] }, children);
}

export const useLang = () => useContext(Language);
export const useHinglish = () => useLang()[0] === 'hi';
