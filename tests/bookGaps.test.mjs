import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const book = JSON.parse(readFileSync(new URL('../src/data/book.json', import.meta.url), 'utf8'));
const md = (num) => book.find((c) => c.num === num).md;

// text of one ### section, without its heading
function section(num, heading) {
  const parts = md(num).split(/^### /m);
  const hit = parts.filter((p) => p.split('\n')[0] === heading);
  assert.equal(hit.length, 1, 'chapter ' + num + ' needs exactly one "### ' + heading + '"');
  return hit[0].slice(heading.length);
}
// words are tokens with a letter or digit, so table pipes and arrows do not count; link targets are dropped
const words = (t) => t.replace(/\]\([^)]*\)/g, ']').split(/\s+/).filter((w) => /[a-z0-9]/i.test(w)).length;

const SECTIONS = [
  ['36', 'Working an nDCG example', 250, 350, 'When would you use nDCG instead of MRR or recall?'],
  ['24', 'Pipelines and infrastructure as code for AI resources', 300, 450, 'What goes in Terraform for a GenAI platform, and what does not?'],
  ['37', 'Langfuse, LangSmith and OpenTelemetry', 200, 300, 'Would you choose Langfuse, LangSmith or your existing OpenTelemetry backend?'],
];

test('the three gap sections exist, stay within length and have an interview answer', () => {
  for (const [num, heading, min, max, question] of SECTIONS) {
    const text = section(num, heading);
    const n = words(text);
    assert.ok(n >= min && n <= max, heading + ' has ' + n + ' words, expected ' + min + ' to ' + max);
    assert.ok(!/https?:\/\//.test(text), heading + ' has a URL');
    assert.ok(section(num, 'Interview answers').includes('**“' + question + '”**\n\n> “'), question);
    for (const row of text.split('\n').filter((l) => l.startsWith('|'))) assert.ok(row.split('|').length - 2 <= 3, heading + ' table is too wide');
  }
});

test('the nDCG worked example matches its arithmetic', () => {
  const text = section('36', 'Working an nDCG example');
  const grades = [3, 0, 2, 1, 0];
  const missed = 2;
  const swapped = [2, 0, 3, 1, 0];
  const terms = (g, gain = (x) => x) => g.map((x, i) => gain(x) / Math.log2(i + 2));
  const dcg = (g, gain) => terms(g, gain).reduce((a, b) => a + b, 0);
  const best = (g, k = 5) => [...g].sort((a, b) => b - a).slice(0, k);
  const ideal = best([...grades, missed]);
  const exp = (x) => 2 ** x - 1;
  const f = (x) => x.toFixed(2);
  const has = (s) => assert.ok(text.includes(s), 'missing: ' + s);

  has('grades ' + grades.join(', '));
  has('One more grade-' + missed + ' chunk');
  terms(grades).forEach((t, i) => has('| ' + (i + 1) + ' | ' + grades[i] + ' | ' + grades[i] + ' / ' + Math.log2(i + 2).toFixed(3) + ' = ' + f(t) + ' |'));
  has('DCG@5 = **' + f(dcg(grades)) + '**');
  has('best first: ' + ideal.join(', '));
  has(terms(ideal).filter((t) => t > 0).map(f).join(' + '));
  has('IDCG@5 = **' + f(dcg(ideal)) + '**');
  has(f(dcg(grades)) + ' / ' + f(dcg(ideal)) + ' = **' + f(dcg(grades) / dcg(ideal)) + '**');
  has('giving ' + swapped.join(', '));
  has('falls to ' + f(dcg(swapped) / dcg(ideal)));

  const relevant = [...grades, missed].filter((g) => g > 0).length;
  const found = grades.filter((g) => g > 0).length;
  assert.equal(swapped.filter((g) => g > 0).length, found);
  has('Recall@5 stays ' + found + '/' + relevant + ' = ' + f(found / relevant));
  const rr = (g) => 1 / (g.findIndex((x) => x > 0) + 1);
  assert.equal(rr(swapped), rr(grades));
  has('reciprocal rank stays ' + rr(grades));

  // the trap: an ideal order built from retrieved chunks only
  const retrievedOnly = best(grades).filter((g) => g > 0);
  has('gives ' + retrievedOnly.join(', ') + ' and a flattering ' + f(dcg(grades) / dcg(retrievedOnly)));
  has(f(dcg(grades, exp) / dcg(ideal, exp)) + ' for this list');
});
