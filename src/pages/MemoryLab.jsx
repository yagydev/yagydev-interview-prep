import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Reading, Scenario } from './LabReading.jsx';
import { Sec, Slider } from './InferenceLab.jsx';
import { memoryTopics } from '../data/memoryLab.js';
import cases from '../data/memoryCases.json';

const format = (value) => value.toLocaleString('en-US', { maximumFractionDigits: 2 });
const inputs = {
  13: [
    ['System', 2000, 8000, 100],
    ['History', 6000, 24000, 100],
    ['RAG', 8000, 24000, 100],
    ['Memory', 3000, 12000, 100],
    ['Tools + query', 2000, 8000, 100],
    ['Reserved output', 4000, 12000, 100],
  ],
  14: [['Recent messages', 4, 12, 1, 1]],
  20: [
    ['Similarity', 90, 100],
    ['Recency', 70, 100],
    ['Importance', 80, 100],
    ['Confidence', 95, 100],
  ],
  33: [
    ['Relevant hits', 4, 6],
    ['Irrelevant hits', 1, 10],
  ],
  history: [
    ['Turn', 100, 100, 1, 1],
    ['Hybrid cap', 8000, 32000, 500, 2000],
  ],
  capacity: [
    ['Daily users', 100000, 500000, 1000, 1000],
    ['Turns per user', 10, 50, 1, 1],
    ['Retention days', 90, 365, 1, 1],
    ['Peak multiplier', 10, 30, 1, 1],
    ['Mean service time (s)', 5, 20, 1, 1],
  ],
  cost: [
    ['Model calls per day', 1000000, 3000000, 10000, 10000],
    ['Baseline input', 20000, 50000, 500],
    ['Hybrid input', 8000, 50000, 500],
    ['Output tokens', 1000, 5000, 100],
    ['Input $/1M', 2, 20],
    ['Output $/1M', 8, 50],
    ['Memory processing $/day', 1000, 10000, 100],
  ],
};

function Experiment({ kind, t }) {
  const fields = inputs[kind];
  const reset = () => fields.map((f) => f[1]);
  const [values, set] = useState(reset);
  const [limit, changeLimit] = useState(32768);
  const [valid, authorize] = useState(true);
  const [a, b, c, d, e, f, g] = values;
  let title, note, results, controls;
  if (kind === 13) {
    title = t('Build the prompt budget', 'Prompt ka budget banao');
    const total = values.reduce((sum, x) => sum + x, 0);
    results = [
      ['Tokens', total],
      ['Utilization', format((100 * total) / limit) + '%'],
      [total > limit ? 'Overflow' : 'Remaining', Math.abs(limit - total)],
    ];
    controls = (
      <div className="il-chips2">
        {[16384, 32768, 65536].map((x) => (
          <button
            key={x}
            className={x === limit ? 'on' : ''}
            aria-pressed={x === limit}
            onClick={() => changeLimit(x)}
          >
            {format(x)}
          </button>
        ))}
      </div>
    );
    note =
      total <= limit
        ? t('Fits before framing and safety margin.', 'Framing aur safety margin se pehle fit hai.')
        : total - limit > b + c + d
          ? t(
              'Optional data alone cannot close the gap. Split the request.',
              'Optional data hatana kaafi nahi hai. Request split karo.',
            )
          : t(
              'Reduce optional history and retrieval. Keep complete tool exchanges.',
              'Optional history aur retrieval ghatao. Tool exchanges poore rakho.',
            );
  } else if (kind === 14) {
    title = t('Slide the window over 12 messages', '12 messages par window badlo');
    results = [
      ['In context', a],
      ['Outside', 12 - a],
    ];
    controls = (
      <div className="il-kpis" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
        {Array.from({ length: 12 }, (_, i) => (
          <div
            key={i}
            style={{
              opacity: i < 12 - a ? 0.55 : 1,
              borderBottom: i < 12 - a ? '3px solid transparent' : '3px solid var(--cy)',
            }}
          >
            M{i + 1}
          </div>
        ))}
      </div>
    );
    note =
      a >= 8
        ? t('M5 is included.', 'M5 context mein hai.')
        : t('M5 is outside the prompt but still stored.', 'M5 prompt se bahar hai par store mein hai.');
  } else if (kind === 20) {
    title = t('Rank a memory', 'Memory rank karo');
    const score = (45 * a + 25 * b + 20 * c + 10 * d) / 100;
    results = [
      ['Score', score],
      ['Threshold', 75],
    ];
    controls = (
      <label className="il-tog">
        <input type="checkbox" checked={valid} onChange={(event) => authorize(event.target.checked)} />
        {t('Authorized, current and verified', 'Authorized, current aur verified')}
      </label>
    );
    note = !valid
      ? t('Excluded regardless of score.', 'Score kuch bhi ho, memory exclude hogi.')
      : score >= 75
        ? t('Eligible for context assembly.', 'Context assembly ke liye eligible hai.')
        : t('Below threshold. Omit this memory.', 'Threshold se neeche hai. Memory hatao.');
  } else if (kind === 33) {
    title = t(
      'Measure retrieval against six relevant records',
      'Chhe relevant records par retrieval check karo',
    );
    results = [
      ['Returned', a + b],
      ['Precision', a + b ? format((100 * a) / (a + b)) + '%' : 'Undefined'],
      ['Recall', format((100 * a) / 6) + '%'],
      ['Missed', 6 - a],
    ];
    note = t('Precision uses the actual number returned.', 'Precision mein returned count use hua hai.');
  } else if (kind === 'history') {
    title = t('Full history vs bounded context', 'Full history aur bounded context');
    const full = 2000 + 500 * (a - 1),
      hybrid = Math.min(full, b);
    results = [
      ['Full', full],
      ['Hybrid', hybrid],
      ['Reduction', format((100 * (full - hybrid)) / full) + '%'],
    ];
    controls = (
      <svg viewBox="0 0 340 140" role="img" aria-label={'Full ' + full + ', hybrid ' + hybrid}>
        {[51500, b].map((cap, i) => (
          <polyline
            key={i}
            stroke={i ? 'var(--y)' : 'var(--cy)'}
            strokeWidth="3"
            fill="none"
            points={Array.from(
              { length: 100 },
              (_, j) => 10 + j * 3.2 + ',' + (126 - Math.min(cap, 2000 + j * 500) / 450),
            ).join(' ')}
          />
        ))}
        <path d={'M' + (10 + (a - 1) * 3.2) + ' 6v122'} stroke="currentColor" strokeDasharray="3 3" />
      </svg>
    );
    note = t(
      'Blue shows full history. Gold shows the cap. The marker tracks your turn.',
      'Blue full history hai. Gold capped context hai. Marker selected turn dikhata hai.',
    );
  } else if (kind === 'capacity') {
    title = t('Estimate peak demand', 'Peak load nikalo');
    const peak = (a * b * d) / 86400;
    results = [
      ['Turns/day', a * b],
      ['Peak RPS', peak],
      ['In flight', Math.ceil(peak * e)],
      ['Raw GB', (a * b * 4 * c) / 1e6],
    ];
    note = t(
      'Two 2 KB messages per turn. Storage excludes indexes, replicas and backups.',
      'Har turn par do 2 KB messages. Index, replica aur backup alag hain.',
    );
  } else {
    title = t('Compare inference costs', 'Inference costs compare karo');
    const base = (a * (b * e + d * f)) / 1e6,
      optimized = (a * (c * e + d * f)) / 1e6 + g;
    results = [
      ['Baseline/day', base],
      ['Hybrid/day', optimized],
      ['Net savings/day', base - optimized],
      ['30-day savings', (base - optimized) * 30],
    ];
    note = t(
      'Amounts in USD. Negative savings mean the hybrid setup costs more.',
      'Amounts USD mein hain. Negative savings par hybrid mehenga hai.',
    );
  }
  return (
    <div className="il-card">
      <h3>{title}</h3>
      {controls}
      {fields.map(([label, , max, step = 1, min = 0], i) => (
        <Slider
          key={label}
          label={label}
          min={min}
          max={max}
          step={step}
          v={values[i]}
          set={(v) => set(values.map((x, j) => (i === j ? v : x)))}
        />
      ))}
      <div aria-live="polite">
        <div className="il-kpis">
          {results.map(([key, x]) => (
            <div key={key}>
              <small>{key}</small>
              <b>{typeof x === 'number' ? format(x) : x}</b>
            </div>
          ))}
        </div>
        <p>{note}</p>
      </div>
      <button
        type="button"
        className="ghost"
        onClick={() => {
          set(reset());
          changeLimit(32768);
          authorize(true);
        }}
      >
        {t('Reset inputs', 'Inputs reset karo')}
      </button>
    </div>
  );
}

function ThreadDemo({ t }) {
  const [thread, select] = useState(0);
  const [hidden, forget] = useState([]);
  const rows = [
    [
      'ABC Onboarding',
      t('Has that approval been completed?', 'Woh approval ho gaya?'),
      t('Ownership approval pending at last review', 'Last review mein ownership approval pending tha'),
      t(
        'I found the ownership review. I need the live compliance record to confirm its status.',
        'Ownership review mila. Current status ke liye live compliance record chahiye.',
      ),
    ],
    [
      'Risk Assessment',
      t('What was the risk score?', 'Risk score kya tha?'),
      t('Prior assessment · 35', 'Pichhla assessment · 35'),
      t(
        'The previous score was 35. A current score requires a new lookup.',
        'Pichhla score 35 tha. Current score ke liye naya lookup chahiye.',
      ),
    ],
    [
      'Report Preferences',
      t('Use my preferred format.', 'Mera preferred format use karo.'),
      t('Confirmed preference · Table', 'Confirmed preference · Table'),
      t('I will format this report as a table.', 'Report table format mein banaunga.'),
    ],
  ];
  const [, question, source, reply] = rows[thread];
  const excluded = hidden.includes(thread);
  return (
    <div className="il-card">
      <h3>{t('Switch conversations', 'Conversation badlo')}</h3>
      <div className="il-chips2">
        {rows.map(([name], i) => (
          <button
            key={name}
            aria-pressed={i === thread}
            className={thread === i ? 'on' : ''}
            onClick={() => select(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <p>
        <b>{t('You', 'Aap')}</b> · {question}
      </p>
      <label className="il-tog">
        <input
          type="checkbox"
          checked={!excluded}
          onChange={() => forget(excluded ? hidden.filter((x) => x !== thread) : [...hidden, thread])}
        />
        {t('Include this thread’s memory', 'Is thread ki memory use karo')}
      </label>
      <div aria-live="polite">
        <p className="il-mute">
          {t('Retrieved', 'Memory')} · {excluded ? '—' : source}
        </p>
        <p>
          <b>Copilot</b> ·{' '}
          {excluded
            ? [
                t('Which approval should I check?', 'Kaunsa approval check karoon?'),
                t('Which assessment do you mean?', 'Kaunsa assessment?'),
                t('Which format should I use?', 'Kaunsa format chahiye?'),
              ][thread]
            : reply}
        </p>
      </div>
    </div>
  );
}

const groups = [
  [1, 'Memory types'],
  [11, 'Sessions and context'],
  [19, 'Writes and ranking'],
  [21, 'Architecture'],
  [24, 'Implementation'],
  [27, 'MCP, A2A and Kafka'],
  [30, 'Governance and recovery'],
  [33, 'Evaluation and cost'],
  [35, 'ADRs and practice'],
  [38, 'Interview'],
];
const activities = { 13: [13], 14: [14], 20: [20], 33: [33], 34: ['capacity', 'history', 'cost'] };

export default function MemoryLab() {
  const [hi, setHi] = useState(() => {
    try {
      return localStorage.getItem('labs-lang') !== 'en';
    } catch {
      return true;
    }
  });
  const t = (en, h) => (hi ? h : en);
  return (
    <div className="wrap il" lang={hi ? 'hi-Latn' : 'en'} style={{ overflowWrap: 'anywhere' }}>
      <div className="crumb">
        <Link to="/">Home</Link> › Conversation memory and context
      </div>
      <header className="il-hero">
        <small>AI08 · AI System Design Masterclass · Principal Architect</small>
        <h1 className="page">Conversation Memory and Context Management</h1>
        <div className="il-tabs" role="group" aria-label="Language">
          {['Hinglish', 'English'].map((label, i) => (
            <button
              type="button"
              key={label}
              className={hi === !i ? 'on' : ''}
              aria-pressed={hi === !i}
              onClick={() => {
                setHi(!i);
                try {
                  localStorage.setItem('labs-lang', i ? 'en' : 'hi');
                } catch {}
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="lead">
          {t(
            '“Has that approval been completed?” Find yesterday’s case, check access again and verify today’s status. Explore what a banking copilot should remember, retrieve and forget.',
            '“Woh approval ho gaya?” Kal ka case dhoondo, access dobara check karo aur aaj ka status verify karo. Dekho banking copilot ko kya yaad rakhna, retrieve karna aur bhoolna chahiye.',
          )}
        </p>
        <p className="il-mute">
          {t(
            'Fictional data and illustrative pricing. Code examples require integration testing.',
            'Data aur pricing examples hain. Code ke liye integration testing chahiye.',
          )}{' '}
          <Link to="/lab/tool-selection">← AI07 Tool selection and evaluation</Link>
        </p>
        <nav className="il-toc" aria-label="Sections">
          {groups.map(([start, title]) => (
            <button
              key={start}
              onClick={() =>
                document.getElementById(memoryTopics[start - 1].id)?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              {title}
            </button>
          ))}
        </nav>
      </header>
      {memoryTopics.map(({ n, id, title, body }) => (
        <Sec key={id} id={id} n={n} title={title}>
          <Scenario scenario={cases[n - 1]} hi={hi} t={t} />
          {activities[n]?.map((kind) => (
            <Experiment key={kind} kind={kind} t={t} />
          ))}
          {n === 26 && <ThreadDemo t={t} />}
          {n === 38 ? (
            body
              .split(/^### /m)
              .filter((q) => q.trim())
              .map((q) => (
                <details className="il-card" key={q.split('\n')[0]}>
                  <summary style={{ cursor: 'pointer' }}>{q.split('\n')[0]}</summary>
                  <Reading body={q.slice(q.indexOf('\n'))} hi={hi} lab={id} />
                </details>
              ))
          ) : (
            <Reading body={body} hi={hi} lab={id} />
          )}
        </Sec>
      ))}
    </div>
  );
}
