import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readGuide } from '../src/simulator/workflows/guide.ts';

test('simulator guides include every Kit workflow and interview drill without metadata', () => {
  for (const [id, count] of [['1-inference', 5], ['2-frameworks', 12], ['3-caching', 4]]) {
    const { intro, sections } = readGuide(readFileSync('src/data/kit/visual-' + id + '.md', 'utf8'));
    assert.ok(intro && !intro.includes('group:'));
    assert.equal(sections.length, count + 1);
    assert.equal(sections.at(-1).heading, 'Interview drill');
    assert.ok(sections.every(({ heading, body }) => heading && body.startsWith('**') && body.includes('\n\n')));
  }
});
