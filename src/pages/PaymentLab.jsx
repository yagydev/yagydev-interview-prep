import { useState } from 'react';
import { Link } from 'react-router-dom';
import { initHi, LangToggle } from '../labsI18n.jsx';
import { Reading, Scenario } from './LabReading.jsx';
import { Sec, Slider } from './InferenceLab.jsx';
import { paymentTopics } from '../data/paymentLab.js';
import cases from '../data/paymentCases.json';

const faults = [
  [
    'Normal transfer',
    'Normal transfer',
    'COMPLETED',
    'Read the original receipt',
    'Original receipt dekho',
  ],
  [
    'Lost ledger reply',
    'Ledger reply kho gaya',
    'UNKNOWN',
    'Reconcile by payment ID',
    'Payment ID se reconcile karo',
  ],
  [
    'Ledger offline',
    'Ledger band',
    'PENDING',
    'Restore ledger and probe before resuming',
    'Ledger restore karke probe chalao',
  ],
  [
    'Duplicate request',
    'Duplicate request',
    'COMPLETED',
    'Replay the original key',
    'Wahi key replay karo',
  ],
  [
    'Kafka outage',
    'Kafka band',
    'PENDING',
    'Restore Kafka and relay saved event',
    'Kafka restore karke saved event bhejo',
  ],
  [
    'Pod crash',
    'Pod crash',
    'PENDING',
    'Resume on another worker',
    'Doosre worker par resume karo',
  ],
  [
    'Overload',
    'Overload',
    'NOT ACCEPTED',
    'Restore capacity and resubmit once',
    'Capacity laakar ek baar submit karo',
  ],
  [
    'Notification outage',
    'Notification band',
    'COMPLETED',
    'Retry notification only',
    'Sirf notification retry karo',
  ],
];

function Stats({ items }) {
  return (
    <div className="il-kpis" aria-live="polite">
      {items.map(([label, value]) => (
        <div key={label}>
          <small>{label}</small>
          <b>{value}</b>
        </div>
      ))}
    </div>
  );
}

function FailureDesk({ t }) {
  const [index, choose] = useState(1);
  const [recovered, setRecovered] = useState(false);
  const [, , before, action, actionHi] = faults[index];
  const status = recovered ? 'COMPLETED' : before;
  const posted = status === 'UNKNOWN' || status === 'COMPLETED';
  const wasPosted = before === 'UNKNOWN' || before === 'COMPLETED';
  return (
    <div className="il-card">
      <h3>{t('Transfer desk · ₹50,000', 'Transfer desk · ₹50,000')}</h3>
      <p>
        {t(
          'Choose a fault. Each case starts with a fresh simulated ledger. Compare what the app knows with what actually posted.',
          'Fault chuno. Har case ka ledger alag hai. App ko kya pata hai aur ledger mein kya hua, dono milao.',
        )}
      </p>
      <div className="il-chips2">
        {faults.map(([en, hi], i) => (
          <button
            key={en}
            type="button"
            aria-pressed={i === index}
            className={i === index ? 'on' : ''}
            onClick={() => {
              choose(i);
              setRecovered(false);
            }}
          >
            {t(en, hi)}
          </button>
        ))}
      </div>
      <Stats
        items={[
          [t('App status', 'App status'), status],
          ['Ledger', posted ? 'COMMITTED' : 'NOT EXECUTED'],
          [t('A · debit', 'A · debit'), posted ? '₹50,000' : '₹0'],
          [t('B · credit', 'B · credit'), posted ? '₹50,000' : '₹0'],
          [t('Posting pairs', 'Posting pairs'), posted ? 1 : 0],
        ]}
      />
      <p role="status">
        {recovered
          ? wasPosted
            ? t(
                'The original posting remains. Recovery added zero debits.',
                'Purani posting wahi hai. Recovery mein koi naya debit nahi hua.',
              )
            : t(
                'The transfer has now posted once. Both entries share one payment ID.',
                'Ab transfer ek baar post hua. Dono entries ki payment ID ek hai.',
              )
          : t(...faults[index].slice(0, 2))}
      </p>
      <div className="il-chips2">
        <button type="button" onClick={() => setRecovered(!recovered)}>
          {recovered
            ? t('Reset this case', 'Case reset karo')
            : t(action, actionHi)}
        </button>
      </div>
    </div>
  );
}

function Budget({ t }) {
  const [n, attempts] = useState(3),
    [ms, duration] = useState(800),
    [base, delay] = useState(100),
    [limit, deadline] = useState(3000);
  const total = n * ms + base * (2 ** (n - 1) - 1);
  return (
    <div className="il-card">
      <h3>
        {t('Can another status read fit?', 'Ek aur status read ka time hai?')}
      </h3>
      <Slider
        label={t('Total attempts', 'Kul attempts')}
        min={1}
        max={6}
        v={n}
        set={attempts}
      />
      <Slider
        label={t('Per attempt', 'Har attempt')}
        min={100}
        max={2000}
        step={100}
        unit=" ms"
        v={ms}
        set={duration}
      />
      <Slider
        label={t('Initial backoff', 'Pehla wait')}
        min={0}
        max={500}
        step={50}
        unit=" ms"
        v={base}
        set={delay}
      />
      <Slider
        label="Deadline"
        min={500}
        max={10000}
        step={500}
        unit=" ms"
        v={limit}
        set={deadline}
      />
      <Stats
        items={[
          [t('Time needed', 'Kul waqt'), total + ' ms'],
          [t('Remaining', 'Baaki'), limit - total + ' ms'],
          [
            t('Budget', 'Budget'),
            total > limit
              ? t('Exceeded', 'Kam hai')
              : t('Fits before overhead', 'Overhead se pehle fit'),
          ],
        ]}
      />
    </div>
  );
}

function Capacity({ t }) {
  const [rps, rate] = useState(1000),
    [ms, time] = useState(100),
    [slots, size] = useState(200);
  const demand = (rps * ms) / 1000;
  return (
    <div className="il-card">
      <h3>{t('The noon rush', 'Dopahar ka rush')}</h3>
      <Slider
        label="Requests/s"
        min={100}
        max={5000}
        step={100}
        v={rps}
        set={rate}
      />
      <Slider
        label={t('Mean latency', 'Average latency')}
        min={50}
        max={5000}
        step={50}
        unit=" ms"
        v={ms}
        set={time}
      />
      <Slider
        label="Slots"
        min={50}
        max={1000}
        step={50}
        v={slots}
        set={size}
      />
      <Stats
        items={[
          [t('Slots needed', 'Slots chahiye'), demand],
          [
            t('Demand / capacity', 'Demand / capacity'),
            ((100 * demand) / slots).toFixed(1) + '%',
          ],
          [
            t('Ideal ceiling', 'Ideal limit'),
            ((1000 * slots) / ms).toFixed(1) + '/s',
          ],
        ]}
      />
      <p aria-live="polite">
        {demand >= slots
          ? t(
              'No spare capacity. Bound intake before the queue grows.',
              'Spare capacity nahi hai. Queue badhne se pehle intake ghatao.',
            )
          : t(
              'Below the modeled limit. Test bursts and tail latency too.',
              'Model ki limit ke andar hai. Bursts aur tail latency bhi test karo.',
            )}
      </p>
    </div>
  );
}

const jumps = [1, 2, 5, 8, 9, 11, 14, 16, 20, 21];
export default function PaymentLab() {
  const [hi, setHi] = useState(initHi);
  const t = (en, h) => (hi ? h : en);
  return (
    <div
      className="wrap il"
      lang={hi ? 'hi-Latn' : 'en'}
      style={{ overflowWrap: 'anywhere' }}
    >
      <div className="crumb">
        <Link to="/">Home</Link> ›{' '}
        <Link to="/lab/transactions">Distributed transactions</Link> › Payments
      </div>
      <header className="il-hero">
        <small>PAY · System design · Principal Architect</small>
        <h1 className="page">Enterprise Resilient Banking Payment System</h1>
        <LangToggle hi={hi} setHi={setHi} />
        <p className="lead">
          {t(
            'Meera sends ₹50,000 to Ravi. The ledger commits, but her phone times out. How can the bank show her the result without charging her twice?',
            'Meera ne Ravi ko ₹50,000 bheje. Ledger commit ho gaya par phone par timeout aaya. Bank dobara debit kiye bina result kaise dikhaye?',
          )}
        </p>
        <p className="il-mute">
          {t(
            'Fictional accounts. No money moves. Thresholds and code are illustrative.',
            'Accounts fictional hain. Paise transfer nahi hote. Thresholds aur code examples hain.',
          )}
        </p>
        <nav className="il-toc" aria-label="Sections">
          {jumps.map((n) => (
            <button
              type="button"
              key={n}
              onClick={() =>
                document.getElementById('pay-' + n)?.scrollIntoView()
              }
            >
              {n}. {paymentTopics[n - 1].title.split(' — ')[0]}
            </button>
          ))}
        </nav>
      </header>
      {paymentTopics.map(({ n, id, title, body }) => (
        <Sec key={id} id={id} n={n} title={title}>
          <Scenario scenario={cases[n - 1]} hi={hi} t={t} />
          {n === 5 && <FailureDesk t={t} />}
          {n === 8 && <Budget t={t} />}
          {n === 14 && <Capacity t={t} />}
          <Reading body={body} lab={id} hi={hi} />
        </Sec>
      ))}
    </div>
  );
}
