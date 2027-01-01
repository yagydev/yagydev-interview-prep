import { TopicDiagram } from './TopicDiagram';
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
  const [playing, setPlaying] = useState<string | null>(null);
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
            onClick={() => {
              setPlaying(null);
              setActive(active === i ? null : i);
            }}
          >
            {label} · {sections.length - 1}
          </button>
        ))}
      </div>
      <div id="sim-guide-content" hidden={!guide}>
        {guide && (
          <article key={guide.label}>
            <ReactMarkdown>{guide.intro}</ReactMarkdown>
            <div className="sim-visual-grid">
              {guide.sections.map(({ heading, body }, i) =>
                heading === 'Interview drill' ? (
                  <details key={heading} className="sim-drill">
                    <summary>{heading}</summary>
                    <ReactMarkdown>{body}</ReactMarkdown>
                  </details>
                ) : (
                  <section className="sim-visual-card" key={heading}>
                    <h3>
                      {String(i + 1).padStart(2, '0')} · {heading}
                    </h3>
                    <TopicDiagram
                      name={heading}
                      playing={playing === heading}
                      setPlaying={setPlaying}
                    />
                    <details>
                      <summary aria-label={'Explanation for ' + heading}>Explanation</summary>
                      <ReactMarkdown>{body}</ReactMarkdown>
                    </details>
                  </section>
                ),
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setPlaying(null);
                setActive(null);
              }}
            >
              Close guide
            </button>
          </article>
        )}
      </div>
    </section>
  );
}
