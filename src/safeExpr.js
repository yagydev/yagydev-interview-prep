// A tiny arithmetic evaluator for the slider labs, so no page needs eval() or new Function().
// Supports numbers, x, + - * / %, parentheses, comparisons, a ? b : c, and Math.min/max/pow/round/floor/ceil/abs.
const FN = { min: Math.min, max: Math.max, pow: Math.pow, round: Math.round, floor: Math.floor, ceil: Math.ceil, abs: Math.abs };
const TOK = /\s*(\d+\.?\d*(?:e[+-]?\d+)?|\.\d+|Math\.[a-z]+|x|<=|>=|==|!=|[-+*/%()<>?:,])/iy;

export function evalExpr(src, x) {
  const t = []; TOK.lastIndex = 0; let m;
  while (TOK.lastIndex < src.length && (m = TOK.exec(src))) t.push(m[1]);
  if (TOK.lastIndex < src.trimEnd().length) return NaN;
  let i = 0;
  const peek = () => t[i], eat = () => t[i++];
  const ternary = () => { const c = cmp(); if (peek() === '?') { eat(); const a = ternary(); if (eat() !== ':') throw 0; const b = ternary(); return c ? a : b; } return c; };
  const cmp = () => { let l = add(); while (['<', '>', '<=', '>=', '==', '!='].includes(peek())) { const o = eat(), r = add(); l = o === '<' ? l < r : o === '>' ? l > r : o === '<=' ? l <= r : o === '>=' ? l >= r : o === '==' ? l === r : l !== r; } return l; };
  const add = () => { let l = mul(); while (peek() === '+' || peek() === '-') { const o = eat(), r = mul(); l = o === '+' ? l + r : l - r; } return l; };
  const mul = () => { let l = un(); while (peek() === '*' || peek() === '/' || peek() === '%') { const o = eat(), r = un(); l = o === '*' ? l * r : o === '/' ? l / r : l % r; } return l; };
  const un = () => { if (peek() === '-') { eat(); return -un(); } if (peek() === '+') { eat(); return +un(); } return atom(); };
  const atom = () => {
    const k = eat();
    if (k === undefined) throw 0;
    if (k === '(') { const v = ternary(); if (eat() !== ')') throw 0; return v; }
    if (k === 'x') return x;
    if (/^math\./i.test(k)) { const f = FN[k.slice(5)]; if (!f || eat() !== '(') throw 0; const a = []; if (peek() !== ')') { do a.push(ternary()); while (peek() === ',' && eat()); } if (eat() !== ')') throw 0; return f(...a); }
    const n = Number(k); if (Number.isNaN(n)) throw 0; return n;
  };
  try { const v = ternary(); return i === t.length ? v : NaN; } catch { return NaN; }
}
