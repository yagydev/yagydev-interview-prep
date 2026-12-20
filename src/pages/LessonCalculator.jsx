import { useState } from 'react';
import { fmt } from './labKit.jsx';
export default function Calculator({
  n,
  t,
  exercise,
  precision = 2,
  overlap = false,
}) {
  const [calc, inputs, outputs] = exercise;
  const defaults = inputs.map((x) => x[2]);
  const [values, set] = useState(defaults);
  const change = (i, value) => {
    const next = values.slice();
    next[i] = value;
    if (overlap) next[2] = Math.min(next[2], next[1] - 50);
    set(next);
  };
  return (
    <div className="il-card" data-exercise={n}>
      {inputs.map(([en, hi, , min, max, step = 1], i) => (
        <label key={en} className="il-sl">
          <span>
            {t(en, hi)} · <b>{fmt(values[i], 6)}</b>
          </span>
          {Array.isArray(min) ? (
            <select
              value={values[i]}
              onChange={(e) => change(i, +e.target.value)}
            >
              {min.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          ) : (
            <input
              type="range"
              min={min}
              max={overlap && i === 2 ? Math.min(max, values[1] - 50) : max}
              step={step}
              value={values[i]}
              onChange={(e) => change(i, +e.target.value)}
            />
          )}
        </label>
      ))}
      <div className="il-kpis" aria-live="polite">
        {calc(values).map((v, i) => (
          <div key={i}>
            <b>{fmt(v, precision)}</b>
            <small>{outputs[i]}</small>
          </div>
        ))}
      </div>
      <button type="button" className="ghost" onClick={() => set(defaults)}>
        {t('Reset example', 'Phir se shuru karo')}
      </button>
    </div>
  );
}
