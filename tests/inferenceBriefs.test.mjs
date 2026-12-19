import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STEPS, OPT, FAIL, QA, ASSIGN } from '../src/data/inferenceLab.js';

const read = path => readFileSync(new URL('../src/' + path, import.meta.url), 'utf8');
const briefs = JSON.parse(read('data/inferenceBriefs.json'));

test('each inference section and subtopic has both language versions', () => {
  const ids = [...read('pages/InferenceLab.jsx').matchAll(/<Sec id="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(Object.keys(briefs).sort(), ids.sort());
  const inline = { modes: 4, journey: STEPS.length, optim: OPT.length, fail: FAIL.length, qa: QA.length, lab: ASSIGN.length };
  for (const [id, brief] of Object.entries(briefs)) {
    assert.ok(brief.items.length > 0, id);
    if (inline[id]) assert.equal(brief.items.length, inline[id], id);
    for (const lang of ['en', 'hi']) {
      assert.equal(brief[lang].length, 3, id);
      assert.ok(brief[lang].every(text => text.trim()), id);
      for (const item of brief.items) {
        if (!inline[id]) assert.ok(item.name, id);
        assert.ok(item[lang].trim(), id);
        assert.ok(item.story[lang].trim().split(/\s+/).length >= 20, id);
        assert.notEqual(item.story.en, item.story.hi, id);
        assert.notEqual(item.en, item.hi, id);
      }
    }
  }
});
