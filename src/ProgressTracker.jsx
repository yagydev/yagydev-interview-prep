import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { leafOf, markPage } from './progress.js';

// Marks a page as visited after you have stayed on it for a few seconds, so quick clicks through the menu do not count.
export default function ProgressTracker() {
  const { pathname } = useLocation();
  useEffect(() => {
    const p = pathname.replace(/\/$/, '');
    if (!leafOf(p)) return;
    const t = window.setTimeout(() => markPage(p), 4000);
    return () => clearTimeout(t);
  }, [pathname]);
  return null;
}
