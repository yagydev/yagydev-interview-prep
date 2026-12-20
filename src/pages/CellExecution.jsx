import { ProblemReview } from './ProblemReview.jsx';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Breadcrumb } from '../Breadcrumb.jsx';
import { useHinglish } from '../useLang.js';
import { cellParts } from '../data/cellExecution.js';
import { SectionLayout } from './LabsLayout.jsx';
import { navigation } from './Problem.jsx';
import { Sec, Slider, fmt } from './labKit.jsx';
import { Reading } from './LabReading.jsx';

function Outage({ t }) {
  const [weights, setWeights] = useState([30, 20, 50]);
  const [down, setDown] = useState([false, false, true, false]);
  const lost = down[3]
    ? 100
    : (100 * weights.reduce((a, w, i) => a + (down[i] ? w : 0), 0)) /
      weights.reduce((a, b) => a + b);
  return (
    <div className="il-card" data-case="outage">
      <h3>
        {t(
          'Which requests stop when a cell fails?',
          'Cell fail ho toh kaunsi requests rukengi?',
        )}
      </h3>
      {weights.map((w, i) => (
        <Slider
          key={i}
          label={t('Traffic weight', 'Traffic ka weight') + ' · ' + 'ABC'[i]}
          v={w}
          min={1}
          max={100}
          set={(v) => setWeights(weights.map((x, j) => (i === j ? v : x)))}
        />
      ))}
      <fieldset>
        <legend>{t('Simulate an outage', 'Failure chuno')}</legend>
        {[
          'Cell A',
          'Cell B',
          'Cell C',
          t('Shared entry point', 'Sabhi cells ka common entry point'),
        ].map((name, i) => (
          <label className="il-chk" key={name}>
            <input
              type="checkbox"
              checked={down[i]}
              onChange={() => setDown(down.map((x, j) => (i === j ? !x : x)))}
            />
            {name}
          </label>
        ))}
      </fieldset>
      <p aria-live="polite">
        {t('Affected', 'Asar hua')} <b>{fmt(lost)}%</b> ·{' '}
        {t('Unaffected', 'Bachi requests')} <b>{fmt(100 - lost)}%</b>
      </p>
    </div>
  );
}
function Capacity({ t }) {
  const [values, set] = useState([21, 8, 25, 70, 3]);
  const [rate, duration, c, u, z] = values;
  const min = Math.ceil((rate * duration) / ((c * u) / 100)),
    per = Math.ceil(min / (z - 1));
  return (
    <div className="il-card" data-case="capacity">
      <h3>
        {t('Plan for one unavailable zone', 'Ek zone band hone ki planning')}
      </h3>
      {[
        [t('Peak requests/s', 'Peak par requests/s'), 1, 200, 0.5],
        [t('Mean duration', 'Average samay'), 1, 60, 1, 's'],
        [
          t('Concurrent requests per pod', 'Ek pod par concurrent requests'),
          1,
          100,
        ],
        [t('Target utilisation', 'Target utilisation'), 10, 100, 5, '%'],
        [t('Zones', 'Zones ki ginti'), 2, 3],
      ].map(([label, lo, max, step, unit], i) => (
        <Slider
          key={i}
          label={label}
          min={lo}
          max={max}
          step={step}
          unit={unit}
          v={values[i]}
          set={(v) => set(values.map((x, j) => (i === j ? v : x)))}
        />
      ))}
      <div className="il-kpis" aria-live="polite">
        {[
          [rate * duration, t('In flight', 'Active requests')],
          [min, 'Minimum pods'],
          [per * z, 'Warm pods'],
          [per * (z - 1), t('Pods after outage', 'Failure ke baad pods')],
        ].map(([n, l]) => (
          <div key={l}>
            <b>{fmt(n)}</b>
            <small>{l}</small>
          </div>
        ))}
      </div>
    </div>
  );
}
export default function CellExecution() {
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
          <Link to="/">Home</Link> › <Link to="/problem">Problem</Link> › V5.03
          Cell execution
        </Breadcrumb>
        <header className="il-hero">
          <small>
            V5.03 · Enterprise AI Platform V5 ·{' '}
            <Link to="/problem/control-plane">V5.02 Control plane</Link>
          </small>
          <h1 className="page">Enterprise Cell-Based Execution Architecture</h1>
          <p className="lead">
            {t(
              'A feedback batch consumes the bank’s compute budget just as a fraud investigator needs an urgent answer. How can five departments share one assistant without sharing every failure?',
              'Feedback batch ne compute budget bhar diya aur fraud investigator ko turant jawab chahiye. Paanch departments ek assistant kaise use karein taaki ek team ka failure sabko na roke?',
            )}
          </p>
          <p className="il-mute">
            {t(
              'Proposed design for review. Capacity, cost and recovery targets are illustrative. The code examples have not been production tested.',
              'Yeh proposed design hai. Capacity, cost aur recovery targets examples hain. Code production mein test nahi hua hai.',
            )}
          </p>
          <nav className="il-toc" aria-label="V5.03">
            {cellParts.map((part) => (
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
        {cellParts.map((part) => (
          <div key={part.name}>
            <h2>Part {part.name}</h2>
            {part.topics.map(({ id, n, title, body, story }) => (
              <Sec key={id} id={id} n={n} title={title}>
                <ProblemReview id={id} hi={hi} />
                <p className="il-story" lang={hi ? 'hi-Latn' : 'en'}>
                  {t(...story)}
                </p>
                {n === 9 && <Outage t={t} />}
                {n === 29 && <Capacity t={t} />}
                <Reading body={body} lab={id} hi={hi} />
              </Sec>
            ))}
          </div>
        ))}
      </div>
    </SectionLayout>
  );
}
