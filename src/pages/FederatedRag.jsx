import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Breadcrumb } from '../Breadcrumb.jsx';
import { useHinglish } from '../useLang.js';
import { federatedParts } from '../data/federatedRag.js';
import { SectionLayout } from './LabsLayout.jsx';
import { navigation } from './Problem.jsx';
import { Sec, fmt } from './labKit.jsx';
import { Reading } from './LabReading.jsx';

import {
  chunks,
  fusion,
  capacity,
  storage,
  cost,
} from '../data/federatedMath.js';
const rounds = ['Rounds per request', 'Har request ke rounds', 1.5, 1, 5, 0.1];
const bases = [
  'Knowledge bases per round',
  'Har round ke knowledge bases',
  1.4,
  1,
  6,
  0.1,
];
const tools = {
  16: [
    chunks,
    [
      ['Document tokens', 'Document ke tokens', 5000, 1000, 20000, 100],
      ['Chunk size', 'Chunk ka size', 500, 200, 1000, 50],
      ['Overlap', 'Repeat tokens', 100, 0, 300, 10],
    ],
    ['Chunks', 'Embedding tokens'],
  ],
  22: [
    fusion,
    [['Rank constant k', 'Rank constant k', 60, 1, 100]],
    ['A · 1 + 3', 'B · 3 + 1', 'C · 2 / —', 'D · — / 2'],
  ],
  40: [
    capacity,
    [
      ['Registered users', 'Registered users', 100000, 10000, 1000000, 10000],
      ['RAG share (%)', 'RAG ka hissa (%)', 70, 10, 100],
      rounds,
      bases,
      ['Pairs per round', 'Har round ke pairs', 20, 5, 100],
    ],
    ['Peak AI RPS', 'Rounds/s', 'Hybrid subqueries/s', 'Reranked pairs/s'],
  ],
  41: [
    storage,
    [
      ['Documents', 'Documents', 1000000, 100000, 10000000, 100000],
      ['Chunks per document', 'Har document ke chunks', 5, 1, 25],
      ['Dimensions', 'Dimensions', 768, [384, 768, 1024, 1536]],
      ['Copies including primary', 'Primary samet copies', 2, 1, 4],
      ['Sizing factor', 'Sizing factor', 2, 1, 4, 0.1],
    ],
    ['Vectors', 'Raw GB', 'Index GB'],
  ],
  43: [
    cost,
    [
      [
        'Monthly RAG requests',
        'Mahine ki RAG requests',
        4620000,
        100000,
        10000000,
        10000,
      ],
      rounds,
      bases,
      [
        'USD per search',
        'Har search ka USD rate',
        0.001,
        0.0001,
        0.005,
        0.0001,
      ],
      [
        'USD per reranked pair',
        'Har pair ka USD rate',
        0.00002,
        0.000005,
        0.0001,
        0.000005,
      ],
    ],
    ['Search USD', 'Rerank USD', 'Embedding USD', 'Total USD / month'],
  ],
};
function Calculator({ n, t }) {
  const [calc, inputs, outputs] = tools[n];
  const defaults = inputs.map((x) => x[2]);
  const [values, set] = useState(defaults);
  const change = (i, value) => {
    const next = values.slice();
    next[i] = value;
    if (n === 16) next[2] = Math.min(next[2], next[1] - 50);
    set(next);
  };
  return (
    <div className="il-card" data-exercise={n}>
      {inputs.map(([en, hi, , min, max, step = 1], i) => (
        <label key={en} className="il-sl">
          <span>
            {t(en, hi)} · <b>{fmt(values[i], 6)}</b>
          </span>
          {Array.isArray(min) ? (
            <select
              value={values[i]}
              onChange={(e) => change(i, +e.target.value)}
            >
              {min.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          ) : (
            <input
              type="range"
              min={min}
              max={n === 16 && i === 2 ? Math.min(max, values[1] - 50) : max}
              step={step}
              value={values[i]}
              onChange={(e) => change(i, +e.target.value)}
            />
          )}
        </label>
      ))}
      <div className="il-kpis" aria-live="polite">
        {calc(values).map((v, i) => (
          <div key={i}>
            <b>{fmt(v, n === 22 ? 5 : 2)}</b>
            <small>{outputs[i]}</small>
          </div>
        ))}
      </div>
      <button type="button" className="ghost" onClick={() => set(defaults)}>
        {t('Reset example', 'Phir se shuru karo')}
      </button>
    </div>
  );
}

export default function FederatedRag() {
  const hi = useHinglish(),
    t = (en, h) => (hi ? h : en);
  return (
    <SectionLayout
      groups={navigation[hi ? 'hi' : 'en']}
      storageKey="problem-side"
      title="Problem"
      picker={t('Choose a chapter', 'Chapter chunein')}
      sectionPicker={t('Choose a section', 'Section chunein')}
    >
      <div className="wrap il" style={{ overflowWrap: 'anywhere' }}>
        <Breadcrumb>
          <Link to="/">Home</Link> › <Link to="/problem">Problem</Link> › V5.05
          Federated RAG
        </Breadcrumb>
        <header className="il-hero">
          <small>
            V5.05 · Enterprise AI Platform V5 ·{' '}
            <Link to="/problem/gateway-routing">V5.04 Gateway routing</Link>
          </small>
          <h1 className="page">Enterprise Federated RAG Architecture</h1>
          <p className="lead">
            {t(
              'Five departments share one banking assistant. How can it find a current policy across six knowledge bases while protecting private case files?',
              'Paanch departments ek banking assistant use karte hain. Private case files ko protect karte hue chhe knowledge bases se sahi policy kaise dhoondhein?',
            )}
          </p>
          <p className="il-mute">
            {t(
              'Proposed design for review. Capacity, cost and recovery targets are illustrative. The code examples have not been production tested.',
              'Yeh proposed design hai. Capacity, cost aur recovery targets examples hain. Code production mein test nahi hua hai.',
            )}
          </p>
          <nav className="il-toc" aria-label="V5.05">
            {federatedParts.map((part) => (
              <button
                key={part.name}
                type="button"
                onClick={() =>
                  document.getElementById(part.topics[0].id)?.scrollIntoView()
                }
              >
                {part.name}
              </button>
            ))}
          </nav>
        </header>
        {federatedParts.map((part) => (
          <div key={part.name}>
            <h2>Part {part.name}</h2>
            {part.topics.map(({ id, n, title, body, story }) => (
              <Sec key={id} id={id} n={n} title={title}>
                <p className="il-story" lang={hi ? 'hi-Latn' : 'en'}>
                  {t(...story)}
                </p>
                {tools[n] && <Calculator n={n} t={t} />}

                <Reading body={body} lab={id} hi={hi} />
              </Sec>
            ))}
          </div>
        ))}
      </div>
    </SectionLayout>
  );
}
