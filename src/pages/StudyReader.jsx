import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { StudyRoutes } from '../App.jsx';
import { LanguageProvider } from '../useLang.js';

function ReaderPage({ close }) {
  const { pathname, hash } = useLocation();
  const content = useRef(null);
  useEffect(() => {
    const page = content.current;
    page.scrollTop = 0;
    if (!hash) return;
    const jump = () => {
      const anchor = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (!anchor || !page.contains(anchor)) return false;
      anchor.scrollIntoView();
      return true;
    };
    if (jump()) return;
    const observer = new MutationObserver(() => { if (jump()) observer.disconnect(); });
    observer.observe(page, {subtree:true, childList:true});
    return () => observer.disconnect();
  }, [pathname, hash]);
  return <div className="study-content" ref={content}>
    <StudyRoutes onReturn={close}/>
  </div>;
}

export default function StudyReader({ source, onClose }) {
  const dialog = useRef(null);
  const host = useRef(null);
  useEffect(() => {
    const modal = dialog.current;
    modal.showModal();
    // A separate root keeps the resource router independent of BrowserRouter.
    // The lesson stays mounted, including any answer in progress.
    const container = document.createElement('div');
    container.className = 'study-host';
    host.current.append(container);
    const root = createRoot(container);
    root.render(<LanguageProvider>
      <MemoryRouter initialEntries={[source]}>
        <ReaderPage close={() => modal.close()}/>
      </MemoryRouter>
    </LanguageProvider>);
    return () => {
      container.remove();
      queueMicrotask(() => root.unmount());
    };
  }, [source]);
  return createPortal(<dialog ref={dialog} aria-label="Study resource" className="study-reader" onClose={onClose}>
    <form method="dialog"><button>← Return to lesson</button></form>
    <div className="study-mount" ref={host}/>
  </dialog>, document.body);
}
