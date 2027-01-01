import React from 'react';
import { flows } from '../workflows/diagrams';

const colors = ['var(--cy)', 'var(--gr)', 'var(--pu)', 'var(--or)'];
function box(x: number, y: number, label: string, color = 0, w = 86, h = 32) {
  return (
    <g key={x + '-' + y}>
      <rect
        x={x - w / 2}
        y={y - h / 2}
        width={w}
        height={h}
        rx="6"
        fill={colors[color]}
        fillOpacity=".14"
        stroke={colors[color]}
      />
      <text x={x} y={y + 4}>
        {label}
      </text>
    </g>
  );
}

function FlowChart({ name }: { name: string }) {
  const { cells, arrows } = flows[name];
  const marker = React.useId().replace(/:/g, '');
  const x = (i: number) => 54 + 116 * (i % 3);
  const y = (i: number) => 28 + 56 * Math.floor(i / 3);
  return (
    <>
      <defs>
        <marker
          id={marker}
          viewBox="0 0 8 8"
          refX="7"
          refY="4"
          markerWidth="5"
          markerHeight="5"
          orient="auto"
        >
          <path fill="var(--mute)" d="M0 0L8 4L0 8Z" />
        </marker>
      </defs>
      {arrows.map(([a, b]) => {
        const dx = x(b) - x(a),
          dy = y(b) - y(a);
        const ratio = Math.min(45 / Math.abs(dx), 18 / Math.abs(dy));
        const offset = arrows.some(([u, v]) => u === b && v === a) ? Math.sign(dx) * 5 : 0;
        return (
          <line
            key={a + '-' + b}
            x1={x(a) + dx * ratio}
            y1={y(a) + dy * ratio + offset}
            x2={x(b) - dx * ratio}
            y2={y(b) - dy * ratio + offset}
            stroke="var(--mute)"
            strokeWidth="1.7"
            markerEnd={'url(#' + marker + ')'}
          />
        );
      })}
      {cells.map((label, i) => label && box(x(i), y(i), label, Math.floor(i / 3)))}
    </>
  );
}

function Matrix({ x, values }: { x: number; values: string[] }) {
  return (
    <>
      {values.map((v, i) =>
        box(x + (i % 3) * 46, 60 + Math.floor(i / 3) * 30, v, x < 100 ? 0 : 1, 42, 26),
      )}
    </>
  );
}

const inference = {
  Quantization: {
    caption: 'Illustrative scale 0.01. Round each weight divided by the scale to store an integer.',
    art: (
      <>
        <text x="84" y="28">
          FP16 · 16 bits
        </text>
        <text x="256" y="28">
          INT8 · 8 bits
        </text>
        <Matrix
          x={38}
          values={['0.42', '−0.1', '0.27', '0.31', '0.08', '−0.7', '0.05', '0.11', '0.93']}
        />
        <text x="170" y="97" fontSize="22">
          →
        </text>
        <Matrix x={210} values={['42', '−10', '27', '31', '8', '−70', '5', '11', '93']} />
        <text x="170" y="156">
          0.42 ÷ 0.01 = 42
        </text>
      </>
    ),
  },
  'Paged attention': {
    caption:
      'Logical sequences A and B occupy scattered physical blocks. Free blocks can serve new tokens.',
    art: (
      <>
        <text x="76" y="22">
          Logical KV
        </text>
        <text x="252" y="22">
          GPU blocks
        </text>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const x = 33 + (i % 3) * 40,
            y = 57 + Math.floor(i / 3) * 55;
          const slot = [0, 5, 2, 3, 1, 6][i];
          return (
            <path
              key={i}
              d={`M${x} ${y + 14} v${4 + i % 3 * 3} H${142 + i * 6} V${34 + Math.floor(slot / 3) * 43} H${210 + slot % 3 * 42} v6`}
              stroke={colors[Math.floor(i / 3)]}
              fill="none"
              opacity=".45"
            />
          );
        })}
        {['A1', 'A2', 'A3', 'B1', 'B2', 'B3'].map((v, i) =>
          box(33 + (i % 3) * 40, 57 + Math.floor(i / 3) * 55, v, i < 3 ? 0 : 1, 34, 28),
        )}
        {['A1', 'B2', 'A3', 'B1', 'Free', 'A2', 'B3', 'Free', 'Free'].map((v, i) =>
          box(
            210 + (i % 3) * 42,
            55 + Math.floor(i / 3) * 43,
            v,
            v === 'Free' ? 3 : v[0] === 'A' ? 0 : 1,
            38,
            30,
          ),
        )}
      </>
    ),
  },
  FlashAttention: {
    caption:
      'Process one tile at a time and update the running result. The attention calculation remains dense.',
    art: (
      <>
        <text x="82" y="23">
          Full scores
        </text>
        <text x="258" y="23">
          Tiled work
        </text>
        {[28, 204].map((x) =>
          Array.from({ length: 64 }, (_, i) => (
            <rect
              key={x + i}
              x={x + (i % 8) * 14}
              y={36 + Math.floor(i / 8) * 14}
              width="12"
              height="12"
              rx="2"
              fill={x === 28 ? colors[0] : colors[1]}
              opacity={x === 28 ? 0.35 + (i % 6) / 10 : i % 8 < 4 && i >= 32 ? 1 : 0.16}
            />
          )),
        )}
        <text x="170" y="98" fontSize="22">
          →
        </text>
      </>
    ),
  },
  'Continuous batching': {
    caption:
      'When B finishes, D fills its slot at the next step. A keeps generating without waiting.',
    art: (
      <>
        <text x="170" y="24">
          Decode steps →
        </text>
        {['AAAAAAA', 'BBDDDDD', 'CCCCEEE'].map((row, r) => (
          <g key={row}>
            <text x="30" y={60 + r * 37}>
              Slot {r + 1}
            </text>
            {Array.from(row, (v, i) =>
              box(76 + i * 38, 56 + r * 37, v, 'ABCDE'.indexOf(v) % 4, 33, 29),
            )}
          </g>
        ))}
      </>
    ),
  },
  'Speculative decoding': {
    caption:
      'The target accepts the first two draft tokens. After a rejection it corrects the next token and discards the suffix.',
    art: (
      <>
        {['Draft', 'Verify', 'Output'].map((v, i) => (
          <text key={v} x="40" y={38 + i * 49}>
            {v}
          </text>
        ))}
        {[
          ['A', 'B', 'C', 'D'],
          ['Keep', 'Keep', 'Reject', 'Drop'],
          ['A', 'B', 'X', ''],
        ].map((row, r) =>
          row.map(
            (v, i) => v && box(106 + i * 63, 34 + r * 49, v, r === 0 ? 0 : i < 2 ? 1 : 3, 56),
          ),
        )}
      </>
    ),
  },
};

export function TopicDiagram({ name }: { name: string }) {
  const diagram = inference[name as keyof typeof inference];
  const caption = diagram?.caption ?? flows[name]?.caption;
  if (!caption) return null;
  return (
    <figure className="sim-visual">
      <svg viewBox="0 0 340 168" role="img" aria-label={name + ' — ' + caption}>
        {diagram?.art ?? <FlowChart name={name} />}
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
