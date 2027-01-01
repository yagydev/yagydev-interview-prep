import { slug } from '../slug.js';
import './visualIndex.css';

export default function VisualIndex({ md }) {
  const flows = [...md.matchAll(/^### (?!Interview drill$)(.+)\n\n\*\*(.+?)\*\*$/gm)];
  return <nav className="visual-index" aria-label="Explore the workflows">
    {flows.map(([, title, flow], i) =>
      <a key={title} href={'#' + slug(title)}>
        <strong><small>{String(i+1).padStart(2,'0')}</small>{title}</strong>
        <span>{flow.split(' → ').map((step,j) =>
          <span key={j}>{j > 0 && <i aria-hidden="true">→</i>}{step}</span>)}</span>
      </a>)}
    <a href="#interview-drill"><strong>Interview drill ↓</strong>Practise your decision out loud</a>
  </nav>;
}
