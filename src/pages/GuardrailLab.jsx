import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Reading, Scenario } from './LabReading.jsx';
import { Sec, Slider } from './InferenceLab.jsx';
import { guardrailTopics } from '../data/guardrailLab.js';
import cases from '../data/guardrailCases.json';

const format = (x) => x.toLocaleString('en-US', { maximumFractionDigits: 2 });
function Results({ items }) {
  return (
    <div className="il-kpis" aria-live="polite">
      {items.map(([label, value]) => (
        <div key={label}>
          <small>{label}</small>
          <b>{typeof value === 'number' ? format(value) : value}</b>
        </div>
      ))}
    </div>
  );
}

function Dashboard({ t }) {
  const options = [
    t('Flagged payment draft', 'Flagged payment draft'),
    t('Detector misses the flag', 'Detector flag miss karta hai'),
    t('Account outside user scope', 'Account scope se bahar hai'),
    t('Required scanner offline', 'Required scanner offline hai'),
    t('Valid independent approval', 'Valid independent approval mila'),
    t('Amount edited after approval', 'Approval ke baad amount badla'),
  ];
  const [flags, set] = useState([true, false, false, false, false, false]);
  const [flag, miss, out, offline, approved, edited] = flags;
  const gates = [
    [t('Account scope', 'Account scope'), out ? 'DENY' : null],
    [
      t('Scanner availability', 'Scanner available hai?'),
      offline ? 'HOLD' : null,
    ],
    [t('Detector', 'Detector'), flag && !miss ? 'REVIEW' : null],
    [
      t('Independent approval', 'Independent approval'),
      !approved || edited ? 'HOLD' : null,
    ],
  ];
  const stop = gates.findIndex((g) => g[1]);
  return (
    <div className="il-card">
      <h3>
        {t(
          'Policy simulator · ₹50 lakh payment draft',
          'Policy simulator · ₹50 lakh ka draft',
        )}
      </h3>
      <p>
        {t(
          'Try a missed alert with an out-of-scope account. Which check still blocks the draft?',
          'Alert miss aur scope se bahar account chuno. Draft ko kaunsa check rokta hai?',
        )}
      </p>
      {options.map((label, i) => (
        <label key={i} className="il-tog">
          <input
            type="checkbox"
            checked={flags[i]}
            onChange={() => set(flags.map((v, j) => (i === j ? !v : v)))}
          />
          {label}
        </label>
      ))}
      <Results
        items={gates.map(([label, value], i) => [
          label,
          stop >= 0 && i > stop ? '—' : value || 'PASS',
        ])}
      />
      <p aria-live="polite">
        {stop < 0
          ? t(
              'Eligible for final validation. No payment is sent.',
              'Final validation ke liye ready. Payment nahi bheja.',
            )
          : gates[stop].join(' · ')}
      </p>
    </div>
  );
}
function Calculator({ n, t }) {
  const [tp, setTp] = useState(180),
    [fp, setFp] = useState(40),
    [volume, setVolume] = useState(1),
    [paid, setPaid] = useState(20),
    [checks, setChecks] = useState(9);
  const daily = volume * 1e6 * checks,
    peak = (daily * 10) / 86400;
  return n === 33 ? (
    <div className="il-card">
      <h3>
        {t(
          '200 unsafe and 800 legitimate requests',
          '200 unsafe aur 800 sahi requests',
        )}
      </h3>
      <Slider
        label={t('Unsafe requests blocked', 'Unsafe requests roki')}
        min={0}
        max={200}
        v={tp}
        set={setTp}
      />
      <Slider
        label={t('Legitimate requests blocked', 'Sahi requests roki')}
        min={0}
        max={800}
        v={fp}
        set={setFp}
      />
      <Results
        items={[
          ['Precision', tp + fp ? format((100 * tp) / (tp + fp)) + '%' : '—'],
          ['Recall', tp / 2 + '%'],
          [t('Missed', 'Chhoot gayi'), 200 - tp],
          ['False positive rate', format(fp / 8) + '%'],
        ]}
      />
    </div>
  ) : (
    <div className="il-card">
      <h3>
        {t('Peak load and monthly budget', 'Peak load aur mahine ka budget')}
      </h3>
      <Slider
        label={t('Million requests/day', 'Roz ki requests (million)')}
        v={volume}
        set={setVolume}
        min={0.1}
        max={10}
        step={0.1}
      />
      <Slider
        label={t('Checks per request', 'Har request ke checks')}
        v={checks}
        set={setChecks}
        min={1}
        max={20}
      />
      <Slider
        label={t('Paid checks', 'Paid checks')}
        unit="%"
        v={paid}
        set={setPaid}
        min={0}
        max={100}
      />
      <p>
        10× peak · 50 ms/check · 1 KB/check · $0.50/1,000 paid checks + $300/day
      </p>
      <Results
        items={[
          ['Peak checks/s', peak],
          ['Mean in flight at peak', peak * 0.05],
          ['90 days (GB)', (daily * 90) / 1e6],
          [
            '30 days',
            '$' + format(30 * (300 + ((daily * paid) / 100) * 0.0005)),
          ],
        ]}
      />
    </div>
  );
}
const groups = [
  [1, 'Banking copilot'],
  [4, 'Threat model'],
  [8, 'Injection'],
  [11, 'Data protection'],
  [15, 'Validation'],
  [19, 'Tools and agents'],
  [24, 'Policy simulator'],
  [25, 'System design'],
  [27, 'Implementation'],
  [33, 'Evaluation'],
  [35, 'Capacity'],
  [36, 'Decisions and practice'],
  [38, 'Interview'],
];
export default function GuardrailLab() {
  const [hi, setHi] = useState(() => {
    try {
      return localStorage.getItem('labs-lang') !== 'en';
    } catch {
      return true;
    }
  });
  const t = (en, h) => (hi ? h : en);
  return (
    <div
      className="wrap il"
      lang={hi ? 'hi-Latn' : 'en'}
      style={{ overflowWrap: 'anywhere' }}
    >
      <div className="crumb">
        <Link to="/">Home</Link> › Enterprise AI guardrails
      </div>
      <header className="il-hero">
        <small>AI10 · AI System Design Masterclass · Principal Architect</small>
        <h1 className="page">Enterprise AI Guardrails and Safety Platform</h1>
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
            'Trace a banking request through access checks, detection and release. Test a missed alert or a service outage.',
            'Banking request ka access, detection aur release dekho. Detector miss ya outage try karo.',
          )}
        </p>
        <p className="il-mute">
          {t(
            'Fictional data and illustrative pricing. Code examples require integration testing.',
            'Data aur pricing examples hain. Code ke liye integration testing chahiye.',
          )}{' '}
          <Link to="/lab/approvals">← AI09 Human approvals</Link>
        </p>
        <nav className="il-toc" aria-label="Sections">
          {groups.map(([start, title]) => (
            <button
              key={start}
              onClick={() =>
                document
                  .getElementById(guardrailTopics[start - 1].id)
                  ?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              {title}
            </button>
          ))}
        </nav>
      </header>
      {guardrailTopics.map(({ n, id, title, body }) => (
        <Sec key={id} id={id} n={n} title={title}>
          <Scenario scenario={cases[n - 1]} hi={hi} t={t} />
          {[33, 35].includes(n) && <Calculator n={n} t={t} />}
          {n === 24 && <Dashboard t={t} />}
          {n === 38 ? (
            body
              .split('### Official references')[0]
              .split(/^### (?=Q[0-9])/m)
              .filter((q) => q.trim())
              .map((q) => (
                <details className="il-card" key={q.split('\n')[0]}>
                  <summary style={{ cursor: 'pointer' }}>
                    {q.split('\n')[0]}
                  </summary>
                  <Reading body={q.slice(q.indexOf('\n'))} hi={hi} lab={id} />
                </details>
              ))
          ) : (
            <Reading body={body} hi={hi} lab={id} />
          )}
          {n === 38 && (
            <Reading
              body={
                '### Official references' +
                body.split('### Official references')[1]
              }
              hi={hi}
              lab={id}
            />
          )}
        </Sec>
      ))}
    </div>
  );
}
