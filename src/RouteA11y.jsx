import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

// While a lazy page loads, React keeps the previous page mounted but hidden, so only visible elements count.
const visible = list => [...list].find(e => e.getClientRects().length > 0) || null;
const SITE = 'Interview Prep';
const DEFAULT_TITLE = 'Interview Prep · AI Architect & Solution Architect';

// On every page change: set a meaningful tab title from the page's own h1, make sure the page has one <main> landmark
// (with id="main" for the skip link), tell screen readers where they are, and move keyboard focus to the new content.
// Join the heading's parts with a space, so a number badge and a title do not run together ("1Day one").
const h1Text = h => [...h.childNodes].map(n => n.textContent).join(' ').replace(/\s+/g, ' ').replace(/\s+([,.:;?!])/g, '$1').trim();

export default function RouteA11y() {
  const { pathname, search } = useLocation();
  const [announce, setAnnounce] = useState('');
  const first = useRef(true);
  useEffect(() => {
    const initial = first.current; first.current = false;
    let tries = 0, timer = 0, recheck = 0, done = false;
    const run = () => {
      const h1 = visible(document.querySelectorAll('[data-route-root] h1'));
      const text = h1 && h1Text(h1);
      if (!text && tries++ < 30) { timer = window.setTimeout(run, 120); return; }
      done = true;
      const title = pathname === '/' ? DEFAULT_TITLE : (text ? text + ' · ' + SITE : DEFAULT_TITLE);
      document.title = title;
      const root = document.querySelector('[data-route-root]');
      if (!root) return;
      let main = visible(root.querySelectorAll('main')) || visible(root.querySelectorAll('[role=main]'));
      if (main) { root.removeAttribute('role'); if (root.id === 'main') root.removeAttribute('id'); root.removeAttribute('tabindex'); } else { main = root; main.setAttribute('role', 'main'); }
      main.id = 'main'; main.setAttribute('tabindex', '-1');
      if (!initial) { setAnnounce(title); try { main.focus({ preventScroll: true }); } catch { /* ignore */ } }
      // a second look: the error boundary or a slow page can swap the content right after the first pass
      recheck = window.setTimeout(() => { const h = visible(document.querySelectorAll('[data-route-root] h1')); const t = h && h1Text(h); if (t && pathname !== '/') document.title = t + ' · ' + SITE; }, 900);
    };
    run();
    return () => { clearTimeout(timer); clearTimeout(recheck); if (!done) done = true; };
  }, [pathname, search]);
  return <div className="sr-only" role="status" aria-live="polite">{announce}</div>;
}
