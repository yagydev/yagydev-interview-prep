import { useState, useEffect } from 'react';
import frames from '../data/platformFrames.json';

export default function PlatformSimulation({
  figure,
  guide,
  src,
  caption,
  hi,
}) {
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [seconds, setSeconds] = useState(8);
  const list = frames[figure];
  const frame = list[position];
  const step = guide.steps[frame.step - 1];
  const end = position === list.length - 1;
  const lang = hi ? 'hi' : 'en';
  const [x, y, width, height] = frame.box;
  function seek(index) {
    setPlaying(false);
    setPosition(index);
  }
  useEffect(() => {
    if (!playing) return;
    if (end) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setPosition(position + 1), seconds * 1000);
    return () => clearTimeout(timer);
  }, [playing, position, end, seconds, hi]);
  return (
    <figure className="ps-player">
      <div
        className="ps-stage"
        style={{ maxWidth: (guide.width / guide.height) * 52 + 'vh' }}
      >
        <img
          width={guide.width}
          height={guide.height}
          src={src}
          alt={caption}
          aria-describedby={'steps-' + figure}
        />
        {list.map(({ box: [l, t, w, h], en, hi: hin }, index) => {
          // A workflow can return to the same node. Keep a single clickable target there.
          if (
            list.findIndex(
              (other) => other.box[0] === l && other.box[1] === t,
            ) !== index
          )
            return null;
          const active = x === l && y === t;
          return (
            <button
              type="button"
              key={index}
              className="ps-target"
              aria-current={active ? 'step' : undefined}
              aria-label={active ? frame[lang] : hi ? hin : en}
              onClick={() => seek(active ? position : index)}
              style={{
                left: (l / guide.width) * 100 + '%',
                top: (t / guide.height) * 100 + '%',
                width: (w / guide.width) * 100 + '%',
                height: (h / guide.height) * 100 + '%',
              }}
            />
          );
        })}
      </div>
      <div className="ps-panel">
        <div className="ps-buttons">
          <button type="button" onClick={() => seek(0)}>
            {hi ? 'Shuru se' : 'Reset'}
          </button>
          <button
            type="button"
            disabled={!position}
            onClick={() => seek(position - 1)}
          >
            ← {hi ? 'Peechhe' : 'Back'}
          </button>
          <button
            type="button"
            className="ps-play"
            onClick={() => {
              if (end) setPosition(0);
              setPlaying(!playing);
            }}
          >
            {playing
              ? hi
                ? 'Ⅱ Roko'
                : 'Ⅱ Pause'
              : end
                ? hi
                  ? '↻ Dobara'
                  : '↻ Replay'
                : hi
                  ? '▶ Chalao'
                  : '▶ Play'}
          </button>
          <button
            type="button"
            disabled={end}
            onClick={() => seek(position + 1)}
          >
            {hi ? 'Aage' : 'Next'} →
          </button>
          <select
            value={seconds}
            aria-label={hi ? 'Har step ka samay' : 'Time per step'}
            onChange={(e) => setSeconds(Number(e.target.value))}
          >
            {[3, 8, 15].map((n) => (
              <option key={n} value={n}>
                {n}s
              </option>
            ))}
          </select>
        </div>
        <label className="ps-scrub">
          {hi ? 'Kadam' : 'Step'} {position + 1} / {list.length}
          <input
            type="range"
            min={1}
            max={list.length}
            value={position + 1}
            onChange={(e) => seek(Number(e.target.value) - 1)}
          />
        </label>
        <div className="ps-detail" aria-live="polite" aria-atomic="true">
          <svg
            viewBox={frame.box.join(' ')}
            aria-hidden="true"
            style={{ aspectRatio: width + '/' + height }}
          >
            <image href={src} width={guide.width} height={guide.height} />
          </svg>
          <div>
            <strong>{step.component}</strong>
            {frame[lang]}
          </div>
        </div>
        <details>
          <summary>
            {hi ? 'Is step ki zaroorat kyun hai?' : 'Why is this step needed?'}
          </summary>
          {step[lang]}
        </details>
      </div>
      <a href={src} target="_blank" rel="noreferrer">
        {hi ? 'Poora diagram kholo' : 'Open full-size diagram'} ↗
      </a>
      <figcaption lang="en">{caption}</figcaption>
    </figure>
  );
}
