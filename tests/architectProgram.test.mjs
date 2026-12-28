import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { LINKS, PHASES } from '../src/data/architectProgram.js';

const url = file => new URL('../src/' + file, import.meta.url);
const read = file => readFileSync(url(file), 'utf8');
const app = read('App.jsx');
const books = JSON.parse(read('data/book.json')).filter(c => c.num).map(c => c.id);
const patterns = Object.values(JSON.parse(read('data/patterns.json'))).flatMap(p => p.pats).length;
const sections = Object.keys(JSON.parse(read('data/platformV3.json'))).length;
const notes = read('data/archNotes.js');
const modules = PHASES.flatMap(p => p.weeks).flatMap(w => w.modules);

const exists = href => {
  const [, root, a, b] = href.split('/');
  if (root === 'book') return books.includes(a);
  if (root === 'kit') return existsSync(url('data/kit/' + a + '.md'));
  if (root === 'patterns') return +a >= 1 && +a <= patterns;
  if (root === 'ai-architect') return +a >= 1 && +a <= 17;
  if (root === 'problem' && a === 'notes') return notes.includes("id: '" + b + "'");
  if (root === 'problem' && /^\d+$/.test(a)) return +a >= 1 && +a < sections;
  return app.includes('path="' + href + '"');
};

test('the program keeps all 120 modules and adds the gap modules once', () => {
  assert.deepEqual(PHASES.flatMap(p => p.weeks).map(w => w.n), [1,2,3,4,5,6,7,8,9,10,11,12]);
  const codes = modules.map(m => m.code);
  assert.equal(new Set(codes).size, codes.length);
  for (let w = 1; w <= 12; w++) for (let n = 1; n <= 10; n++)
    assert.ok(codes.includes('AM' + String(w).padStart(2, '0') + '.' + String(n).padStart(2, '0')));
  assert.equal(modules.filter(m => m.note === 'Added').length, 8);
  assert.equal(codes.length, 128);
});
test('every link in the program points at a page that exists', () => {
  for (const m of modules) for (const key of m.links) assert.ok(LINKS[key], m.code + ' ' + key);
  for (const [href] of Object.values(LINKS)) assert.ok(exists(href), href);
});
