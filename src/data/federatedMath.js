export function chunks([tokens, size, overlap]) {
  const count = 1 + Math.ceil(Math.max(0, tokens - size) / (size - overlap));
  return [count, tokens + (count - 1) * overlap];
}
export function fusion([k]) {
  return [[1, 3], [3, 1], [2], [2]].map((ranks) =>
    ranks.reduce((sum, r) => sum + 1 / (k + r), 0),
  );
}
export function capacity([users, share, rounds, bases, pairs]) {
  const peak = (users * 0.3 * 10 * 5) / 36000;
  const calls = ((peak * share) / 100) * rounds;
  return [peak, calls, calls * bases * 2, calls * pairs];
}
export function storage([docs, perDoc, dims, copies, factor]) {
  const vectors = docs * perDoc;
  const raw = (vectors * dims * 4) / 1e9;
  return [vectors, raw, raw * copies * factor];
}
export function cost([requests, rounds, bases, searchRate, pairRate]) {
  const calls = requests * rounds;
  const search = calls * bases * searchRate,
    rerank = calls * 20 * pairRate,
    embed = (calls * 100 * 0.02) / 1e6;
  return [search, rerank, embed, search + rerank + embed];
}
