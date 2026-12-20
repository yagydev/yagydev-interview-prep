import { ProblemReview } from './ProblemReview.jsx';
import { useState } from 'react';
import Calculator from './LessonCalculator.jsx';
import { Link } from 'react-router-dom';
import { Breadcrumb } from '../Breadcrumb.jsx';
import { useHinglish } from '../useLang.js';
import { ingestionParts } from '../data/knowledgeIngestion.js';
import { SectionLayout } from './LabsLayout.jsx';
import { navigation } from './Problem.jsx';
import { Sec } from './labKit.jsx';
import { Reading } from './LabReading.jsx';

import { chunks } from '../data/federatedMath.js';
import { daily, backfill, spend } from '../data/ingestionMath.js';
const tools = {
  23: [
    chunks,
    [
      ['Document tokens', 'Document ke tokens', 5000, 1000, 30000, 100],
      ['Chunk size', 'Chunk ka size', 500, 200, 1000, 50],
      ['Overlap', 'Repeat tokens', 100, 0, 300, 10],
    ],
    ['Chunks', 'Embedding tokens'],
  ],
  42: [
    daily,
    [
      ['Documents', 'Documents', 1000000, 100000, 10000000, 100000],
      ['Daily changes (%)', 'Roz badalne waali files (%)', 2, 0.5, 20, 0.5],
      [
        'Mean tokens per document',
        'Har document ke average tokens',
        2000,
        500,
        10000,
        100,
      ],
      ['Hours per day', 'Roz ke ghante', 10, 1, 24],
    ],
    ['Changed docs/day', 'Chunks/day', 'Embedding tokens/day', 'Tokens/min'],
  ],
  43: [
    backfill,
    [
      [
        'Embedding input (million tokens)',
        'Embedding input (million tokens)',
        2400,
        100,
        10000,
        100,
      ],
      [
        'Allocated tokens/min',
        'Har minute ka token quota',
        200000,
        100000,
        1000000,
        10000,
      ],
      ['Utilisation (%)', 'Quota ka use (%)', 70, 10, 100, 5],
      ['Hours per window', 'Har window ke ghante', 10, 1, 24],
    ],
    ['Effective tokens/min', 'Hours', 'Continuous days', 'Windows needed'],
  ],
  45: [
    spend,
    [
      [
        'Monthly documents',
        'Mahine ke documents',
        440000,
        20000,
        2000000,
        10000,
      ],
      ['OCR share (%)', 'OCR waali files (%)', 10, 0, 100],
      ['Pages per document', 'Har document ke pages', 5, 1, 30],
      ['OCR USD/page', 'OCR ka rate (USD/page)', 0.01, 0.001, 0.05, 0.001],
      [
        'Embedding USD/million tokens',
        'Embedding rate (USD/million tokens)',
        0.02,
        0.01,
        0.5,
        0.01,
      ],
    ],
    ['OCR USD', 'Embedding USD', 'Monthly subtotal USD'],
  ],
};
function Publication({ t }) {
  const [withdrawn, setWithdrawn] = useState(false);
  const [version, setVersion] = useState('processing');
  const published = version === 'published';
  return (
    <div className="il-card" data-exercise="16">
      <h3>
        {t(
          'Which circular can Meera cite?',
          'Meera kaunsa circular cite kar sakti hai?',
        )}
      </h3>
      <p>
        {t(
          'V12 is approved. V13 is a proposed correction. Change the publication state and the permission for V12 independently.',
          'V12 approved hai. V13 proposed correction hai. Publication aur V12 ki permission alag badal kar dekho.',
        )}
      </p>
      <label className="il-sl">
        V13
        <select value={version} onChange={(e) => setVersion(e.target.value)}>
          <option value="processing">
            {t('Processing', 'Process ho raha hai')}
          </option>
          <option value="failed">
            {t('Indexing failed', 'Indexing fail hui')}
          </option>
          <option value="published">
            {t('Approved and published', 'Approve aur publish hua')}
          </option>
        </select>
      </label>
      <label className="il-chk">
        <input
          type="checkbox"
          checked={withdrawn}
          onChange={() => setWithdrawn(!withdrawn)}
        />
        {t('Source withdrew V12', 'Source ne V12 waapas liya')}
      </label>
      <p aria-live="polite" className="il-note">
        {published
          ? t(
              'Serve V13. It passed the checks and superseded V12.',
              'V13 dikhao. Checks pass hue aur V12 ki jagah V13 active hai.',
            )
          : withdrawn
            ? t(
                'Block both versions. Withdrawal takes effect even while the replacement is unavailable.',
                'Dono versions roko. Replacement ready na ho tab bhi withdrawal turant laagu hai.',
              )
            : t(
                'Serve V12 while it remains current and authorised. V13 is unavailable.',
                'Jab tak V12 current aur allowed hai, wahi dikhao. V13 available nahi hai.',
              )}
      </p>
    </div>
  );
}

export default function KnowledgeIngestion() {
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
          <Link to="/">Home</Link> › <Link to="/problem">Problem</Link> › V5.06
          Knowledge ingestion
        </Breadcrumb>
        <header className="il-hero">
          <small>
            V5.06 · Enterprise AI Platform V5 ·{' '}
            <Link to="/problem/federated-rag">V5.05 Federated RAG</Link>
          </small>
          <h1 className="page">
            Enterprise Knowledge Ingestion and Document Lifecycle Architecture
          </h1>
          <p className="lead">
            {t(
              'Compliance withdraws a refund policy while the replacement is still being indexed. What should the banking assistant show Meera, and how can the team prove which version was available?',
              'Compliance ne refund policy waapas le li aur naya version abhi index ho raha hai. Banking assistant Meera ko kya dikhaaye aur team kaise verify kare ki us waqt kaunsa version available tha?',
            )}
          </p>
          <p className="il-mute">
            {t(
              'Proposed design for review. Capacity, cost and recovery targets are illustrative. The code examples have not been production tested.',
              'Yeh proposed design hai. Capacity, cost aur recovery targets examples hain. Code production mein test nahi hua hai.',
            )}
          </p>
          <nav className="il-toc" aria-label="V5.06">
            {ingestionParts.map((part) => (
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
        {ingestionParts.map((part) => (
          <div key={part.name}>
            <h2>Part {part.name}</h2>
            {part.topics.map(({ id, n, title, body, story }) => (
              <Sec key={id} id={id} n={n} title={title}>
                <ProblemReview id={id} hi={hi} />
                <p className="il-story" lang={hi ? 'hi-Latn' : 'en'}>
                  {t(...story)}
                </p>
                {n === 16 && <Publication t={t} />}
                {tools[n] && (
                  <Calculator
                    n={n}
                    t={t}
                    exercise={tools[n]}
                    overlap={n === 23}
                  />
                )}

                <Reading body={body} lab={id} hi={hi} />
              </Sec>
            ))}
          </div>
        ))}
      </div>
    </SectionLayout>
  );
}
