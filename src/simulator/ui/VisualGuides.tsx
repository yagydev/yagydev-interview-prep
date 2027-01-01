import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import inference from '../../data/kit/visual-1-inference.md?raw';
import frameworks from '../../data/kit/visual-2-frameworks.md?raw';
import caching from '../../data/kit/visual-3-caching.md?raw';
import { readGuide } from '../workflows/guide';

const guides = [
  { label: 'LLM inference', ...readGuide(inference) },
  { label: 'Agent frameworks', ...readGuide(frameworks) },
  { label: 'LLM caching', ...readGuide(caching) },
];

export function VisualGuides() {
  const [active, setActive] = useState<number | null>(null);
  const guide = active === null ? null : guides[active];
  return (
    <section className="sim-guides" aria-label="Visual guides">
      <div className="sim-bar">
        <strong>Visual guides</strong>
        {guides.map(({ label, sections }, i) => (
          <button
            key={label}
            type="button"
            aria-expanded={active === i}
            aria-controls="sim-guide-content"
            onClick={() => setActive(active === i ? null : i)}
          >
            {label} · {sections.length - 1}
          </button>
        ))}
      </div>
      <div id="sim-guide-content" hidden={!guide}>
        {guide && (
          <article key={guide.label}>
            <ReactMarkdown>{guide.intro}</ReactMarkdown>
            {guide.sections.map(({ heading, body }, i) => (
              <details key={heading} open={i === 0}>
                <summary>{heading}</summary>
                <ReactMarkdown>{body}</ReactMarkdown>
              </details>
            ))}
            <button type="button" onClick={() => setActive(null)}>Close guide</button>
          </article>
        )}
      </div>
    </section>
  );
}
