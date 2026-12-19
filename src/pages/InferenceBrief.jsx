import { useState } from 'react';
import briefs from '../data/inferenceBriefs.json';
import { useHi } from '../labsI18n.jsx';

export function Decision({ id, index }) {
  const hi = useHi();
  const item = briefs[id].items[index];
  return (
    <span className="inf-decision" lang={hi ? 'hi-Latn' : 'en'}>
      <strong>{hi ? 'Kyun aur kaise?' : 'Why and how?'}</strong>
      <span className="inf-scene">{hi ? item.story.hi : item.story.en}</span>
      <span className="inf-lesson">{hi ? item.hi : item.en}</span>
    </span>
  );
}

export function ArchitectBrief({ id }) {
  const hi = useHi();
  const [index, select] = useState(0);
  const brief = briefs[id];
  const labels =
    id === 'attn'
      ? hi
        ? [
            'Dikkat kya hai?',
            'Attention kaise kaam karta hai?',
            'Isse kya faayda hai?',
          ]
        : [
            'What could go wrong?',
            'How does attention work?',
            'Why does it help?',
          ]
      : hi
        ? ['Dikkat kya hai?', 'Iska role', 'Yeh kyun chunein?']
        : ['Problem', 'Role', 'Why this choice?'];
  // Named concepts have their own selector. Other sections use the lab’s existing controls.
  return (
    <div className="il-card inf-brief" lang={hi ? 'hi-Latn' : 'en'}>
      <dl>
        {(hi ? brief.hi : brief.en).map((text, i) => (
          <div key={i}>
            <dt>{labels[i]}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
      {brief.items[0].name && (
        <>
          <div
            className="il-tabs"
            role="group"
            aria-label={hi ? 'Subtopic chunein' : 'Choose a subtopic'}
          >
            {brief.items.map(({ name }, i) => (
              <button
                type="button"
                key={name}
                aria-pressed={index === i}
                className={index === i ? 'on' : ''}
                onClick={() => select(i)}
              >
                {name}
              </button>
            ))}
          </div>
          <div aria-live="polite">
            <Decision id={id} index={index} />
          </div>
        </>
      )}
    </div>
  );
}
