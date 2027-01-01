export function toyTokens(s) {
  const out = [];
  for (const m of s.match(/[A-Za-z]+|\d+|\s+|[^\sA-Za-z\d]/g) || []) {
    if (/^\s+$/.test(m)) continue;
    if (/^[A-Za-z]+$/.test(m)) {
      if (m.length <= 6) out.push(m);
      else for (let k = 0; k < m.length; k += 4) out.push(m.slice(k, k + 4));
    } else if (/^\d+$/.test(m)) for (let k = 0; k < m.length; k += 3) out.push(m.slice(k, k + 3));
    else if (/^[\x00-\x7f]$/.test(m)) out.push(m);
    else {
      out.push(m);
      out.push('·');
    }
  }
  return out;
}
