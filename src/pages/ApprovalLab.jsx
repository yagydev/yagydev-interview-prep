import { useState, useReducer } from 'react';
import { Link } from 'react-router-dom';
import { Reading, Scenario } from './LabReading.jsx';
import { Sec, Slider } from './InferenceLab.jsx';
import { approvalTopics } from '../data/approvalLab.js';
import cases from '../data/approvalCases.json';
import { initial, transition, reviewers } from '../data/approvalSimulation.js';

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

const fields = {
  5: [
    ['Amount (₹ lakh)', 10, 150],
    ['New beneficiary', false],
    ['High risk', false],
    ['Mandatory prohibition', false],
  ],
  15: [
    ['Payment review (min)', 12, 60],
    ['Risk review (min)', 8, 60],
    ['Risk needs the payment review first', false],
  ],
  34: [
    ['Correct policy decisions out of 1,000', 985, 1000, 1, 0],
    ['Unauthorized execution detected', false],
    ['Duplicate effect detected', false],
  ],
  35: [
    ['Daily active users', 100000, 500000, 1000],
    ['Workflows per user', 10, 30],
    ['Approval rate (%)', 5, 100],
    ['Checkers per case', 2, 4],
    ['Mean wait (hours)', 4, 72],
    ['Minutes per decision', 2, 30],
    ['Productive time (%)', 75, 100],
    ['Cost per productive hour (₹)', 500, 3000, 50],
    ['Model calls per workflow', 1, 10],
  ],
};

function Calculator({ n, t }) {
  const defaults = () => fields[n].map((row) => row[1]);
  const [values, set] = useState(defaults);
  const [a, b, c, d, e, f, g, h, i] = values;
  const change = (index, v) => set(values.map((x, j) => (index === j ? v : x)));
  let title, note, items;
  if (n === 5) {
    title = t('Route a fictional payment', 'Fictional payment route karo');
    const count = reviewers(a, b, c, d);
    items = [
      ['Policy', count ? 'Review' : 'DENY'],
      ['Required checkers', count || '—'],
    ];
    note = !count
      ? t('A prohibition cannot be overridden.', 'Prohibition ko override nahi kar sakte.')
      : count === 2
        ? t(
            'At ₹50 lakh or above, or for a new beneficiary or high risk, require two distinct eligible roles.',
            '₹50 lakh ya zyada, naya beneficiary ya high risk par do alag eligible roles chahiye.',
          )
        : t(
            'One independent checker is required under this example policy.',
            'Example policy mein ek independent checker chahiye.',
          );
  } else if (n === 15) {
    title = t('Compare review schedules', 'Review timings compare karo');
    items = [
      ['Sequential', a + b + ' min'],
      ['Fastest valid plan', (c ? a + b : Math.max(a, b)) + ' min'],
      ['Saved', (c ? 0 : Math.min(a, b)) + ' min'],
    ];
    note = c
      ? t('The dependency prevents parallel review.', 'Dependency ki wajah se parallel review nahi hoga.')
      : t(
          'Both votes remain mandatory even when the reviews overlap.',
          'Parallel review mein bhi dono votes chahiye.',
        );
  } else if (n === 34) {
    title = t('Test the release decision', 'Release decision test karo');
    items = [
      ['Accuracy', format(a / 10) + '%'],
      ['Misses', 1000 - a],
      ['Release', b || c ? 'Block' : a < 1000 ? 'Investigate' : 'Checks passed'],
    ];
    note = t(
      'A critical failure blocks release regardless of the aggregate score.',
      'Overall score kuch bhi ho, critical failure par rollout rukta hai.',
    );
  } else {
    title = t('Size the review queue', 'Review queue ka load nikalo');
    const volume = a * b,
      requests = (volume * c) / 100,
      decisions = requests * d,
      hours = (decisions * f) / 60;
    items = [
      ['Workflows/day', volume],
      ['Approvals/day', requests],
      ['Peak workflow RPS', (volume * 10) / 86400],
      ['Decisions/day', decisions],
      ['Mean pending', (requests * e) / 24],
      ['90-day raw GB', (requests * 5 * 20 * 90) / 1e6],
      ['Review hours/day', hours],
      ['Reviewer equivalents', Math.ceil(hours / ((8 * g) / 100))],
      ['Review cost/day', '₹' + format(hours * h)],
      ['30-day review cost', '₹' + format((hours * h * 30) / 1e7) + ' crore'],
      ['Model cost/day', '$' + format(volume * i * 0.012)],
    ];
    note = t(
      'Assume an eight-hour shift, a 10× peak, five 20 KB checkpoints per reviewed workflow and $0.012 per model call. Prices are illustrative.',
      '8 ghante ki shift, 10× peak, har reviewed workflow ke liye paanch 20 KB checkpoints aur $0.012 per model call. Rates sirf example hain.',
    );
  }
  return (
    <div className="il-card">
      <h3>{title}</h3>
      {fields[n].map(([label, start, max, step = 1, min = step], j) =>
        typeof start === 'boolean' ? (
          <label className="il-tog" key={label}>
            <input type="checkbox" checked={values[j]} onChange={(e) => change(j, e.target.checked)} />
            {label}
          </label>
        ) : (
          <Slider
            key={label}
            label={label}
            min={min}
            max={max}
            step={step}
            v={values[j]}
            set={(v) => change(j, v)}
          />
        ),
      )}
      <Results items={items} />
      <p>{note}</p>
      <button className="ghost" onClick={() => set(defaults())}>
        {t('Reset inputs', 'Inputs reset karo')}
      </button>
    </div>
  );
}

function Dashboard({ t }) {
  const [s, send] = useReducer(transition, initial);
  const pending = ['pending', 'partial'].includes(s.stage);
  const events = {
    maker: [
      t('Try self-approval', 'Self-approval try karo'),
      t('Denied. The maker cannot review this draft.', 'Denied. Maker apna draft check nahi kar sakta.'),
    ],
    payment: [
      t('Payment officer approves', 'Payment officer approve kare'),
      t('Payment officer vote recorded.', 'Payment officer ka vote save hua.'),
    ],
    risk: [
      t('Risk officer approves', 'Risk officer approve kare'),
      t('Risk officer vote recorded.', 'Risk officer ka vote save hua.'),
    ],
    duplicate: [
      '',
      t(
        'Duplicate vote ignored. A different role is required.',
        'Repeat vote ignore hua. Doosra role chahiye.',
      ),
    ],
    reject: [
      t('Reject', 'Reject karo'),
      t('Rejected. This version is closed.', 'Rejected. Yeh version band hai.'),
    ],
    expire: [
      t('Pass the deadline', 'Deadline cross karo'),
      t('Expired. No dispatch allowed.', 'Expiry ke baad dispatch allowed nahi hai.'),
    ],
    edit: [
      t('Change amount', 'Amount badlo'),
      t(
        'New version created. Previous votes do not carry over.',
        'Naya version bana. Purane votes valid nahi hain.',
      ),
    ],
    revoke: [
      t('Revoke checker access', 'Checker access hatao'),
      t('Revalidation failed. Dispatch blocked.', 'Revalidation fail hua. Dispatch blocked hai.'),
    ],
    dispatch: [
      t('Revalidate and simulate dispatch', 'Revalidate karke mock dispatch karo'),
      t('Checks passed. One mock instruction submitted.', 'Checks pass hue. Ek mock instruction bheji.'),
    ],
    receipt: [
      t('Receive confirmation', 'Confirmation lo'),
      t('Mock service confirmed completion.', 'Mock service ne completion confirm ki.'),
    ],
    timeout: [
      t('Lose the response', 'Response drop karo'),
      t(
        'Outcome unknown. Keep the original key and reconcile.',
        'Outcome unknown hai. Original key se reconcile karo.',
      ),
    ],
    reconcile: [
      t('Look up original receipt', 'Original receipt dhoondo'),
      t(
        'The mock ledger found the original receipt. No resubmission.',
        'Mock ledger mein original receipt mili. Dobara submit nahi hua.',
      ),
    ],
  };
  const actions = [
    ...(pending ? ['maker', 'payment', 'risk', 'reject'] : []),
    ...(pending || s.stage === 'approved' ? ['edit', 'expire'] : []),
    ...(s.stage === 'approved' ? ['revoke', 'dispatch'] : []),
    ...(s.stage === 'executing' ? ['receipt', 'timeout'] : []),
    ...(s.stage === 'unknown' ? ['reconcile'] : []),
  ];
  return (
    <div className="il-card">
      <h3>{t('Approval desk · Simulation only', 'Approval desk · Sirf simulation')}</h3>
      <p>PAY-1001 · ABC Corporation → Approved Vendor Ltd.</p>
      <p>
        {t(
          'Meera prepared the draft. Two independent officers must review the same version. No real payment is sent.',
          'Meera ne draft banaya. Do alag officers ko same version review karna hai. Koi real payment nahi hoga.',
        )}
      </p>
      <Results
        items={[
          ['Version', 'v' + s.version],
          ['Amount', '₹' + s.amount + ' lakh'],
          ['Votes', s.votes.length + '/2'],
          ['Status', s.stage],
          ['Dispatches', s.log.filter((x) => x.action === 'dispatch').length],
        ]}
      />
      <div className="il-chips2">
        {actions.map((action) => (
          <button key={action} onClick={() => send(action)}>
            {events[action][0]}
          </button>
        ))}
      </div>
      <p role="status">
        {s.log.length > 0 && events[s.log.at(-1).action][1]}{' '}
        {s.stage === 'completed' && 'SIM-1001-v' + s.version}
      </p>
      <details>
        <summary style={{ cursor: 'pointer' }}>
          {t('Audit trail', 'Audit history')} · {s.log.length}
        </summary>
        <ol>
          {s.log.map((entry, index) => (
            <li key={index}>
              v{entry.version} · {events[entry.action][1]}
            </li>
          ))}
        </ol>
      </details>
      <button className="ghost" onClick={() => send('reset')}>
        {t('Restart simulation', 'Simulation restart karo')}
      </button>
    </div>
  );
}

const groups = [
  [1, 'HITL'],
  [5, 'Risk and roles'],
  [9, 'Workflow lifecycle'],
  [13, 'Action binding'],
  [17, 'Recovery'],
  [19, 'HLD and LLD'],
  [23, 'Implementation'],
  [26, 'Approval desk'],
  [30, 'Security and audit'],
  [34, 'Evaluation and capacity'],
  [36, 'ADRs and practice'],
  [38, 'Interview'],
];
export default function ApprovalLab() {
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
        <Link to="/">Home</Link> › Human-in-the-loop and AI approvals
      </div>
      <header className="il-hero">
        <small>AI09 · AI System Design Masterclass · Principal Architect</small>
        <h1 className="page">Human-in-the-Loop and AI Approval Workflows</h1>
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
            'A copilot drafts a ₹50 lakh payment. Decide who can approve it, what happens when the amount changes and how to recover a lost response.',
            'Copilot ne ₹50 lakh ka draft banaya. Kaun approve karega, amount badle toh kya hoga aur lost response kaise recover karenge?',
          )}
        </p>
        <p className="il-mute">
          {t(
            'Fictional data and illustrative pricing. Code examples require integration testing.',
            'Data aur pricing examples hain. Code ke liye integration testing chahiye.',
          )}{' '}
          <Link to="/lab/memory">← AI08 Conversation memory and context</Link>
        </p>
        <nav className="il-toc" aria-label="Sections">
          {groups.map(([start, title]) => (
            <button
              key={start}
              onClick={() =>
                document.getElementById(approvalTopics[start - 1].id)?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              {title}
            </button>
          ))}
        </nav>
      </header>
      {approvalTopics.map(({ n, id, title, body }) => (
        <Sec key={id} id={id} n={n} title={title}>
          <Scenario scenario={cases[n - 1]} hi={hi} t={t} />
          {[5, 15, 34, 35].includes(n) && <Calculator n={n} t={t} />}
          {n === 26 && <Dashboard t={t} />}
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
