import { Link } from 'react-router-dom';

/* "Everything you need to know about AI": zero to agents in 18 hand-drawn style panels,
   a staircase header, pastel panels and a snake path (1→3, 6←4, 7→9, 12←10, 13→15, 18←16). */

const INK = '#2b2b2b';
const C = { y: '#ffe7a3', b: '#cfe8ff', g: '#d6f5d6', p: '#e6dcff', k: '#ffd6e0', o: '#ffe0c2', c: '#c9f2f2' };
const Ah = () => <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true"><defs>
  <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill={INK} /></marker></defs></svg>;

/* drawing helpers (viewBox 320 x 172) */
const T = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} className={o.c || ''} fill={o.f || INK}>{s}</text>;
const R = (x, y, w, h, f = '#fff', o = {}) => <rect x={x} y={y} width={w} height={h} rx={o.r ?? 7} fill={f} stroke={INK} strokeWidth="1.6" strokeDasharray={o.d} />;
const L = (x1, y1, x2, y2, o = {}) => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={o.s || INK} strokeWidth={o.w || 1.6} markerEnd={o.n ? undefined : 'url(#ah)'} strokeDasharray={o.d} />;
const Ci = (x, y, r, f = '#fff', o = {}) => <circle cx={x} cy={y} r={r} fill={f} stroke={o.s || INK} strokeWidth={o.w || 1.6} strokeDasharray={o.d} />;
const Path = (d, o = {}) => <path d={d} fill={o.f || 'none'} stroke={o.s || INK} strokeWidth={o.w || 1.6} markerEnd={o.m ? 'url(#ah)' : undefined} strokeDasharray={o.d} />;
const Bot = (x, y, s = 1, f = '#cdb8ff') => <g transform={`translate(${x} ${y}) scale(${s})`}>
  <line x1="0" y1="-24" x2="0" y2="-31" stroke={INK} strokeWidth="1.6" /><circle cx="0" cy="-33" r="3" fill="#ff6b6b" stroke={INK} strokeWidth="1.2" />
  <rect x="-16" y="-24" width="32" height="24" rx="6" fill={f} stroke={INK} strokeWidth="1.6" /><circle cx="-6" cy="-13" r="2.4" fill={INK} /><circle cx="6" cy="-13" r="2.4" fill={INK} />
  <rect x="-12" y="2" width="24" height="20" rx="5" fill={f} stroke={INK} strokeWidth="1.6" /><circle cx="0" cy="12" r="3.5" fill="#ffd60a" stroke={INK} strokeWidth="1.2" /></g>;
const Man = (x, y, s = 1, f = '#9cc8ff') => <g transform={`translate(${x} ${y}) scale(${s})`}><circle cx="0" cy="-16" r="8" fill={f} stroke={INK} strokeWidth="1.6" /><path d="M-13 12 Q-13 -6 0 -6 Q13 -6 13 12 Z" fill={f} stroke={INK} strokeWidth="1.6" /></g>;
const Brain = (x, y, s = 1, f = '#ffb3c7') => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-18 4 Q-24 -10 -10 -14 Q-6 -22 4 -18 Q16 -22 18 -10 Q26 -2 16 8 Q12 16 0 14 Q-14 18 -18 4 Z" fill={f} stroke={INK} strokeWidth="1.6" /><path d="M-8 -8 Q0 -2 -4 6 M6 -12 Q2 -2 10 4" fill="none" stroke={INK} strokeWidth="1.1" /></g>;
const Doc = (x, y, f = '#fff7c2', t) => <g><path d={`M${x} ${y} h18 l7 7 v25 h-25 z`} fill={f} stroke={INK} strokeWidth="1.5" />{[10, 16, 22].map(d => <line key={d} x1={x + 4} y1={y + d} x2={x + 20} y2={y + d} stroke={INK} strokeWidth=".8" />)}{t && T(x + 12, y + 44, t, { c: 'xs' })}</g>;
const Db = (x, y, f = '#bfe3ff', t) => <g><path d={`M${x} ${y + 5} v22 a14 5 0 0 0 28 0 v-22`} fill={f} stroke={INK} strokeWidth="1.5" /><ellipse cx={x + 14} cy={y + 5} rx="14" ry="5" fill={f} stroke={INK} strokeWidth="1.5" /><path d={`M${x} ${y + 15} a14 5 0 0 0 28 0`} fill="none" stroke={INK} strokeWidth="1" />{t && T(x + 14, y + 44, t, { c: 'xs' })}</g>;
const Chip = (x, y, s, f = '#fff', w) => { const ww = w || s.length * 6.4 + 12; return <g>{R(x, y, ww, 17, f, { r: 4 })}{T(x + ww / 2, y + 12.5, s, { c: 'xs' })}</g>; };
const Tag = (x, y, s, f) => Chip(x, y, s, f);
const pix = (k, i) => { const x = i % 6, y = Math.floor(i / 6); const flower = (x === 2 || x === 3) && y < 3, stem = (x === 2 || x === 3) && y >= 3; const clean = flower ? '#ff4d6d' : stem ? '#38b000' : '#e8f4ff'; const n = (i * 7919 + k * 31) % 5; return k === 3 || n <= k + 1 ? clean : ['#333', '#888', '#bbb', '#555', '#999'][n]; };

/* ---------- the 18 panels ---------- */
const P = [
  { t: 'What is AI, really?', story: 'teaching a machine to do “thinking” work', col: C.y, to: '/book/8-llm-fundamentals',
    say: 'AI is the big circle; LLMs are one small, very capable ring inside it.',
    d: <>{Ci(78, 88, 74, '#cfe8ff')}{Ci(78, 100, 58, '#d6f5d6')}{Ci(78, 112, 42, '#ffe7a3')}{Ci(78, 124, 26, '#ffd6e0')}{Ci(78, 134, 12, '#e6dcff')}
      {T(78, 26, 'AI', { c: 'sm' })}{T(78, 54, 'Machine learning', { c: 'xs' })}{T(78, 82, 'Deep learning', { c: 'xs' })}{T(78, 108, 'Generative AI', { c: 'xs' })}{T(78, 138, 'LLMs', { c: 'xs' })}
      {[['see', 30], ['hear', 66], ['talk', 102], ['read', 138]].map(([s, y]) => <g key={s}>{Ci(186, y, 11, '#fff')}{T(186, y + 4, s[0].toUpperCase(), { c: 'xs' })}{T(186, y + 24, s, { c: 'xs' })}{L(200, y, 236, 84, { s: '#999', w: 1 })}</g>)}
      {Bot(262, 98, 1.25)}{T(262, 140, 'a machine that does', { c: 'xs' })}{T(262, 152, '“thinking” jobs', { c: 'xs' })}</> },
  { t: 'Rules vs learning', story: 'writing the cook-book vs. letting the cook learn by tasting', col: C.b, to: '/book/38-ml-foundations-and-fine-tuning-lora',
    say: 'Old way: we write the rules. ML way: we give data + answers and it finds the rules.',
    d: <>{Tag(6, 6, 'Old way: you write the rules', '#ffe7a3')}{Man(24, 56, .9)}{Doc(44, 34, '#fff7c2', 'rules')}{T(80, 54, '+', { c: 'sm' })}{Db(92, 34, '#bfe3ff', 'data')}{L(126, 50, 150, 50)}{Ci(170, 50, 14, '#ddd')}{T(170, 55, '⚙', { c: 'sm' })}{T(170, 80, 'program', { c: 'xs' })}{L(188, 50, 210, 50)}{Doc(214, 34, '#fff', 'answers')}
      {Tag(6, 90, 'ML way: it finds the rules itself', '#d6f5d6')}{Db(18, 118, '#bfe3ff', 'data')}{T(56, 138, '+', { c: 'sm' })}{Doc(66, 118, '#fff', 'answers')}{L(98, 134, 128, 134)}{Brain(150, 136, .9)}{T(150, 162, 'learning', { c: 'xs' })}{L(174, 134, 204, 134)}{Doc(208, 118, '#ffe7a3', 'rules (the model)')}</> },
  { t: 'Three ways a machine learns', story: 'flashcards, sorting laundry, training a puppy', col: C.g, to: '/book/38-ml-foundations-and-fine-tuning-lora',
    say: 'Supervised has labels, unsupervised finds groups, reinforcement learns from rewards.',
    d: <>{Tag(10, 6, 'supervised', '#cfe8ff')}{R(10, 28, 36, 30, '#fff3d6')}{T(28, 48, '🐱', { c: 'sm' })}{Chip(14, 60, 'cat', '#ffe7a3')}{R(56, 28, 36, 30, '#fff3d6')}{T(74, 48, '🐶', { c: 'sm' })}{Chip(60, 60, 'dog', '#ffe7a3')}{L(50, 84, 50, 104)}{Bot(50, 140, .8)}{T(84, 132, 'cat!', { c: 'xs' })}
      {Tag(116, 6, 'unsupervised', '#d6f5d6')}{[[126, 38, '#ff9f9f'], [140, 46, '#ff9f9f'], [132, 56, '#ff9f9f'], [170, 40, '#8fd0ff'], [182, 50, '#8fd0ff'], [174, 60, '#8fd0ff'], [130, 110, '#ffd66b'], [146, 118, '#ffd66b'], [176, 112, '#c3a6ff'], [188, 124, '#c3a6ff']].map(([x, y, f], i) => <circle key={i} cx={x} cy={y} r="5" fill={f} stroke={INK} strokeWidth="1" />)}{L(158, 72, 158, 96)}{Ci(138, 116, 18, 'none', { d: '3 3' })}{Ci(182, 118, 16, 'none', { d: '3 3' })}{T(158, 152, 'no labels, finds groups', { c: 'xs' })}
      {Tag(222, 6, 'reinforcement', '#ffd6e0')}{T(250, 56, '🐕', { c: 'big' })}{Man(296, 56, .8, '#b8e6b8')}{Path('M268 36 Q284 20 292 34', { m: 1 })}{R(222, 96, 92, 20, '#fff')}{T(268, 110, '✓ treat: do it more', { c: 'xs' })}{R(222, 122, 92, 20, '#fff')}{T(268, 136, '✗ no treat: do it less', { c: 'xs' })}</> },
  { t: 'How learning actually happens', story: 'an archer fixing her aim, one arrow at a time', col: C.p, to: '/book/38-ml-foundations-and-fine-tuning-lora',
    say: 'Guess, measure the error, nudge the knobs a little, repeat; that walk downhill is gradient descent.',
    d: <>{Ci(46, 86, 40, '#ffd6d6')}{Ci(46, 86, 26, '#fff')}{Ci(46, 86, 12, '#ff6b6b')}{[[18, 52], [70, 60], [54, 96]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3" fill={INK} />)}{T(46, 146, 'every miss says', { c: 'xs' })}{T(46, 158, 'which way to fix', { c: 'xs' })}
      {Chip(118, 20, '1 guess', '#cfe8ff')}{L(150, 40, 172, 66)}{Chip(150, 70, '2 measure the miss', '#ffd6e0')}{L(176, 92, 150, 116)}{Chip(110, 120, '3 nudge the knobs', '#d6f5d6')}{Path('M112 128 Q90 80 118 30', { m: 1, d: '4 3' })}
      {Path('M232 24 Q250 150 286 130 Q300 120 312 60')}{Ci(240, 62, 5, '#ffd60a')}{Ci(252, 110, 5, '#ffd60a')}{Ci(276, 132, 7, '#80ed99')}{T(280, 156, 'lowest error', { c: 'xs' })}{T(274, 16, 'valley descent', { c: 'xs' })}</> },
  { t: 'A model = a pattern it found', story: 'the student who understood vs the one who memorised', col: C.k, to: '/book/12-llm-glossary',
    say: 'Learn the pattern, not the examples: too simple underfits, memorising overfits.',
    d: <>{Path('M14 52 L34 34 L54 52 V78 H14 Z', { f: '#ffe7a3' })}{['size', 'rooms', 'location'].map((s, i) => <g key={s}>{Chip(66, 30 + i * 18, s, '#fff', 50)}{L(118, 38 + i * 18, 136, 56, { s: '#999', w: 1 })}</g>)}{R(138, 40, 46, 32, '#e6dcff')}{T(161, 60, 'model', { c: 'xs' })}{L(186, 56, 204, 56)}{Chip(206, 48, '₹ 82 L', '#d6f5d6')}
      {[[8, 'too simple', '#ff9f9f', 'M14 150 L86 118'], [112, 'just right', '#80ed99', 'M118 154 Q150 120 192 112'], [216, 'memorised', '#ff6b6b', 'M222 150 l8 -24 l8 26 l8 -30 l8 22 l8 -28 l8 30 l8 -26 l8 18']].map(([x, s, f, d]) => <g key={s}>{R(x, 102, 96, 56, '#fff')}{[0, 1, 2, 3, 4, 5].map(i => <circle key={i} cx={x + 12 + i * 14} cy={150 - i * 6 + (i % 2 ? -6 : 4)} r="2.4" fill={INK} />)}<path d={d} fill="none" stroke={f} strokeWidth="2.4" />{T(x + 48, 170, s, { c: 'xs' })}</g>)}</> },
  { t: 'Neural networks', story: 'a crowd of tiny deciders passing notes forward', col: C.b, to: '/book/8-llm-fundamentals',
    say: 'Each neuron is a weighted sum; learning means turning the knobs (weights).',
    d: <>{Tag(10, 6, 'one neuron', '#ffe7a3')}{[34, 60, 86, 112].map(y => <g key={y}>{Ci(20, y, 6, '#cfe8ff')}{L(26, y, 80, 74, { s: '#999', w: 1 })}{Ci(52, y + (74 - y) * .55, 4, '#fff')}</g>)}{Ci(96, 74, 16, '#ffd60a')}{T(96, 78, 'Σ', { c: 'sm' })}{L(112, 74, 130, 74)}{Chip(132, 66, '0.9', '#d6f5d6')}{T(70, 140, 'learning = turning the knobs', { c: 'xs' })}
      {Tag(186, 6, 'many neurons, in layers', '#e6dcff')}{[0, 1, 2].map(c => [0, 1, 2, 3].map(a => [0, 1, 2, 3].map(b => <line key={c + '' + a + b} x1={202 + c * 34} y1={32 + a * 22} x2={224 + c * 34} y2={32 + b * 22} stroke="#bbb" strokeWidth=".6" />)))}{[0, 1, 2, 3].map(c => [0, 1, 2, 3].map(r => <circle key={c + '' + r} cx={196 + c * 34} cy={32 + r * 22} r="6" fill={['#cfe8ff', '#ffe7a3', '#d6f5d6', '#ffd6e0'][c]} stroke={INK} strokeWidth="1.2" />))}{['edges', 'shapes', '“cat”'].map((s, i) => <g key={s}>{Chip(186 + i * 44, 126, s, '#fff', 40)}</g>)}{T(252, 162, 'early layers: simple; later: ideas', { c: 'xs' })}</> },
  { t: 'Deep learning: same idea, way bigger', story: 'one good recipe, cooked in an industrial kitchen', col: C.o, to: '/book/8-llm-fundamentals',
    say: 'Many layers + mountains of data + GPUs: the scale made new abilities appear.',
    d: <>{[0, 1, 2, 3, 4].map(c => [0, 1, 2, 3].map(r => <circle key={c + '' + r} cx={16 + c * 16} cy={22 + r * 14} r="4" fill="#ffd66b" stroke={INK} strokeWidth="1" />))}{T(48, 90, 'many layers', { c: 'xs' })}{T(102, 56, '+', { c: 'big' })}{Db(118, 20)}{Db(146, 28)}{Db(132, 42)}{T(146, 98, 'mountains of data', { c: 'xs' })}{T(192, 56, '+', { c: 'big' })}
      {[0, 1].map(i => <g key={i}>{R(212 + i * 44, 28, 34, 34, '#d6f5d6')}{R(220 + i * 44, 36, 18, 18, '#80ed99')}</g>)}{T(256, 90, 'GPUs (raw muscle)', { c: 'xs' })}
      {L(16, 160, 16, 108, { n: 1 })}{L(16, 160, 160, 160, { n: 1 })}{Path('M20 156 Q90 150 150 114')}{Ci(150, 114, 4, '#8b6cf0')}{T(90, 170, 'data + compute →', { c: 'xs' })}{['👁 sees', '🎙 listens', '💬 talks', '🖼 draws'].map((s, i) => <g key={s}>{T(196 + (i % 2) * 64, 128 + Math.floor(i / 2) * 26, s, { c: 'xs', a: 'start' })}</g>)}</> },
  { t: 'Words become numbers', story: 'a map where every word gets an address', col: C.y, to: '/book/36-embeddings-hybrid-search-and-vector-databases',
    say: 'Text → tokens → vectors; words with similar meaning live close together.',
    d: <>{Chip(30, 10, 'I love mangoes', '#fff')}{L(68, 30, 68, 44)}{['I', 'love', 'mango', 'es'].map((s, i) => <g key={s}>{Chip(8 + i * 34, 48, s, ['#ffe7a3', '#ffd6e0', '#ffe0c2', '#d6f5d6'][i], 30)}{T(23 + i * 34, 84, ['40', '3021', '9413', '274'][i], { c: 'xs' })}</g>)}{T(70, 104, 'tokens → IDs', { c: 'xs' })}{T(70, 128, 'each word = a list of numbers', { c: 'xs' })}{T(70, 140, '= an address on the map', { c: 'xs' })}
      {R(150, 8, 164, 156, '#fff')}{T(232, 24, 'the meaning map', { c: 'xs' })}<ellipse cx="200" cy="64" rx="38" ry="26" fill="#ffe0c2" stroke={INK} strokeWidth="1" strokeDasharray="3 3" />{['mango', 'apple', 'banana'].map((s, i) => <g key={s}>{Ci(186 + i * 6, 52 + i * 12, 3, '#ff9f1c')}{T(194 + i * 6, 55 + i * 12, s, { c: 'xs', a: 'start' })}</g>)}<ellipse cx="272" cy="60" rx="32" ry="24" fill="#cfe8ff" stroke={INK} strokeWidth="1" strokeDasharray="3 3" />{['cat', 'dog', 'lion'].map((s, i) => <g key={s}>{Ci(262, 48 + i * 12, 3, '#4cc9f0')}{T(270, 51 + i * 12, s, { c: 'xs', a: 'start' })}</g>)}
      {Ci(180, 134, 3, '#8b6cf0')}{T(186, 137, 'man', { c: 'xs', a: 'start' })}{Ci(196, 108, 3, '#8b6cf0')}{T(202, 111, 'king', { c: 'xs', a: 'start' })}{Ci(262, 136, 3, '#8b6cf0')}{T(268, 139, 'woman', { c: 'xs', a: 'start' })}{Ci(278, 110, 3, '#8b6cf0')}{T(284, 113, 'queen', { c: 'xs', a: 'start' })}{L(182, 132, 194, 112, { s: '#8b6cf0' })}{L(264, 134, 276, 114, { s: '#8b6cf0' })}{T(232, 158, 'same direction = same relationship', { c: 'xs' })}</> },
  { t: 'Attention: who should I listen to?', story: 'a noisy party, and you tune in to the one voice that matters', col: C.b, to: '/book/8-llm-fundamentals',
    say: 'For each word, attention picks which other words matter and blends their meaning in.',
    d: <>{['The', 'cat', 'sat', 'on', 'the', 'mat', 'because', 'it', 'was', 'tired'].map((w, i) => { const x = 4 + [0, 30, 58, 84, 106, 134, 162, 214, 236, 264][i]; const ww = w.length * 6 + 8; return <g key={i}>{R(x, 52, ww, 20, w === 'cat' ? '#ffd6e0' : w === 'it' ? '#cfe8ff' : '#fff', { r: 4 })}{T(x + ww / 2, 66, w, { c: 'xs' })}</g>; })}
      {Path('M226 50 Q140 -6 50 50', { s: '#8b6cf0', w: 2.6, m: 1 })}{Chip(106, 8, '“it” = the cat', '#e6dcff')}{Path('M228 50 Q200 30 176 50', { d: '3 3' })}{Path('M230 50 Q246 34 258 50', { d: '3 3' })}{T(48, 94, '🐱', { c: 'sm' })}{T(226, 90, 'who am I?', { c: 'xs' })}
      {Chip(6, 122, 'words in', '#fff')}{L(64, 130, 82, 130)}{R(86, 110, 156, 40, '#fff')}{R(90, 114, 156, 40, '#f4f4f4')}{R(94, 118, 156, 40, '#fff')}{T(172, 134, '1 look around (attention)', { c: 'xs' })}{T(172, 148, '2 digest (feed-forward)', { c: 'xs' })}{L(252, 138, 264, 138)}{Chip(266, 130, 'next word', '#d6f5d6', 50)}{T(172, 170, 'stacked dozens of times = a Transformer', { c: 'xs' })}</> },
  { t: 'An LLM is a next-word guesser', story: 'autocomplete that read the whole internet', col: C.g, to: '/book/8-llm-fundamentals',
    say: 'It scores every possible next token, picks one, appends it, and repeats; temperature controls how adventurous.',
    d: <>{['The', 'sky', 'is', '?'].map((w, i) => <g key={i}>{R(8 + i * 30, 22, 26, 18, w === '?' ? '#ffe7a3' : '#fff', { r: 4 })}{T(21 + i * 30, 35, w, { c: 'xs' })}</g>)}{L(124, 31, 144, 31)}{Bot(166, 50, .8)}{L(188, 31, 202, 31)}
      {[['blue', 72, '#8fd0ff'], ['clear', 14, '#cfe8ff'], ['falling', 6, '#cfe8ff'], ['pizza', .1, '#eee']].map(([w, p, f], i) => <g key={w}>{T(234, 22 + i * 15, w, { c: 'xs', a: 'end' })}<rect x="238" y={13 + i * 15} width={Math.max(2, p * 0.85)} height="10" rx="2" fill={f} stroke={INK} strokeWidth=".8" />{T(316, 22 + i * 15, p + '%', { c: 'xs', a: 'end' })}</g>)}
      {[['The', 'sky', 'is', 'blue'], ['The', 'sky', 'is', 'blue', 'and'], ['The', 'sky', 'is', 'blue', 'and', 'the']].map((ws, r) => ws.map((w, i) => <g key={r + '' + i}>{R(6 + i * 30, 84 + r * 22, 27, 17, i === ws.length - 1 ? '#d6f5d6' : '#fff', { r: 4 })}{T(19.5 + i * 30, 96 + r * 22, w, { c: 'xs' })}</g>))}{T(90, 168, 'one word at a time builds the whole text', { c: 'xs' })}
      {R(200, 86, 114, 60, '#fff')}{T(257, 100, 'temperature', { c: 'xs' })}{L(214, 122, 300, 122, { n: 1 })}{Ci(236, 122, 5, '#ffd60a')}{T(214, 138, 'safe', { c: 'xs', a: 'start' })}{T(300, 138, 'wild', { c: 'xs', a: 'end', f: '#e5383b' })}</> },
  { t: 'How an LLM is raised', story: 'a kid raised in a library, then school, then manners', col: C.p, to: '/book/38-ml-foundations-and-fine-tuning-lora',
    say: 'Pre-training reads everything, fine-tuning teaches it to help, human feedback teaches what people prefer.',
    d: <>{[['1 pre-training', 'reads the internet', '#cfe8ff'], ['2 fine-tuning', 'good examples', '#ffe7a3'], ['3 human feedback', 'people rate answers', '#d6f5d6']].map(([a, b, f], i) => <g key={a}>{Chip(10 + i * 104, 6, a, f, 96)}{T(58 + i * 104, 88, b, { c: 'xs' })}</g>)}
      {Ci(36, 50, 13, '#cfe8ff')}{T(36, 55, '🌐', { c: 'xs' })}{R(56, 38, 36, 24, '#fff')}{[44, 50, 56].map(y => <line key={y} x1="60" y1={y} x2="88" y2={y} stroke={INK} strokeWidth=".8" />)}{Doc(130, 36, '#fff7c2')}{L(160, 50, 172, 50)}{Doc(176, 36, '#fff')}{T(250, 62, '👍', { c: 'big' })}{T(284, 62, '👎', { c: 'big' })}
      {Brain(56, 128, 1.1)}{T(56, 164, 'knows a lot, rambles', { c: 'xs' })}{L(82, 128, 124, 128)}{Bot(152, 140, 1, '#e6dcff')}{T(152, 164, 'answers like an assistant', { c: 'xs' })}{L(184, 128, 222, 128)}{Bot(256, 140, 1, '#b8f0b8')}{T(280, 108, '⭐', { c: 'sm' })}{T(256, 164, 'helpful, polite, safer', { c: 'xs' })}</> },
  { t: 'Prompts, memory limits, confident lies', story: 'a brilliant intern with a tiny desk who never says “I don’t know”', col: C.k, to: '/book/7-llm-evaluation-guardrails',
    say: 'Better prompt, better answer; it only sees what fits on the desk; and fluent is not the same as true.',
    d: <>{Tag(6, 6, 'prompt in, answer out', '#cfe8ff')}{Man(20, 52, .8)}{R(38, 32, 62, 22, '#fff')}{T(69, 47, 'your prompt', { c: 'xs' })}{L(69, 56, 69, 74)}{R(46, 76, 46, 32, '#e6dcff')}{Brain(69, 92, .5)}{T(69, 120, 'LLM', { c: 'xs' })}{L(69, 124, 69, 138)}{R(34, 140, 70, 20, '#d6f5d6')}{T(69, 154, 'its response', { c: 'xs' })}
      {Tag(114, 6, 'context window = desk', '#ffe7a3')}{R(120, 30, 84, 96, '#ffe0c2')}{[0, 1, 2, 3, 4].map(r => [0, 1, 2].map(c => <rect key={r + '' + c} x={126 + c * 26} y={36 + r * 18} width="22" height="14" rx="3" fill={['#ffd6e0', '#cfe8ff', '#d6f5d6', '#e6dcff', '#ffe7a3'][(r + c) % 5]} stroke={INK} strokeWidth=".8" />))}{T(162, 142, 'only what fits is seen', { c: 'xs' })}{T(162, 156, 'the rest falls off', { c: 'xs' })}
      {Tag(222, 6, 'hallucination', '#ffd6e0')}{R(220, 28, 96, 34, '#fff')}{T(268, 42, 'Gold doubles in', { c: 'xs' })}{T(268, 56, 'every village well!', { c: 'xs' })}{T(308, 30, '✗', { c: 'sm', f: '#e5383b' })}{Bot(268, 108, 1.1)}{T(268, 140, 'sounds right, isn’t', { c: 'xs' })}{Chip(236, 146, 'always verify', '#ffe7a3', 64)}</> },
  { t: 'RAG: give it an open book', story: 'a closed-book exam turned into an open-book exam', col: C.c, to: '/book/3-rag-reference-architecture-three-planes',
    say: 'Search your documents first, put the right pages in the prompt, and answer with sources.',
    d: <>{Man(20, 44, .9)}{R(36, 10, 60, 30, '#fff')}{T(66, 22, 'what’s our', { c: 'xs' })}{T(66, 34, 'leave policy?', { c: 'xs' })}{L(98, 44, 124, 44)}{Ci(138, 44, 10, '#fff')}{T(138, 48, '🔎', { c: 'xs' })}{T(138, 66, 'search', { c: 'xs' })}{L(150, 44, 176, 44)}{Db(180, 28, '#bfe3ff')}{T(194, 76, 'your documents', { c: 'xs' })}{L(212, 44, 236, 44)}{Doc(240, 24, '#fff7c2')}{Doc(258, 30, '#fff')}{T(268, 76, 'the right pages', { c: 'xs' })}
      {Path('M300 82 Q312 104 274 118', { m: 1 })}{R(206, 104, 66, 34, '#fff')}{T(239, 118, 'question', { c: 'xs' })}{T(239, 132, '+ pages', { c: 'xs' })}{L(204, 122, 170, 122)}{R(126, 106, 42, 34, '#e6dcff')}{Brain(147, 122, .55)}{T(147, 154, 'LLM', { c: 'xs' })}{L(124, 122, 104, 122)}{R(14, 106, 88, 34, '#d6f5d6')}{T(58, 120, '24 days a year', { c: 'xs' })}{T(58, 134, '(HR policy, p.12)', { c: 'xs' })}{T(60, 160, 'grounded answer with receipts', { c: 'xs' })}</> },
  { t: 'Beyond text: images, audio, video', story: 'a sculptor who starts from TV static', col: C.o, to: '/book/12-llm-glossary',
    say: 'Pictures, sound and video become tokens too; diffusion turns noise into an image step by step.',
    d: <>{Chip(4, 22, '“a red flower”', '#ffe7a3', 78)}{L(84, 30, 96, 30)}{[0, 1, 2, 3].map(k => <g key={k}>{[...Array(36)].map((_, i) => <rect key={i} x={100 + k * 54 + (i % 6) * 7} y={10 + Math.floor(i / 6) * 7} width="7" height="7" fill={pix(k, i)} />)}<rect x={100 + k * 54} y="10" width="42" height="42" fill="none" stroke={INK} strokeWidth="1.2" /></g>)}{T(121, 66, 'static', { c: 'xs' })}{T(202, 66, 'remove noise, step by step', { c: 'xs' })}{T(283, 66, 'final image', { c: 'xs' })}
      {[['📄', 90], ['🖼', 110], ['🔊', 130], ['🎞', 150]].map(([e, y]) => <g key={y}>{T(28, y, e, { c: 'sm' })}{L(42, y - 4, 128, 126, { s: '#999', w: 1 })}</g>)}{R(130, 110, 62, 34, '#e6dcff')}{Brain(161, 126, .55)}{T(161, 158, 'one model', { c: 'xs' })}{[['📄', 100], ['🖼', 124], ['🔊', 148]].map(([e, y]) => <g key={y}>{L(194, 126, 236, y - 4, { s: '#999', w: 1 })}{T(250, y, e, { c: 'sm' })}</g>)}{T(292, 120, 'any input,', { c: 'xs' })}{T(292, 134, 'any output', { c: 'xs' })}</> },
  { t: 'Tools: giving the brain hands', story: 'a genius locked in a room, until you hand them a phone', col: C.y, to: '/book/13-mcp-agents-glossary',
    say: 'The model asks for a tool; your code runs it and hands back the result.',
    d: <>{Bot(160, 86, 1.3)}{[['🧮', 'calculator', 40, 26], ['💻', 'run code', 282, 26], ['🌐', 'web search', 30, 84], ['📅', 'calendar', 292, 84], ['✉️', 'email', 92, 112], ['🗄', 'database', 232, 112]].map(([e, s, x, y]) => <g key={s}>{T(x, y, e, { c: 'sm' })}{T(x, y + 16, s, { c: 'xs' })}{L(x < 160 ? x + 18 : x - 18, y - 4, x < 160 ? 136 : 184, 60, { s: '#999', w: 1, n: 1 })}</g>)}
      {Chip(4, 148, '“weather in Pune?”', '#fff', 92)}{L(98, 156, 110, 156)}{Chip(112, 148, 'get_weather("Pune")', '#ffe7a3', 106)}{L(220, 156, 228, 156)}{Chip(230, 148, '31°C', '#cfe8ff', 32)}{L(264, 156, 270, 156)}{Chip(272, 148, 'hot, sunny', '#d6f5d6', 46)}</> },
  { t: 'Agents: an LLM in a loop with a goal', story: 'a chatbot answers once; an agent keeps going until the job is done', col: C.b, to: '/book/40-agent-frameworks-patterns',
    say: 'Think → act → observe, again and again, until the goal is met or a limit stops it.',
    d: <>{Tag(6, 6, 'chatbot: one shot', '#fff')}{R(14, 34, 60, 20, '#fff')}{T(44, 48, 'question', { c: 'xs' })}{L(44, 56, 44, 74)}{Bot(44, 104, .8, '#ddd')}{L(44, 124, 44, 132)}{R(14, 134, 60, 20, '#fff')}{T(44, 148, 'answer', { c: 'xs' })}{T(44, 168, 'done.', { c: 'xs' })}
      {Tag(98, 6, 'agent: loops until the goal is met', '#d6f5d6')}{Ci(200, 98, 50, 'none', { d: '5 4' })}{Ci(200, 98, 12, '#ff6b6b')}{Ci(200, 98, 5, '#fff')}{T(200, 124, 'the goal', { c: 'xs' })}
      {[['think', 200, 42, '#ffd6e0'], ['act', 256, 122, '#d6f5d6'], ['observe', 144, 122, '#cfe8ff']].map(([s, x, y, f]) => <g key={s}>{Ci(x, y, 17, f)}{T(x, y + 4, s, { c: 'xs' })}</g>)}{Path('M216 48 Q250 62 254 102', { m: 1, s: '#8b6cf0', w: 2 })}{Path('M240 130 Q200 154 160 130', { m: 1, s: '#8b6cf0', w: 2 })}{Path('M146 104 Q150 62 182 46', { m: 1, s: '#8b6cf0', w: 2 })}
      <path d="M290 30 l14 12 l-14 12 l-14 -12 z" fill="#ffe7a3" stroke={INK} strokeWidth="1.2" />{T(290, 46, 'done?', { c: 'xs' })}{L(218, 40, 274, 42, { d: '3 3' })}{T(316, 70, 'no → loop', { c: 'xs', a: 'end' })}{T(316, 152, '🧠 memory', { c: 'xs', a: 'end' })}{T(316, 166, '🔧 tools', { c: 'xs', a: 'end' })}</> },
  { t: 'Teams of agents, and one plug for every tool', story: 'a small company of specialists, all using the same socket', col: C.g, to: '/book/5-mcp-model-context-protocol',
    say: 'A planner splits the work across specialist agents; MCP is the one standard plug every tool fits.',
    d: <>{Bot(80, 44, .8, '#ffe7a3')}{T(80, 64, 'planner', { c: 'xs' })}{[['researcher', 26, '#cfe8ff'], ['coder', 80, '#ffd6e0'], ['reviewer', 134, '#d6f5d6']].map(([s, x, f]) => <g key={s}>{L(80, 68, x, 92)}{Bot(x, 122, .7, f)}{T(x, 142, s, { c: 'xs' })}</g>)}
      {Bot(186, 100, .7)}{T(186, 120, 'any AI app', { c: 'xs' })}{L(204, 92, 226, 92)}{R(228, 76, 34, 32, '#e6dcff')}{T(245, 96, 'MCP', { c: 'xs' })}{T(245, 124, 'one standard plug', { c: 'xs' })}{T(245, 136, '(the USB-C)', { c: 'xs' })}{[['🗄', 'files', 30], ['📅', 'calendar', 66], ['✉️', 'email', 102], ['🌐', 'the web', 138]].map(([e, s, y]) => <g key={s}>{L(262, 92, 288, y - 4, { s: '#999', w: 1, n: 1 })}{T(302, y, e, { c: 'sm' })}{T(302, y + 12, s, { c: 'xs' })}</g>)}{T(186, 30, 'build a tool once,', { c: 'xs' })}{T(186, 42, 'every agent can use it', { c: 'xs' })}{T(80, 166, 'each specialist does one job', { c: 'xs' })}</> },
  { t: 'One request, the whole stack', story: 'put it together: “plan my Goa trip under ₹50,000”', col: C.p, to: '/book/32-llm-application-architecture',
    say: 'One request touches every box: agent loop, LLM, search, tools, memory, and a booked itinerary at the end.',
    d: <>{Man(22, 80, .9)}{R(6, 16, 86, 34, '#fff')}{T(49, 30, 'plan my Goa trip', { c: 'xs' })}{T(49, 44, 'under ₹50,000', { c: 'xs' })}{L(40, 86, 74, 86)}{Bot(104, 100, 1.1)}{Ci(104, 86, 30, 'none', { d: '4 3' })}{T(104, 134, 'agent loop', { c: 'xs' })}
      {[['🧠 LLM thinks', 26, '#ffd6e0'], ['🔎 searches flights', 62, '#cfe8ff'], ['📋 checks budget', 98, '#d6f5d6'], ['✈️ books, emails', 134, '#ffe7a3']].map(([s, y, f], i) => <g key={s}>{L(136, 86, 166, y + 6, { s: '#8b6cf0' })}{Ci(176, y + 6, 8, '#8b6cf0')}{T(176, y + 10, String(i + 1), { c: 'xs', f: '#fff' })}{Chip(188, y - 2, s, f, 94)}</g>)}{Doc(290, 66, '#fff')}{T(302, 116, 'itinerary', { c: 'xs' })}{T(302, 128, 'booked ✓', { c: 'xs' })}{T(160, 168, 'every box on this board is part of that one request', { c: 'xs' })}</> },
];

const STEPS = [[['rules'], '#cfe8ff'], [['machine', 'learning'], '#d6f5d6'], [['neural', 'nets'], '#ffe7a3'], [['deep', 'learning'], '#ffe0c2'], [['LLMs'], '#ffd6e0'], [['RAG +', 'tools'], '#c9f2f2'], [['agents'], '#e6dcff']];

function Staircase() {
  return (
    <svg className="stairs" viewBox="0 0 560 150" role="img" aria-label="The staircase: rules, machine learning, neural nets, deep learning, LLMs, RAG and tools, agents">
      <text x="300" y="14" textAnchor="middle" className="xs" fill={INK}>the staircase we climb on this page</text>
      {Man(30, 128, 1.1)}<path d="M46 104 Q66 84 88 112" fill="none" stroke={INK} strokeWidth="1.6" markerEnd="url(#ah)" />
      {STEPS.map(([s, f], i) => { const h = 28 + i * 12, x = 92 + i * 64; return <g key={i}><rect x={x} y={140 - h} width="62" height={h} fill={f} stroke={INK} strokeWidth="1.4" />{s.map((w, j) => <text key={w} x={x + 31} y={140 - h + 13 + j * 12} textAnchor="middle" className="xs" fill={INK}>{w}</text>)}</g>; })}
      {Bot(507, 34, .75)}<text x="532" y="14" className="sm">⭐</text>
    </svg>
  );
}

const pos = i => { const r = Math.floor(i / 3), c = i % 3; return { row: r * 2 + 1, col: (r % 2 ? 2 - c : c) * 2 + 1 }; };

export default function AiPictures() {
  return (
    <div className="pics">
      <Ah />
      <header className="pics-top">
        <div className="pics-title">
          <h2>Everything you need to know about AI</h2>
          <p>Zero to agents in 18 pictures. No maths, no jargon, just stories. Follow the numbers; tap any panel to go deeper.</p>
          <div className="pics-follow"><svg viewBox="-20 -40 40 64" width="34" height="54" aria-hidden="true">{Bot(0, 0, 1)}</svg><span>follow the numbers ⟶</span></div>
          <button type="button" className="ghost" onClick={() => window.print()}>Print or save as PDF</button>
        </div>
        <Staircase />
      </header>
      <ol className="snake">
        {P.map((p, i) => {
          const { row, col } = pos(i); const r = Math.floor(i / 3), last = i === P.length - 1, endOfRow = i % 3 === 2;
          return (
            <li key={p.t} className="pn" style={{ gridRow: row, gridColumn: col, '--pc': p.col }}>
              <Link to={p.to} aria-label={(i + 1) + '. ' + p.t + ' — go deeper'}>
                <div className="pn-h"><span className="pn-n">{i + 1}</span><div><h3>{p.t}</h3><small>Story: {p.story}</small></div></div>
                <svg viewBox="0 0 320 174" className="pn-sk" role="img" aria-label={p.t}>{p.d}</svg>
                <p className="pn-say">{p.say}</p>
              </Link>
              {!last && !endOfRow && <span className={'pa h ' + (r % 2 ? 'left' : 'right')} aria-hidden="true">{r % 2 ? '⟵' : '⟶'}</span>}
              {!last && endOfRow && <span className="pa v" aria-hidden="true">⟱</span>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
