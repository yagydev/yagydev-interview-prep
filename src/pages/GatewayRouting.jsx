import { ProblemReview } from './ProblemReview.jsx';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Breadcrumb } from '../Breadcrumb.jsx';
import { useHinglish } from '../useLang.js';
import { gatewayParts } from '../data/gatewayRouting.js';
import { SectionLayout } from './LabsLayout.jsx';
import { navigation } from './Problem.jsx';
import { Sec, Slider, fmt } from './labKit.jsx';
import { Reading } from './LabReading.jsx';

import {
  credits,
  pods,
  savings,
  route,
  strategies,
} from '../data/gatewayMath.js';

const exercises = {
  11: {
    calc: credits,
    inputs: [
      ['Bucket capacity', 'Bucket capacity', 20, 5, 100],
      ['Credits per second', 'Har second credits', 5, 1, 50],
      ['Initial credits', 'Shuru ke credits', 0, 0, 100],
      ['Elapsed seconds', 'Beete seconds', 2, 0, 20],
      ['Requests', 'Requests', 15, 1, 100],
    ],
    outputs: [
      ['Available', 'Available'],
      ['Accepted', 'Manzoor'],
      ['Denied', 'Roki gayi'],
      ['Remaining', 'Bache credits'],
    ],
  },
  30: {
    calc: pods,
    inputs: [
      ['Streams per second', 'Har second streams', 42, 5, 500],
      ['Mean lifetime (s)', 'Average duration (s)', 10, 1, 60],
      ['Streams per pod', 'Ek pod ki streams', 200, 50, 1000],
      ['Target utilisation (%)', 'Target utilisation (%)', 70, 40, 90],
    ],
    outputs: [
      ['Active streams', 'Active streams'],
      ['Base pods', 'Minimum pods'],
      ['Warm pods across three zones', 'Teen zones ke warm pods'],
      ['Surviving pods', 'Bache pods'],
    ],
  },
  31: {
    calc: savings,
    inputs: [
      ['Monthly requests', 'Mahine ki requests', 6600000, 0, 20000000, 100000],
      ['Eligible share (%)', 'Eligible hissa (%)', 20, 0, 100],
      [
        'Avoided cost (US cents/request)',
        'Bacha kharcha (US cents/request)',
        2,
        0,
        20,
        0.1,
      ],
    ],
    outputs: [
      ['Eligible requests', 'Eligible requests'],
      ['Gross monthly savings (USD)', 'Mahine ki gross savings (USD)'],
    ],
  },
};
function Calculator({ n, t }) {
  const { inputs, outputs, calc } = exercises[n];
  const defaults = inputs.map((x) => x[2]);
  const [values, set] = useState(defaults);
  function change(i, v) {
    const next = [...values];
    next[i] = v;
    if (n === 11) next[2] = Math.min(next[0], next[2]);
    set(next);
  }
  return (
    <div className="il-card" data-exercise={n}>
      {inputs.map(([en, hi, , min, max, step], i) => (
        <Slider
          key={en}
          label={t(en, hi)}
          v={values[i]}
          min={min}
          max={n === 11 && i === 2 ? values[0] : max}
          step={step}
          set={(v) => change(i, v)}
        />
      ))}
      <div className="il-kpis" aria-live="polite">
        {calc(values).map((v, i) => (
          <div key={i}>
            <b>{fmt(v)}</b>
            <small>{t(...outputs[i])}</small>
          </div>
        ))}
      </div>
      <button type="button" className="ghost" onClick={() => set(defaults)}>
        {t('Reset example', 'Phir se shuru karo')}
      </button>
    </div>
  );
}
function Routing({ t }) {
  const [domain, d] = useState(0),
    [intent, i] = useState(0),
    [allowed, a] = useState(true),
    [healthy, h] = useState(true);
  const [result, en, hi] = route(domain, intent, allowed, healthy);
  return (
    <div className="il-card" data-exercise="15">
      <label className="il-sl">
        {t('Department', 'Department')}
        <select
          value={domain}
          onChange={(e) => {
            d(+e.target.value);
            i(+e.target.value);
          }}
        >
          {strategies.map(([name], j) => (
            <option value={j} key={name}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <label className="il-sl">
        {t('Requested action', 'Kya karna hai?')}
        <select value={intent} onChange={(e) => i(+e.target.value)}>
          {strategies.map(([name, x, y], j) => (
            <option value={j} key={name}>
              {t(x, y)}
            </option>
          ))}
        </select>
      </label>
      <label className="il-chk">
        <input type="checkbox" checked={allowed} onChange={() => a(!allowed)} />
        {t('Authorised for this domain', 'Domain ki permission hai')}
      </label>
      <label className="il-chk">
        <input type="checkbox" checked={healthy} onChange={() => h(!healthy)} />
        {t('Healthy capacity available', 'Healthy capacity hai')}
      </label>
      <p className="il-note" aria-live="polite">
        <b>{result}</b> · {t(en, hi)}
      </p>
    </div>
  );
}

export default function GatewayRouting() {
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
          <Link to="/">Home</Link> › <Link to="/problem">Problem</Link> › V5.04
          Gateway routing
        </Breadcrumb>
        <header className="il-hero">
          <small>
            V5.04 · Enterprise AI Platform V5 ·{' '}
            <Link to="/problem/cell-execution">V5.03 Execution cells</Link>
          </small>
          <h1 className="page">
            Enterprise API Gateway, BFF and Intelligent Request Routing
            Architecture
          </h1>
          <p className="lead">
            {t(
              'Meera asks for a complaint status. A moment later she asks for a refund. How does the same portal return a verified fact immediately and hold a financial action for approval?',
              'Meera pehle complaint ka status poochti hai, phir refund maangti hai. Wahi portal verified status turant kaise dikhaaye aur refund ko approval tak kaise roke?',
            )}
          </p>
          <p className="il-mute">
            {t(
              'Proposed design for review. Capacity, cost and recovery targets are illustrative. The code examples have not been production tested.',
              'Yeh proposed design hai. Capacity, cost aur recovery targets examples hain. Code production mein test nahi hua hai.',
            )}
          </p>
          <nav className="il-toc" aria-label="V5.04">
            {gatewayParts.map((part) => (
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
        {gatewayParts.map((part) => (
          <div key={part.name}>
            <h2>Part {part.name}</h2>
            {part.topics.map(({ id, n, title, body, story }) => (
              <Sec key={id} id={id} n={n} title={title}>
                <ProblemReview id={id} hi={hi} />
                <p className="il-story" lang={hi ? 'hi-Latn' : 'en'}>
                  {t(...story)}
                </p>
                {exercises[n] && <Calculator n={n} t={t} />}
                {n === 15 && <Routing t={t} />}
                <Reading body={body} lab={id} hi={hi} />
              </Sec>
            ))}
          </div>
        ))}
      </div>
    </SectionLayout>
  );
}
