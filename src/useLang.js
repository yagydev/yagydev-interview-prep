import { useEffect, useState } from 'react';

// Shared English / Hinglish preference (same key as the Masterclass and the Interview bank).
const read = () => { try { return localStorage.getItem('mc-lang') || 'en'; } catch { return 'en'; } };
export function useLang() {
  const [lang, set] = useState(read);
  useEffect(() => {
    const f = () => set(read());
    window.addEventListener('mc-lang-change', f);
    return () => window.removeEventListener('mc-lang-change', f);
  }, []);
  const setLang = l => { try { localStorage.setItem('mc-lang', l); } catch {} set(l); window.dispatchEvent(new Event('mc-lang-change')); };
  return [lang, setLang];
}
