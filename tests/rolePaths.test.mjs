import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rolePaths, exercises } from '../src/data/rolePaths.js';

const chapters = JSON.parse(readFileSync(new URL('../src/data/book.json', import.meta.url)));
test('each role has unique lessons with a matching chapter, activity and graded question', () => {
  const ids = new Set();
  for (const path of Object.values(rolePaths)) {
    assert.equal(path.lessons.length, 8);
    for (const l of path.lessons) {
      assert.ok(!ids.has(l.id));
      ids.add(l.id);
      assert.ok(chapters.some(c => Number(c.num) === l.chapter && c.md));
      assert.ok(l.options[l.correct] && l.why && l.prompt);
      assert.equal(new Set(l.options).size, 3);
      if (!['scope', 'sizing', 'baseline'].includes(l.id)) assert.equal(exercises[l.id].length, 3);
    }
  }
});
