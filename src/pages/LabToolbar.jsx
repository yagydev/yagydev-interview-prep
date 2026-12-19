import { useLayoutEffect, useRef } from 'react';
import { useOutletContext } from 'react-router-dom';
import { LangToggle } from '../labsI18n.jsx';

export function useLabLanguage() {
  return useOutletContext().hi;
}

export default function LabToolbar({ children }) {
  const { hi, setHi } = useOutletContext();
  const toolbar = useRef(null);
  useLayoutEffect(() => {
    // The site header can wrap onto multiple lines on narrow screens.
    const header = document.querySelector('header.top');
    const bar = toolbar.current;
    const root = bar.parentElement;
    const measure = () => {
      root.style.setProperty('--lab-header', (header?.offsetHeight ?? 0) + 'px');
      root.style.setProperty('--lab-bar', bar.offsetHeight + 'px');
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    if (header) observer.observe(header);
    observer.observe(bar);
    return () => observer.disconnect();
  }, []);
  return <div className="lab-toolbar" ref={toolbar}>
    <div className="crumb">{children}</div>
    <LangToggle hi={hi} setHi={setHi} />
  </div>;
}
