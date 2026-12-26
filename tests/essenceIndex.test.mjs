import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lessonParts } from '../src/data/lessonParts.js';

const read = (f) => readFileSync(new URL('../src/data/' + f, import.meta.url), 'utf8');
const essence = JSON.parse(read('essenceIndex.json'));
const ids = [];
for (const [md, st, p] of [['cellExecution.md', 'cellStories.json', 'cell'], ['gatewayRouting.md', 'gatewayStories.json', 'gw'], ['federatedRag.md', 'federatedStories.json', 'fr'], ['knowledgeIngestion.md', 'ingestionStories.json', 'ing']])
  lessonParts(read(md), JSON.parse(read(st)), p).flatMap((x) => x.topics).forEach((t) => ids.push(t.id));
read('controlPlaneLab.md').trim().split(/^## /m).slice(1).forEach((b) => ids.push('cp-' + b.match(/^(\d+)\./)[1]));
JSON.parse(read('platformV3.json')).forEach((_, i) => ids.push('v3-' + i));

test('every section of V3 and V5.02 to V5.06 has an essence line, and none is orphaned', () => {
  assert.equal(ids.length, 248);
  assert.deepEqual(ids.filter((id) => !essence[id]), []);
  assert.deepEqual(Object.keys(essence).filter((k) => !ids.includes(k)), []);
});
test('essence lines are short, plain English (Roman script only)', () => {
  for (const [k, v] of Object.entries(essence)) {
    assert.ok(v.length > 30 && v.length < 260, k + ' length ' + v.length);
    assert.ok(!/[\u0900-\u097F]/.test(v), k + ' has Devanagari');
  }
});
