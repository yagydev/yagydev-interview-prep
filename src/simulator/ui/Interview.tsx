import { useEffect, useState } from 'react';
import { markDay } from '../../progress.js';
import type { Architecture } from '../core/types';
import type { Settings } from '../inference/model';
import { interview } from '../workflows/interview';
import type { Topic } from '../workflows/catalog';

export function Interview({ graph, topic }: { graph: Architecture<Settings>; topic: Topic }) {
  const [questions] = useState(() => interview(graph));
  const key = topic + '-simulator-lab-v1';
  const [best, save] = useState(() => {
    try {
      return Number(localStorage.getItem(key)) || 0;
    } catch {
      return 0;
    }
  });
  const [index, go] = useState(-1);
  const [until, time] = useState(0);
  const [now, tick] = useState(Date.now);
  const [pick, choose] = useState('');
  const [scores, set] = useState<boolean[]>([]);
  const q = questions[index];
  const seconds = Math.max(0, Math.ceil((until - now) / 1000));
  const expired = !!until && !seconds;
  useEffect(() => {
    if (!until || !q || expired) return;
    const timer = setInterval(() => tick(Date.now()), 500);
    return () => clearInterval(timer);
  }, [until, q, expired]);
  function start(minutes: number) {
    const t = Date.now();
    tick(t);
    time(minutes ? t + minutes * 60000 : 0);
    go(0);
    choose('');
    set([]);
  }
  function advance(ok: boolean) {
    const result = [...scores, ok];
    set(result);
    choose('');
    go(index + 1);
    if (result.length === questions.length) {
      const high = Math.max(best, result.filter(Boolean).length);
      save(high);
      markDay();
      try {
        localStorage.setItem(key, String(high));
      } catch {
        /* private browser */
      }
    }
  }
  return (
    <section className="sim-detail">
      <h2>Principal architect interview</h2>
      {!q || expired ? (
        <>
          {index >= 0 && (
            <p role="status">
              {expired && q ? 'Time expired' : 'Complete'} · Trace questions{' '}
              {scores.slice(0, 4).filter(Boolean).length}/4 · Spoken answers meeting the rubric{' '}
              {scores.slice(4).filter(Boolean).length}/3
            </p>
          )}
          <p>
            Four trace questions and three spoken design challenges. Score your own spoken answers
            against the prompts. Best completed score on this device: {best}/7.
          </p>
          <div className="sim-bar">
            <button className="sim-primary" onClick={() => start(10)}>
              Start 10-minute interview
            </button>
            <button onClick={() => start(0)}>Untimed practice</button>
          </div>
        </>
      ) : (
        <>
          <small>
            Question {index + 1} of {questions.length} ·{' '}
            {until
              ? Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0') + ' remaining'
              : 'Untimed'}
          </small>
          <h3>{q.prompt}</h3>
          <div className="sim-bar">
            {q.choices
              ? q.choices.map((label) => (
                  <button
                    key={label}
                    disabled={!!pick}
                    aria-pressed={label === pick}
                    onClick={() => choose(label)}
                  >
                    {label}
                  </button>
                ))
              : !pick && <button onClick={() => choose('spoken')}>Reveal review criteria</button>}
          </div>
          {pick && (
            <>
              <p role="status">
                {q.choices
                  ? pick === q.answer
                    ? 'Correct · '
                    : 'Expected · '
                  : 'Include this point and address each part of the prompt · '}
                {q.answer}{' '}
                {index === 3 && 'Multiply requests per second by latency in seconds, then round up.'}
              </p>
              <div className="sim-bar">
                {q.choices ? (
                  <button onClick={() => advance(pick === q.answer)}>Continue</button>
                ) : (
                  <>
                    <button onClick={() => advance(true)}>Covered all points</button>
                    <button onClick={() => advance(false)}>Needs practice</button>
                  </>
                )}
              </div>
            </>
          )}
        </>
      )}
    </section>
  );
}
