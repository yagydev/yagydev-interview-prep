import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';

const AskPage = lazy(() => import('./ask/AskPage.tsx'));

const WIDTH_KEY = 'ask-drawer-width';
const DEFAULT_WIDTH = 590;
const MIN_WIDTH = 380;

function initialWidth() {
  try {
    const saved = Number(localStorage.getItem(WIDTH_KEY));
    if (Number.isFinite(saved) && saved >= MIN_WIDTH) return saved;
  } catch { /* Browser storage can be disabled. */ }
  return DEFAULT_WIDTH;
}

export default function AskDrawer({ onOpen }) {
  const drawer = useRef(null);
  const drag = useRef(null);
  const [preferred, setPreferred] = useState(initialWidth);
  const [viewport, setViewport] = useState(window.innerWidth);
  const max = Math.max(MIN_WIDTH, viewport - 40);
  const clamp = value => Math.max(MIN_WIDTH, Math.min(max, Math.round(value)));
  const width = clamp(preferred);
  const [visible, setVisible] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const dialog = drawer.current;
    return () => dialog?.close();
  }, []);

  useEffect(() => {
    if (!visible) return;
    const resize = () => setViewport(window.innerWidth);
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [visible]);

  function saveWidth(value) {
    setPreferred(value);
    try { localStorage.setItem(WIDTH_KEY, String(value)); } catch { /* Keep this session's width. */ }
  }

  function startResize(e) {
    if (e.button !== 0 || !e.isPrimary) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, x: e.clientX, width, previous: preferred };
  }

  function resize(e) {
    const start = drag.current;
    if (start?.id !== e.pointerId) return;
    const next = clamp(start.width + start.x - e.clientX);
    if (e.type === 'pointerup') {
      drag.current = null;
      if (next !== start.width) saveWidth(next);
      else setPreferred(start.previous);
    } else setPreferred(next);
  }

  function cancelResize() {
    if (drag.current) setPreferred(drag.current.previous);
    drag.current = null;
  }

  function resizeByKey(e) {
    const step = e.shiftKey ? 80 : 20;
    const sizes = { ArrowLeft: width + step, ArrowRight: width - step, Home: MIN_WIDTH, End: max };
    if (!Object.hasOwn(sizes, e.key)) return;
    e.preventDefault();
    saveWidth(clamp(sizes[e.key]));
  }

  function show() {
    setViewport(window.innerWidth);
    onOpen();
    drawer.current.showModal();
    setLoaded(true);
    setVisible(true);
  }

  return (
    <>
      <button type="button" className="ps-note ps-ask" aria-haspopup="dialog"
        aria-controls="ask-drawer" aria-expanded={visible} onClick={show}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
          <path d="M10 3c1 6 2 7 8 8-6 1-7 2-8 8-1-6-2-7-8-8 6-1 7-2 8-8Z" />
          <path d="M19 2v6m-3-3h6m-3 10v6m-3-3h6" />
        </svg>
        Ask AI
      </button>
      {createPortal(
        <dialog id="ask-drawer" ref={drawer} aria-labelledby="ask-drawer-label"
          style={{ '--ask-width': width + 'px' }}
          onClose={() => { cancelResize(); setVisible(false); }}
          onKeyDown={e => e.stopPropagation()}
          onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
          <div role="separator" className="ask-resize" tabIndex={0}
            aria-label="Resize Ask AI panel" aria-orientation="vertical"
            aria-valuemin={MIN_WIDTH} aria-valuemax={max} aria-valuenow={width}
            aria-valuetext={width + ' pixels'} aria-controls="ask-drawer-content"
            title="Drag to resize · Double-click to reset"
            onPointerDown={startResize} onPointerMove={resize} onPointerUp={resize}
            onLostPointerCapture={cancelResize} onPointerCancel={cancelResize}
            onKeyDown={resizeByKey} onDoubleClick={() => saveWidth(DEFAULT_WIDTH)} />
          <div className="ask-drawer-body" id="ask-drawer-content">
            <div className="ask-drawer-bar">
              <strong id="ask-drawer-label">Ask AI</strong>
              <Link to="/ask" onClick={() => drawer.current.close()}>Full page ↗</Link>
              <button type="button" aria-label="Close Ask AI" onClick={() => drawer.current.close()}>×</button>
            </div>
            <Suspense fallback={<p role="status">Loading Ask AI…</p>}>
              {loaded && <AskPage panel visible={visible} />}
            </Suspense>
          </div>
        </dialog>, document.body)}
    </>
  );
}
