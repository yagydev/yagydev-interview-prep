import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Slider } from './labKit.jsx';
import reviews from '../data/problemReviews.json';

export function ProblemReview({ id, hi }) {
  const item = reviews[id];
  if (!item) return null;
  const [question, answer] = item[hi ? 'hi' : 'en'];
  return (
    <details className="il-card problem-review">
      <summary style={{ cursor: 'pointer' }}>
        <strong>{hi ? 'Architect se sawaal' : 'Architecture review'}</strong> ·{' '}
        {question}
      </summary>
      <p>{answer}</p>
    </details>
  );
}

export function CapacityReview({ hi }) {
  const [pool, setPool] = useState(24);
  const [share, setShare] = useState(25);
  const usable = pool * 0.9;
  const remaining = usable * (1 - share / 100);
  const capacity = [
    (remaining * 40) / 75,
    (remaining * 35) / 75,
    (usable * share) / 100,
  ];
  const demand = [6.9, 4.6, 11.5];
  const short = demand.some((need, i) => capacity[i] + 1e-8 < need);
  return (
    <section className="il-card">
      <h2>
        {hi
          ? 'Salary day pe Cell C kyun ruk gaya?'
          : 'Why did Cell C stall on payday?'}
      </h2>
      <p>
        {hi
          ? 'V5.04 ke 23 million tokens per minute ko A, B aur C mein 30%, 20% aur 50% baanto. Is exercise mein 10% emergency reserve hai. C ka share badalne par baaki quota A aur B ko 40:35 mein milta hai. Koi cell doosre ka quota borrow nahi kar sakta.'
          : 'Split the V5.04 peak of 23 million tokens per minute across A, B and C in a 30%, 20%, 50% mix. In this exercise 10% stays in reserve. After C takes its share, A and B divide the remainder in a 40:35 ratio. Cells cannot borrow unused quota.'}
      </p>
      <Slider
        label={hi ? 'Kul quota' : 'Total quota'}
        v={pool}
        set={setPool}
        min={6}
        max={60}
        unit="M TPM"
      />
      <Slider
        label={hi ? 'C ka usable quota share' : 'C’s share of usable quota'}
        v={share}
        set={setShare}
        min={5}
        max={90}
        unit="%"
      />
      <div aria-live="polite">
        <strong>
          {hi ? 'Reserve ke baad' : 'After reserve'} · {usable.toFixed(1)}M TPM
        </strong>
        {capacity.map((amount, i) => (
          <p key={i}>
            Cell {'ABC'[i]} · {amount.toFixed(2)}M / {demand[i]}M{' '}
            {hi ? 'ki demand' : 'requested'} ·{' '}
            <b>
              {amount + 1e-8 < demand[i]
                ? hi
                  ? 'Kami'
                  : 'Shortfall'
                : hi
                  ? 'Bacha'
                  : 'Spare'}{' '}
              {Math.abs(amount - demand[i]).toFixed(2)}M
            </b>
          </p>
        ))}
        <p>
          {usable < 23
            ? hi
              ? 'Total quota kam hai. Sirf shares badalne se kaam nahi chalega. 30M try karo.'
              : 'Redistribution alone cannot cover demand. Try a 30M pool.'
            : short
              ? hi
                ? 'Total quota kaafi hai. Jis cell mein kami hai uska share badhao. 30M pe C ko 45% dekar dekho.'
                : 'The pool is large enough. Shift quota toward the constrained cell. Try 45% for C at 30M.'
              : hi
                ? 'Teenon ki demand cover hui. Ab burst aur zone failure test karo.'
                : 'All three fit. Test bursts and zone loss before committing to a latency target.'}
        </p>
      </div>
      <Link to="/problem/control-plane#cp-20">V5.02 · Control plane</Link> ·{' '}
      <Link to="/problem/cell-execution#cell-31">V5.03 · Cells</Link> ·{' '}
      <Link to="/problem/gateway-routing#gw-29">V5.04 · Sizing</Link>
    </section>
  );
}
