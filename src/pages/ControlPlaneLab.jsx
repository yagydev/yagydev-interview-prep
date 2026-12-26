import { ProblemReview } from './ProblemReview.jsx';
import { Breadcrumb } from '../Breadcrumb.jsx';
import { useHinglish } from '../useLang.js';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Reading } from './LabReading.jsx';
import { Sec, Slider } from './labKit.jsx';
import { SectionLayout } from './LabsLayout.jsx';
import { navigation } from './Problem.jsx';
import { controlPlaneTopics } from '../data/controlPlaneLab.js';
import { CP_WALKS } from '../data/controlPlaneWalks.js';

function Stats({ items }) {
  return (
    <div className="il-kpis" aria-live="polite">
      {items.map(([label, value]) => (
        <div key={label}><small>{label}</small><b>{value}</b></div>
      ))}
    </div>
  );
}

function Walk({ n, hi }) {
  const w = CP_WALKS[n]?.[hi ? 'hi' : 'en'];
  if (!w) return null;
  return (
    <details className="il-walk" open>
      <summary>{hi ? 'Architect ki nazar se flow: kadam-dar-kadam' : 'Architect’s flow walkthrough, step by step'}</summary>
      <ol>{w.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
      <p className="il-walkcall"><b>{hi ? 'Architect ka faisla: ' : 'Architect’s call: '}</b>{w.call}</p>
    </details>
  );
}

const DOMAINS = ['Compliance', 'Risk', 'Protection', 'Customer Support', 'Customer Feedback'];

/* policy decision simulator, section 14 */
export function decide({ emp, res, op, fresh, revoked, approved }) {
  if (revoked) return ['DENY', 'Revoked capability wins over everything, even a human approval.', 'Revoked capability sabse upar hai, human approval se bhi.'];
  if (!fresh) return ['DENY', 'Authorization is stale, so fail closed.', 'Authorization purani hai, isliye fail closed.'];
  if (emp !== res) return ['DENY', 'Different domain and no explicit grant in this demo.', 'Domain alag hai aur is demo mein explicit grant nahi hai.'];
  if (op === 'READ') return ['ALLOW', 'Same domain READ, subject to downstream checks (ACL, DLP, output guard).', 'Same domain READ, aage ke checks (ACL, DLP, output guard) ke adheen.'];
  if (emp !== 'Protection') return ['DENY', 'WRITE is allowed only in the Protection workflow in this demo.', 'Is demo mein WRITE sirf Protection workflow mein allowed hai.'];
  if (!approved) return ['APPROVAL REQUIRED', 'Protection WRITE needs a valid human approval first.', 'Protection WRITE ke liye pehle valid human approval chahiye.'];
  return ['ALLOW', 'Approved Protection WRITE, still conditional on business-service validation.', 'Approved Protection WRITE, business-service validation ke adheen.'];
}
function PolicySim({ t, hi }) {
  const [s, set] = useState({ emp: 'Risk', res: 'Risk', op: 'READ', fresh: true, revoked: false, approved: false });
  const up = (k) => (e) => set({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const [verdict, en, h] = decide(s);
  const dom = (k, label) => (
    <label className="il-tog">{label}{' '}
      <select value={s[k]} onChange={up(k)}>{DOMAINS.map((d) => <option key={d} value={d}>{d}</option>)}</select>
    </label>
  );
  return (
    <div className="il-card">
      <h3>{t('Policy decision simulator', 'Policy decision simulator')}</h3>
      <p className="il-mute">{t('Walk the precedence list from the top; the first rule that matches decides.', 'Precedence list upar se dekho; jo rule pehle match kare wahi faisla karta hai.')}</p>
      {dom('emp', t('Employee domain', 'Employee domain'))}
      {dom('res', t('Resource domain', 'Resource domain'))}
      <label className="il-tog">{t('Operation', 'Operation')}{' '}
        <select value={s.op} onChange={up('op')}><option>READ</option><option>WRITE</option></select>
      </label>
      <label className="il-tog"><input type="checkbox" checked={s.fresh} onChange={up('fresh')} /> {t('Authorization is fresh', 'Authorization fresh hai')}</label>
      <label className="il-tog"><input type="checkbox" checked={s.revoked} onChange={up('revoked')} /> {t('Capability revoked', 'Capability revoked hai')}</label>
      <label className="il-tog"><input type="checkbox" checked={s.approved} onChange={up('approved')} /> {t('Human approval given', 'Human approval mil gaya')}</label>
      <Stats items={[[t('Decision', 'Faisla'), verdict]]} />
      <p aria-live="polite">{hi ? h : en}</p>
    </div>
  );
}

/* quota lease calculator, section 20 */
export function leases(pool, reserve, w) {
  const total = w.reduce((a, b) => a + b, 0);
  const normal = pool * (1 - reserve / 100);
  return { normal, cells: w.map((x) => (normal * x) / total), reserve: (pool * reserve) / 100 };
}
function QuotaCalc({ t }) {
  const [pool, setPool] = useState(24);
  const [res, setRes] = useState(10);
  const [wa, setWa] = useState(40);
  const [wb, setWb] = useState(35);
  const [wc, setWc] = useState(25);
  const r = leases(pool, res, [wa, wb, wc]);
  const gap = Math.max(0, 23 - r.normal);
  return (
    <div className="il-card">
      <h3>{t('Quota lease calculator', 'Quota lease calculator')}</h3>
      <Slider label={t('Provider pool', 'Provider pool')} min={6} max={60} v={pool} set={setPool} unit="M TPM" />
      <Slider label={t('Reserve', 'Reserve')} min={0} max={30} v={res} set={setRes} unit="%" />
      <Slider label={t('Weight Cell A', 'Cell A weight')} min={5} max={100} v={wa} set={setWa} />
      <Slider label={t('Weight Cell B', 'Cell B weight')} min={5} max={100} v={wb} set={setWb} />
      <Slider label={t('Weight Cell C', 'Cell C weight')} min={5} max={100} v={wc} set={setWc} />
      <Stats items={[
        ['Cell A', r.cells[0].toFixed(2) + 'M'], ['Cell B', r.cells[1].toFixed(2) + 'M'], ['Cell C', r.cells[2].toFixed(2) + 'M'],
        [t('Reserve', 'Reserve'), r.reserve.toFixed(2) + 'M'], [t('Normal total', 'Normal total'), r.normal.toFixed(2) + 'M'],
        [t('Shortfall vs 23M demand', '23M demand ke mukable kami'), gap.toFixed(2) + 'M'],
      ]} />
      <p aria-live="polite">{gap > 0
        ? t('Short. Raise approved capacity, cut demand or shed low-priority work; do not spend the emergency reserve automatically.', 'Kami hai. Approved capacity badhao, demand ghatao ya low-priority kaam shed karo; emergency reserve apne-aap kharch mat karo.')
        : t('Normal allocation covers the raw 23M demand. Check provider-adjusted demand and other quota dimensions too.', 'Normal allocation raw 23M demand cover karti hai. Provider-adjusted demand aur baaki quota dimensions bhi dekho.')}</p>
    </div>
  );
}

/* control plane scalability, section 35 */
export function scale({ R, C, N, P, T, svc, mb, poll, rel }) {
  const checks = R * C, renew = (N * P) / T;
  const full = (svc * mb * 86400) / poll, cond = svc * mb * rel;
  return { checks, renew, ratio: checks / renew, cut: (1 - renew / checks) * 100, full, cond };
}
function ScaleCalc({ t }) {
  const [R, setR] = useState(41.67);
  const [C, setC] = useState(2);
  const [N, setN] = useState(3);
  const [P, setP] = useState(1);
  const [T, setT] = useState(10);
  const [svc, setSvc] = useState(30);
  const [mb, setMb] = useState(2);
  const [poll, setPoll] = useState(30);
  const [rel, setRel] = useState(10);
  const x = scale({ R, C, N, P, T, svc, mb, poll, rel });
  return (
    <div className="il-card">
      <h3>{t('Scalability calculators', 'Scalability calculators')}</h3>
      <Slider label={t('Peak RPS', 'Peak RPS')} min={10} max={1000} step={0.01} v={R} set={setR} />
      <Slider label={t('LLM calls per request', 'LLM calls per request')} min={1} max={8} v={C} set={setC} />
      <Slider label={t('Cells', 'Cells')} min={1} max={30} v={N} set={setN} />
      <Slider label={t('Quota pools per cell', 'Quota pools per cell')} min={1} max={20} v={P} set={setP} />
      <Slider label={t('Lease renewal interval', 'Lease renewal interval')} min={5} max={30} v={T} set={setT} unit=" s" />
      <Stats items={[
        [t('Synchronous checks/s', 'Synchronous checks/s'), x.checks.toFixed(2)],
        [t('Lease renewals/s', 'Lease renewals/s'), x.renew.toFixed(2)],
        [t('Ratio', 'Ratio'), x.ratio.toFixed(2) + 'x'],
        [t('Check reduction', 'Checks mein kami'), x.cut.toFixed(2) + '%'],
      ]} />
      {x.cut < 0 && <p>{t('At this size, lease overhead exceeds per-call checks.', 'Is size par lease overhead per-call checks se zyada hai.')}</p>}
      <h4>{t('Configuration distribution', 'Configuration distribution')}</h4>
      <Slider label={t('Consuming services', 'Consuming services')} min={1} max={200} v={svc} set={setSvc} />
      <Slider label={t('Snapshot size', 'Snapshot size')} min={1} max={20} v={mb} set={setMb} unit=" MB" />
      <Slider label={t('Poll interval', 'Poll interval')} min={5} max={300} step={5} v={poll} set={setPoll} unit=" s" />
      <Slider label={t('Real releases per day', 'Real releases per day')} min={1} max={100} v={rel} set={setRel} />
      <Stats items={[
        [t('Full snapshot every poll', 'Har poll par poora snapshot'), (x.full / 1000).toFixed(1) + ' GB/day'],
        [t('Conditional download', 'Conditional download'), (x.cond / 1000).toFixed(2) + ' GB/day'],
        [t('Saving', 'Bachat'), (100 * (1 - x.cond / x.full)).toFixed(2) + '%'],
      ]} />
    </div>
  );
}

/* availability, section 32 */
export function availability(list) {
  return list.reduce((a, b) => a * b, 1);
}
function Availability({ t }) {
  const [a, setA] = useState(99.99);
  const [b, setB] = useState(99.99);
  const combined = availability([a / 100, b / 100]);
  const down = 30 * 24 * 60 * (1 - combined);
  return (
    <div className="il-card">
      <h3>{t('Why mandatory synchronous dependencies hurt', 'Mandatory synchronous dependency kyun nuksaan karti hai')}</h3>
      <Slider label={t('Component 1', 'Component 1')} min={99} max={99.999} step={0.001} v={a} set={setA} unit="%" />
      <Slider label={t('Component 2', 'Component 2')} min={99} max={99.999} step={0.001} v={b} set={setB} unit="%" />
      <Stats items={[
        [t('Combined availability', 'Combined availability'), (combined * 100).toFixed(4) + '%'],
        [t('Downtime per 30 days', '30 din mein downtime'), down.toFixed(2) + ' min'],
      ]} />
      <p className="il-mute">{t('Assumes independent failures; shared dependencies make real numbers worse.', 'Maanta hai ki failures independent hain; shared dependencies asli numbers aur kharab karti hain.')}</p>
    </div>
  );
}

/* failure desk, section 31 */
const FAILS = [
  ['Control plane outage', 'Control plane band', 'Degraded', 'Eligible read-only work continues on valid snapshots and capacity', 'Valid snapshots aur capacity par eligible read-only kaam chalta rehta hai', 'New uncontrolled changes, or work needing unavailable fresh authorization', 'Naye uncontrolled changes, ya wo kaam jise fresh authorization chahiye'],
  ['Kafka outage', 'Kafka band', 'Degraded', 'Cells poll for desired state; the outbox retains events', 'Cells desired state poll karti hain; outbox events rakhta hai', 'Assuming every cell received an emergency revocation', 'Maan lena ki har cell ko emergency revocation mil gaya'],
  ['Configuration expired', 'Configuration expire ho gayi', 'Restricted', 'Stop workloads that depend on the expired policy', 'Expired policy par nirbhar workloads rok do', 'New execution relying on expired authorization', 'Expired authorization par nayi execution'],
  ['Quota coordinator unavailable', 'Quota coordinator unavailable', 'Degraded', 'Spend only the valid, unexhausted lease', 'Sirf valid, bachi hui lease kharch karo', 'Inventing unlimited capacity', 'Unlimited capacity khud bana lena'],
  ['Invalid signature', 'Invalid signature', 'Quarantined', 'Reject the candidate; keep the prior valid config if permitted', 'Candidate reject karo; permitted ho to pichhli valid config rakho', 'Activating an untrusted artifact', 'Untrusted artifact activate karna'],
  ['Protection Cell B down', 'Protection Cell B band', 'Partial outage', 'Cells A and C may continue if shared dependencies are healthy', 'Shared dependencies theek hon to Cells A aur C chal sakti hain', 'Unauthorized migration of Protection work', 'Protection kaam ka unauthorized migration'],
];
function FailureDesk({ t, hi }) {
  const [i, setI] = useState(0);
  const f = FAILS[i];
  return (
    <div className="il-card">
      <h3>{t('Failure desk', 'Failure desk')}</h3>
      <div className="il-chips2">
        {FAILS.map((x, k) => (
          <button type="button" key={k} aria-pressed={i === k} onClick={() => setI(k)}>{hi ? x[1] : x[0]}</button>
        ))}
      </div>
      <Stats items={[[t('Status', 'Status'), f[2]]]} />
      <p><b>{t('Expected: ', 'Hona chahiye: ')}</b>{hi ? f[4] : f[3]}</p>
      <p><b>{t('Must never happen: ', 'Kabhi nahi hona chahiye: ')}</b>{hi ? f[6] : f[5]}</p>
    </div>
  );
}

/* rollback vs revoke, section 17 */
function Rollback({ t }) {
  const [step, setStep] = useState(0);
  const states = [
    ['42', t('Safe settings. Cheap model only.', 'Safe settings. Sirf sasta model.'), '105', t('none', 'koi nahi')],
    ['43', t('Expensive model enabled by mistake.', 'Mehenga model galti se on ho gaya.'), '105', t('none', 'koi nahi')],
    ['43', t('Incident: model revoked, emergency epoch raised.', 'Incident: model revoked, emergency epoch badha.'), '106', t('expensive model', 'mehenga model')],
    ['44', t('Safe preferences restored as a NEW version, revocation kept.', 'Safe preferences NAYE version ki tarah lauti, revocation bani rahi.'), '106', t('expensive model', 'mehenga model')],
  ];
  const [v, text, epoch, revoked] = states[step];
  return (
    <div className="il-card">
      <h3>{t('Rollback keeps the revocation', 'Rollback revocation ko nahi hatata')}</h3>
      <Stats items={[[t('Config version', 'Config version'), v], [t('Revocation epoch', 'Revocation epoch'), epoch], [t('Revoked', 'Revoked'), revoked]]} />
      <p aria-live="polite">{text}</p>
      <div className="il-chips2">
        <button type="button" onClick={() => setStep((s) => (s + 1) % 4)}>
          {step === 3 ? t('Start over', 'Phir se shuru karo') : t('Next step →', 'Agla step →')}
        </button>
      </div>
    </div>
  );
}

const EXTRAS = {
  14: PolicySim, 17: Rollback, 20: QuotaCalc, 31: FailureDesk, 32: Availability, 35: ScaleCalc,
};
const jumps = [2, 3, 9, 12, 14, 16, 17, 20, 21, 31, 35, 39, 40];

export default function ControlPlaneLab() {
  const hi = useHinglish();
  const t = (en, h) => (hi ? h : en);
  return (
    <SectionLayout
      groups={navigation[hi ? 'hi' : 'en']}
      storageKey="problem-side"
      title="Problem"
      picker={hi ? 'Chapter chunein' : 'Choose a chapter'}
      sectionPicker={hi ? 'Section chunein' : 'Choose a section'}
    >
    <div className="wrap il" lang={hi ? 'hi-Latn' : 'en'} style={{ overflowWrap: 'anywhere' }}>
      <Breadcrumb>
        <Link to="/">Home</Link> › <Link to="/problem">Problem</Link> › V5.02 Control plane
      </Breadcrumb>
      <header className="il-hero">
        <small>V5.02 · <Link to="/problem/overview">{t('Enterprise AI Platform V3', 'Enterprise AI Platform V3')}</Link> · Principal Architect</small>
        <h1 className="page">Centralized AI Control Plane Architecture</h1>
        <p className="lead">
          {t(
            'Five bank departments, three execution cells, one set of rules. How do you govern models, tools, policies and quota centrally without putting head office in every request?',
            'Bank ke paanch departments, teen execution cells, rules ek jaise. Models, tools, policies aur quota ko central govern karo, par har request mein head office ko mat ghusao. Kaise?',
          )}
        </p>
        <p className="il-mute">
          {t(
            'Reference architecture. Numbers, SLOs and costs are illustrative; code is not a tested implementation.',
            'Reference architecture. Numbers, SLOs aur costs illustrative hain; code tested implementation nahi hai.',
          )}
        </p>
        <nav className="il-toc" aria-label={t('Sections', 'Sections')}>
          {jumps.map((n) => (
            <button type="button" key={n} onClick={() => document.getElementById('cp-' + n)?.scrollIntoView()}>
              {n}. {controlPlaneTopics[n - 1].title.split(' — ').filter((x) => !/^V5\.02/.test(x))[0]}
            </button>
          ))}
        </nav>
      </header>
      {controlPlaneTopics.map(({ n, id, title, body }) => {
        const Extra = EXTRAS[n];
        return (
          <Sec key={id} id={id} n={n} title={title}>
            <ProblemReview id={id} hi={hi} />
            <Walk n={n} hi={hi} />
            {Extra && <Extra t={t} hi={hi} />}
            <Reading body={body} lab={id} hi={hi} />
          </Sec>
        );
      })}
    </div>
    </SectionLayout>
  );
}
