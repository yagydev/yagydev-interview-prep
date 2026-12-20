import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (file) =>
  readFileSync(new URL('../src/data/' + file, import.meta.url), 'utf8');
test('each platform chapter and architecture part has a bilingual review', () => {
  const reviews = JSON.parse(read('problemReviews.json'));
  const expected = Array.from({ length: 19 }, (_, i) => 'v3-' + (i + 1));
  for (const n of [1, 6, 12, 15, 18, 22, 29, 35, 39]) {
    assert.ok(read('controlPlaneLab.md').includes('## ' + n + '. '));
    expected.push('cp-' + n);
  }
  for (const [prefix, file] of Object.entries({
    cell: 'cellExecution',
    gw: 'gatewayRouting',
    fr: 'federatedRag',
    ing: 'knowledgeIngestion',
  })) {
    for (const part of read(file + '.md')
      .split(/^# Part /m)
      .slice(1)) {
      expected.push(prefix + '-' + part.match(/^## (\d+)\./m)[1]);
    }
  }
  assert.deepEqual(Object.keys(reviews).sort(), expected.sort());
  for (const { en, hi } of Object.values(reviews)) {
    for (const pair of [en, hi]) {
      assert.equal(pair.length, 2);
      assert.ok(pair.every((value) => value.trim()));
    }
    assert.notEqual(en[1], hi[1]);
  }
});
