import { Link } from 'react-router-dom';

/* "AI in 18 pictures": an original one-page visual revision sheet, zero to agents.
   Each panel: a small sketch, a story line, the line to say, and where to go deeper. */

const S = ({ children }) => <svg viewBox="0 0 200 110" role="img" aria-hidden="true" className="sk">{children}</svg>;
const box = (x, y, w, h, t, c = '#1d1d1b', fill = 'none') => <g><rect x={x} y={y} width={w} height={h} rx="8" fill={fill} stroke={c} strokeWidth="2" />{t && <text x={x + w / 2} y={y + h / 2 + 4} textAnchor="middle">{t}</text>}</g>;
const arrow = (x1, y1, x2, y2) => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1d1d1b" strokeWidth="2" markerEnd="url(#ah)" />;
const Defs = () => <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#1d1d1b" /></marker></defs></svg>;
const dot = (x, y, r = 6, f = '#ffd60a') => <circle cx={x} cy={y} r={r} fill={f} stroke="#1d1d1b" strokeWidth="2" />;

const P = [
  { t: 'What is AI, really?', s: 'Software that does things we used to think needed a person: recognise, predict, write, decide.', say: 'AI is pattern-finding software, not a mind.', to: '/book/8-llm-fundamentals',
    d: <S>{box(20, 30, 60, 50, 'input')}{arrow(84, 55, 112, 55)}<circle cx="140" cy="55" r="26" fill="#ffd60a" stroke="#1d1d1b" strokeWidth="2" /><text x="140" y="59" textAnchor="middle">AI</text>{arrow(168, 55, 192, 55)}</S> },
  { t: 'Rules vs learning', s: 'Old way: a person writes if-this-then-that. New way: show thousands of examples and let the machine find the rule.', say: 'We stopped writing rules and started showing examples.', to: '/book/38-ml-foundations-and-fine-tuning-lora',
    d: <S>{box(10, 20, 80, 70)}<text x="50" y="45" textAnchor="middle">if rain</text><text x="50" y="65" textAnchor="middle">→ umbrella</text><text x="100" y="60" textAnchor="middle" className="big">vs</text>{[0, 1, 2, 3, 4, 5].map(i => dot(125 + (i % 3) * 25, 40 + Math.floor(i / 3) * 30, 7, i % 2 ? '#80ed99' : '#4cc9f0'))}</S> },
  { t: 'A model = a pattern it found', s: 'Training squeezes many examples into one compact pattern. The model is that pattern, saved as numbers.', say: 'A model is a saved pattern, not a database of answers.', to: '/book/12-llm-glossary',
    d: <S>{[[20, 80], [40, 70], [60, 62], [80, 50], [100, 46], [120, 36], [140, 30], [160, 22]].map(([x, y], i) => dot(x, y + (i % 2 ? 8 : -4), 4, '#4cc9f0'))}<path d="M15 85 Q90 45 180 15" fill="none" stroke="#f72585" strokeWidth="3" /></S> },
  { t: 'Three ways a machine learns', s: 'Supervised: examples with answers. Unsupervised: find groups on its own. Reinforcement: try, get a reward, try better.', say: 'Labels, groups, or rewards.', to: '/book/38-ml-foundations-and-fine-tuning-lora',
    d: <S>{box(8, 30, 56, 50, 'labels')}{box(72, 30, 56, 50, 'groups')}{box(136, 30, 56, 50, 'reward')}</S> },
  { t: 'How learning actually happens', s: 'Guess, measure how wrong, nudge every number a little to be less wrong, repeat millions of times.', say: 'Guess, check, nudge, repeat.', to: '/book/38-ml-foundations-and-fine-tuning-lora',
    d: <S><path d="M20 20 Q60 100 100 80 T180 90" fill="none" stroke="#1d1d1b" strokeWidth="2" />{dot(40, 52)}{dot(70, 82)}{dot(100, 80, 8, '#80ed99')}<text x="118" y="30">less wrong</text></S> },
  { t: 'Neural networks', s: 'Layers of tiny calculators. Each passes a weighted signal forward; training tunes the weights.', say: 'Many small weighted sums stacked in layers.', to: '/book/8-llm-fundamentals',
    d: <S>{[0, 1, 2].map(c => [0, 1, 2].map(r => dot(40 + c * 60, 25 + r * 30, 8, c === 1 ? '#ffd60a' : '#4cc9f0')))}{[0, 1, 2].map(a => [0, 1, 2].map(b => <line key={a + '' + b} x1="48" y1={25 + a * 30} x2="92" y2={25 + b * 30} stroke="#1d1d1b" strokeWidth=".8" />))}{[0, 1, 2].map(a => [0, 1, 2].map(b => <line key={'r' + a + b} x1="108" y1={25 + a * 30} x2="152" y2={25 + b * 30} stroke="#1d1d1b" strokeWidth=".8" />))}</S> },
  { t: 'Deep learning: same idea, way bigger', s: 'More layers, more data, more compute. The idea did not change; the scale did, and new abilities appeared.', say: 'Same recipe, much bigger pot.', to: '/book/8-llm-fundamentals',
    d: <S>{[0, 1, 2, 3, 4, 5, 6].map(i => <rect key={i} x={20 + i * 24} y={20 + (i % 2) * 4} width="16" height="66" rx="4" fill={i % 2 ? '#c77dff' : '#4cc9f0'} stroke="#1d1d1b" strokeWidth="1.5" />)}</S> },
  { t: 'Words become numbers', s: 'Text is cut into tokens, and each token becomes a list of numbers (a vector). Similar meanings sit close together.', say: 'Tokens in, vectors out; close means similar.', to: '/book/36-embeddings-hybrid-search-and-vector-databases',
    d: <S><text x="10" y="30">“wheat rust”</text>{arrow(60, 40, 60, 60)}<text x="10" y="80">[0.21, -0.7, 0.05 …]</text>{dot(160, 35, 6, '#80ed99')}{dot(172, 45, 6, '#80ed99')}{dot(140, 85, 6, '#f72585')}<text x="128" y="20" className="sm">close = similar</text></S> },
  { t: 'Attention: who should I listen to?', s: 'For each word, the model decides which earlier words matter most and mixes in their meaning.', say: 'Each token looks back and weighs what matters.', to: '/book/8-llm-fundamentals',
    d: <S>{['The', 'crop', 'was', 'dry', 'so', 'it'].map((w, i) => <text key={w} x={10 + i * 32} y="85">{w}</text>)}<path d="M180 70 Q120 10 30 70" fill="none" stroke="#f72585" strokeWidth="3" /><path d="M180 70 Q150 40 110 70" fill="none" stroke="#1d1d1b" strokeWidth="1" strokeDasharray="4 3" /></S> },
  { t: 'An LLM is a next-word guesser', s: 'It scores every possible next token, picks one, adds it, and repeats. Long answers are many small guesses.', say: 'Predict one token, append, repeat.', to: '/book/8-llm-fundamentals',
    d: <S><text x="10" y="40">Sow wheat in …</text>{box(10, 55, 70, 20)}<rect x="10" y="55" width="56" height="20" rx="6" fill="#80ed99" /><text x="90" y="70">November 72%</text>{box(10, 82, 70, 18)}<rect x="10" y="82" width="18" height="18" rx="6" fill="#ffd60a" /><text x="90" y="96">March 11%</text></S> },
  { t: 'How an LLM is raised', s: 'Pre-training reads the internet to learn language. Fine-tuning teaches it to follow instructions. Feedback teaches what people prefer.', say: 'Read everything, learn to follow, learn to please.', to: '/book/38-ml-foundations-and-fine-tuning-lora',
    d: <S>{box(5, 70, 60, 30, 'read', '#1d1d1b', '#4cc9f0')}{box(70, 45, 60, 30, 'follow', '#1d1d1b', '#ffd60a')}{box(135, 20, 60, 30, 'prefer', '#1d1d1b', '#80ed99')}</S> },
  { t: 'Prompts, memory limits, confident lies', s: 'The prompt is all it sees; the context window is its short-term memory; when it doesn’t know, it can still sound sure.', say: 'It only knows the window, and fluent is not the same as true.', to: '/book/7-llm-evaluation-guardrails',
    d: <S>{box(8, 15, 150, 80)}<text x="18" y="40">prompt</text><text x="18" y="60">context window</text><text x="18" y="82" className="sm">(everything else: forgotten)</text><text x="166" y="62" className="big">🤥</text></S> },
  { t: 'RAG: give it an open book', s: 'Before answering, fetch the right pages from your documents and put them in the prompt, with sources.', say: 'Retrieve first, then answer with citations.', to: '/book/3-rag-reference-architecture-three-planes',
    d: <S>{box(10, 30, 50, 50, 'docs', '#1d1d1b', '#fff')}{arrow(62, 55, 92, 55)}{box(94, 35, 40, 40, 'top 5')}{arrow(136, 55, 160, 55)}<circle cx="178" cy="55" r="16" fill="#ffd60a" stroke="#1d1d1b" strokeWidth="2" /><text x="178" y="59" textAnchor="middle" className="sm">LLM</text></S> },
  { t: 'Beyond text: images, audio, video', s: 'The same idea works on pixels and sound: turn them into tokens, and one model can see, hear and speak.', say: 'Everything can become tokens.', to: '/book/12-llm-glossary',
    d: <S>{box(15, 30, 45, 45)}{box(78, 30, 45, 45)}{box(141, 30, 45, 45)}<text x="37" y="61" textAnchor="middle" className="big">🖼</text><text x="100" y="61" textAnchor="middle" className="big">🎙</text><text x="163" y="61" textAnchor="middle" className="big">🎞</text></S> },
  { t: 'Tools: giving the brain hands', s: 'The model can ask your code to call an API, search, or calculate, then read the result and continue.', say: 'The model chooses the tool; your code runs it.', to: '/book/13-mcp-agents-glossary',
    d: <S><circle cx="45" cy="55" r="24" fill="#ffd60a" stroke="#1d1d1b" strokeWidth="2" /><text x="45" y="59" textAnchor="middle">LLM</text>{arrow(72, 45, 118, 30)}{arrow(72, 55, 118, 55)}{arrow(72, 65, 118, 82)}<text x="122" y="34">weather API</text><text x="122" y="59">search</text><text x="122" y="86">calculator</text></S> },
  { t: 'Agents: an LLM in a loop with a goal', s: 'Think, act with a tool, look at the result, decide again, until the goal is met or a limit is hit.', say: 'Plan, act, observe, repeat, with limits.', to: '/book/40-agent-frameworks-patterns',
    d: <S><circle cx="100" cy="55" r="38" fill="none" stroke="#1d1d1b" strokeWidth="2" strokeDasharray="6 4" /><text x="100" y="22" textAnchor="middle">think</text><text x="148" y="60">act</text><text x="100" y="100" textAnchor="middle">observe</text><text x="30" y="60">decide</text>{dot(100, 55, 10)}</S> },
  { t: 'Teams of agents, and one plug for every tool', s: 'Specialist agents hand work to each other; MCP gives every tool the same plug so any agent can use it.', say: 'Specialists hand off; MCP is the universal plug.', to: '/book/5-mcp-model-context-protocol',
    d: <S>{dot(40, 30, 12, '#4cc9f0')}{dot(40, 80, 12, '#c77dff')}{dot(85, 55, 12, '#80ed99')}{arrow(52, 34, 74, 50)}{arrow(52, 76, 74, 60)}{box(120, 35, 70, 40, 'MCP')}{arrow(98, 55, 118, 55)}</S> },
  { t: 'One request, the whole stack', s: 'App → gateway → orchestration → retrieval and tools → model → safety checks → answer, with tracing on every step.', say: 'The model is one box; the system is everything around it.', to: '/book/32-llm-application-architecture',
    d: <S>{['app', 'gate', 'flow', 'RAG', 'LLM', 'safe'].map((w, i) => <g key={w}>{box(4 + i * 33, 40, 28, 30)}<text x={18 + i * 33} y="59" textAnchor="middle" className="sm">{w}</text></g>)}<text x="100" y="95" textAnchor="middle" className="sm">traces on every step</text></S> },
];

export default function AiPictures() {
  return (
    <div className="pics">
      <Defs />
      <div className="pics-h">
        <p className="lead">Zero to agents in 18 pictures: no maths, just one picture, one story and one line to say for each step. Revise it top to bottom the night before; tap any panel to go deeper.</p>
        <button type="button" className="ghost" onClick={() => window.print()}>Print or save as PDF</button>
      </div>
      <ol className="pics-grid">
        {P.map((p, i) => (
          <li key={p.t} className="pic">
            <Link to={p.to} aria-label={(i + 1) + '. ' + p.t + ' — go deeper'}>
              <span className="pic-n">{i + 1}</span>
              <h3>{p.t}</h3>
              {p.d}
              <p>{p.s}</p>
              <p className="pic-say">“{p.say}”</p>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
