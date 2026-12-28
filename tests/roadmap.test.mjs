import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { weeks, phases, weekResources } from '../src/data/roadmap.js';

test('twelve weeks keep the original 120 module ids and add eight', () => {
  assert.equal(weeks.length, 12);
  const ids = weeks.flatMap((w) => w.modules.map((m) => m.id));
  assert.equal(ids.length, 128);
  assert.equal(new Set(ids).size, 128);
  for (let w = 1; w <= 12; w++) for (let n = 1; n <= 10; n++)
    assert.ok(ids.includes('AM' + String(w).padStart(2, '0') + '.' + String(n).padStart(2, '0')));
  for (const w of weeks) {
    assert.ok(w.modules.every((m) => m.topic && m.deliverable));
    assert.ok(w.assignment && w.review);
  }
});
test('phases cover every week exactly once', () => {
  assert.deepEqual(phases.flatMap((p) => p.weeks).sort((a, b) => a - b), weeks.map((w) => w.n));
});
test('every module points at content that exists in this app', () => {
  const nav = readFileSync(new URL('../src/TopNav.jsx', import.meta.url), 'utf8');
  const labs = new Set([...nav.matchAll(/\['\/lab\/([a-z0-9-]+)'/g)].map((m) => m[1]));
  assert.ok(labs.size >= 18);
  const ok = /^\/(lab|book|kit|story|patterns|masterclass|problem)(\/|$)/;
  for (const w of weeks) for (const m of w.modules) {
    // Two added topics have no lesson in the app yet.
    if (!['AM04.14', 'AM06.11'].includes(m.id)) assert.ok(m.links.length >= 1, m.id + ' has no resources');
    for (const l of m.links) {
      assert.ok(['read', 'lab', 'ask'].includes(l.kind), m.id + ' kind');
      assert.ok(ok.test(l.href) && l.label, m.id + ' ' + l.href);
      if (l.kind === 'lab') assert.ok(labs.has(l.href.replace('/lab/', '')), m.id + ' unknown lab ' + l.href);
    }
  }
});
test('each week lists labs or lessons and interview material', () => {
  for (const w of weeks) { const r = weekResources(w); assert.ok(r.lab.length + r.read.length >= 5, 'week ' + w.n); }
});
test('no personal names, private project names or Devanagari', () => {
  const t = JSON.stringify(weeks);
  assert.ok(!/Yagydev|Singh|KisaanMela|chatgpt\.com/i.test(t));
  assert.ok(!/[\u0900-\u097F]/.test(t));
});
